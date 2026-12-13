"use server";

import {
  CHOICE_TYPE,
  isLayout,
  LAYOUT_TYPE,
  NUMERIC_TYPE,
  type FormItem,
  type FormsStatusWithAll,
  type FormWithQuestions,
} from "@/types/forms.types";
import { isEmpty, validateAnswer, validateQuestion } from "@/lib/utils";
import type {
  Form,
  FormStatus,
  OrganizationRole,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { cleanLogic, parseLogic, renameLogic, visibleIds } from "@/lib/logic";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  FormStyleSchema,
  parseStyle,
  type FormStyle,
} from "@/lib/formStyle";
import {
  ASSET_PATH,
  coverStyle,
  isAssetUrl,
} from "@/components/forms/form-look";
import {
  EditableQuestion,
  saveFormSchema,
  submissionSchema,
} from "@/schemas/form.schema";
import { getCurrentUserId, isOrganizationMember } from "@/lib/auth";
import { requireAdmin } from "@/lib/permissions";
import { H_POT, OPENED_AT } from "@/lib/constants";
import { isRateLimited } from "../rate-limit/rateLimiter";
import { getVisitorInfo, referrerHost } from "../visitor";
import { headers } from "next/headers";
import { publishSubmissionCreated } from "../events/submission.events";
import {
  getRecipientUserIds,
  Notify,
  type NotifyInput,
} from "../services/notification.service";

type Access = { userId: string; role: OrganizationRole } | null;

const getAccess = async (organizationId: string): Promise<Access> => {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const member = await prisma.orgMember.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
    select: { role: true },
  });
  return member ? { userId, role: member.role } : null;
};

const getFormOrgId = async (formId: string) => {
  const form = await prisma.form.findUnique({
    where: { id: formId },
    select: { organizationId: true },
  });
  return form?.organizationId ?? null;
};

const isFormMember = async (formId: string) => {
  const orgId = await getFormOrgId(formId);
  return orgId !== null && (await getAccess(orgId)) !== null;
};

const isFormAdmin = async (formId: string) => {
  const orgId = await getFormOrgId(formId);
  if (!orgId) return false;
  return (await requireAdmin(orgId)).success;
};

/**
 * Creates notifications after the response has been sent, so they never slow
 * down the action that triggered them.
 */
function notifyOrganization(
  organizationId: string,
  type: NotifyInput["type"],
  title: string,
  message: string,
  href: string,
  except?: string,
) {
  after(async () => {
    try {
      const recipientUserIds = await getRecipientUserIds(
        organizationId,
        except,
      );

      await Notify({
        type,
        organizationId,
        recipientUserIds,
        title: title || "Untitled",
        message,
        href,
      });
    } catch (error) {
      console.error("Could not create notifications:", error);
    }
  });
}

export const getMyRole = async (
  organizationId: string,
): Promise<OrganizationRole | null> => {
  return (await getAccess(organizationId))?.role ?? null;
};

const MAX_LISTED_FORMS = 500;

export const getFormsByOrg = async ({
  orgId,
  status = "ALL",
  q = "",
  page = 1,
  date,
}: {
  orgId: string;
  page: number;
  status: FormsStatusWithAll;
  q: string;
  date: string;
}): Promise<FormItem[]> => {
  const where = {
    organizationId: orgId,
    status: status === "ALL" ? undefined : status,
    title: { contains: q, mode: "insensitive" as const },
  };

  try {
    if (!(await getAccess(orgId))) return [];

    const forms = await prisma.form.findMany({
      where,

      // One page with every form (no pagination in the list); capped so a
      // huge organization cannot load an unbounded list.
      skip: (Math.max(page, 1) - 1) * MAX_LISTED_FORMS,
      take: MAX_LISTED_FORMS,
      orderBy: { createdAt: date === "desc" ? "desc" : "asc" },
      include: {
        createdBy: { select: { name: true } },
        _count: { select: { submissions: true } },
      },
    });

    const totalForms = await prisma.form.count({ where });
    const totalPages = Math.ceil(totalForms / MAX_LISTED_FORMS);

    return forms.map((form) => ({
      id: form.id,
      title: form.title,
      status: form.status,
      responses: form._count.submissions,
      createdBy: form.createdBy?.name ?? "Unknown",
      createdAt: form.createdAt.toISOString(),
      totalPages,
      totalForms,
    }));
  } catch (error) {
    console.log(error);
    return [];
  }
};

export async function getRecentFormsForOrganization(organizationId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return [];

  const organization = await isOrganizationMember(userId, organizationId);

  if (!organization) return [];

  return prisma.form.findMany({
    where: { organizationId },
    orderBy: { updatedAt: "desc" },
    take: 5,
    select: {
      id: true,
      title: true,
      status: true,
    },
  });
}

export const deleteForm = async (formId: string): Promise<boolean> => {
  if (!(await isFormAdmin(formId))) return false;
  try {
    const [, form] = await prisma.$transaction([
      prisma.answer.deleteMany({
        where: {
          submission: {
            formId: formId,
          },
        },
      }),
      prisma.form.delete({
        where: {
          id: formId,
        },
      }),
    ]);
    revalidatePath(`/organizations/${form.organizationId}/forms`);
    notifyOrganization(
      form.organizationId,
      "FORM_DELETED",
      "Form deleted",
      `${form.title || "Untitled form"} was deleted.`,
      `/organizations/${form.organizationId}/forms`,
      (await getCurrentUserId()) ?? undefined,
    );
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const updateFormStatus = async (
  formId: string,
  newStatus: FormStatus,
) => {
  if (!(await isFormAdmin(formId))) return false;
  try {
    if (newStatus == "PUBLISHED") {
      const countOfQuestions = await prisma.question.count({
        where: {
          formId: formId,
          deletedAt: null,
          type: { notIn: LAYOUT_TYPE },
        },
      });
      if (countOfQuestions === 0) return false;
    }
    const f = await prisma.form.update({
      where: {
        id: formId,
      },
      data: {
        status: newStatus,
        publishedAt: newStatus === "PUBLISHED" ? new Date() : undefined,
      },
    });
    revalidatePath(`/organizations/${f.organizationId}/forms`);
    revalidatePath(`/organizations/${f.organizationId}/forms/${formId}`, "layout");
    notifyOrganization(
      f.organizationId,
      "FORM_UPDATED",
      "Form status updated",
      `${f.title || "Untitled form"} is now ${newStatus.toLowerCase()}.`,
      `/organizations/${f.organizationId}/forms/${f.id}/edit`,
      (await getCurrentUserId()) ?? undefined,
    );
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const createNewForm = async ({
  orgId,
}: {
  orgId: string;
}): Promise<{ status: boolean; form: Form | null }> => {
  const admin = await requireAdmin(orgId);
  if (!admin.success) return { status: false, form: null };
  const userId = admin.data.userId;
  try {
    const form = await prisma.form.create({
      data: {
        organizationId: orgId,
        createdById: userId,
        title: "",
      },
    });
    notifyOrganization(
      orgId,
      "FORM_CREATED",
      "New form created",
      "A new draft form was created.",
      `/organizations/${orgId}/forms/${form.id}/edit`,
      userId,
    );
    return { status: true, form };
  } catch (error) {
    console.log(error);
    return { status: false, form: null };
  }
};

export const getFormById = async (
  formId: string,
  needAuth = true,
): Promise<FormWithQuestions | null> => {
  try {
    const form = await prisma.form.findUnique({
      where: {
        id: formId,
      },
      include: {
        questions: {
          where: {
            deletedAt: null,
          },
          include: {
            options: {
              orderBy: { position: "asc" },
            },
          },
          orderBy: { position: "asc" },
        },
      },
    });
    if (form && !(await getAccess(form.organizationId))) {
      if (needAuth || form.status === "DRAFT") return null;
    }
    return form;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const updateFormInsight = async (formId: string, referrer?: string) => {
  try {
    const form = await prisma.form.findFirst({
      where: { id: formId, status: "PUBLISHED" },
      select: { id: true },
    });

    if (!form || (await isRateLimited(`insight-${formId}`))) return;

    const visitor = await getVisitorInfo();
    const ownHost = (await headers()).get("host");
    await prisma.formVisit.create({
      data: {
        formId,
        ...visitor,
        referrer: referrerHost(
          typeof referrer === "string" ? referrer.slice(0, 500) : undefined,
          ownHost,
        ),
      },
    });

    await prisma.insights.upsert({
      where: {
        formId: formId,
      },
      create: {
        visits: 1,
        formId: formId,
      },
      update: {
        visits: {
          increment: 1,
        },
      },
    });
  } catch {}
};

type SaveFormResult =
  | { ok: true; data: { title: string; questions: EditableQuestion[] } }
  | { ok: false; error: string };

const sameOptions = (a: string[], b: string[]) =>
  a.length === b.length && a.every((o, i) => o === b[i]);

/**
 * Saves the editor state with a fixed, small number of queries whatever the
 * form size: only what changed is written, all changed questions are updated
 * in one statement, and notifications go out after the response is sent.
 */
export const saveForm = async ({
  formId,
  data,
}: {
  formId: string;
  data: { title: string; questions: EditableQuestion[] };
}): Promise<SaveFormResult> => {
  const result = saveFormSchema.safeParse({ formId, data });
  if (!result.success) {
    return { ok: false, error: result.error.issues[0].message };
  }
  data = result.data.data;

  const errors = validateQuestion(data.questions);
  if (Object.keys(errors).length > 0) {
    return { ok: false, error: Object.values(errors)[0] };
  }

  const userId = await getCurrentUserId();
  if (!userId) return { ok: false, error: "Only admins can edit forms" };

  try {
    // Permission check and current state, read in parallel.
    const [form, existing] = await Promise.all([
      prisma.form.findFirst({
        where: {
          id: formId,
          organization: { members: { some: { userId, role: "ADMIN" } } },
        },
        select: { organizationId: true, title: true },
      }),
      prisma.question.findMany({
        where: { formId, deletedAt: null },
        select: {
          id: true,
          label: true,
          type: true,
          required: true,
          placeholder: true,
          logic: true,
          position: true,
          options: { select: { label: true }, orderBy: { position: "asc" } },
        },
      }),
    ]);
    if (!form) return { ok: false, error: "Only admins can edit forms" };

    const byId = new Map(existing.map((q) => [q.id, q]));

    // Same normalization the old save did: trimmed, de-duplicated options
    // for choice questions, trimmed placeholder.
    const normalized: EditableQuestion[] = data.questions.map((q) => ({
      ...q,
      // Unknown ids (new, or deleted meanwhile by someone else) get a real id.
      id: byId.has(q.id) ? q.id : randomUUID(),
      placeholder: q.placeholder.trim(),
      // Layout blocks are never answered, so never required.
      required: isLayout(q.type) ? false : q.required,
      options: CHOICE_TYPE.includes(q.type)
        ? [...new Set(q.options.map((o) => o.trim()))]
        : isLayout(q.type)
          ? []
          : q.options,
    }));

    // Rules follow their questions to the new ids, and conditions on
    // questions that are gone or no longer above are dropped.
    const idMap: Record<string, string> = {};
    data.questions.forEach((q, i) => {
      if (q.id !== normalized[i].id) idMap[q.id] = normalized[i].id;
    });
    const questions = cleanLogic(
      normalized.map((q) => ({ ...q, logic: renameLogic(q.logic, idMap) })),
      isLayout,
    );

    // Image blocks may only show images uploaded for this form.
    const imageIds = questions
      .filter((q) => q.type === "IMAGE")
      .map((q) => q.placeholder.slice(ASSET_PATH.length));
    if (imageIds.length > 0) {
      const owned = await prisma.formAsset.count({
        where: { formId, id: { in: imageIds } },
      });
      if (owned !== new Set(imageIds).size)
        return { ok: false, error: "An image could not be found, upload it again" };
    }

    const keptIds = new Set(questions.map((q) => q.id));
    const removed = existing.filter((q) => !keptIds.has(q.id)).map((q) => q.id);
    const created = questions
      .map((q, position) => ({ q, position }))
      .filter(({ q }) => !byId.has(q.id));
    const changed: { q: EditableQuestion; position: number }[] = [];
    const optionsChanged: string[] = [];
    questions.forEach((q, position) => {
      const before = byId.get(q.id);
      if (!before) return;
      if (
        before.label !== q.label ||
        before.type !== q.type ||
        before.required !== q.required ||
        (before.placeholder ?? "") !== q.placeholder ||
        JSON.stringify(parseLogic(before.logic)) !== JSON.stringify(q.logic) ||
        before.position !== position
      )
        changed.push({ q, position });
      if (
        !sameOptions(
          before.options.map((o) => o.label),
          q.options,
        )
      )
        optionsChanged.push(q.id);
    });

    const newOptions = [
      ...created.map(({ q }) => q),
      ...questions.filter((q) => optionsChanged.includes(q.id)),
    ].flatMap((q) =>
      q.options.map((label, position) => ({
        questionId: q.id,
        label,
        position,
      })),
    );

    const writes = [
      form.title !== data.title &&
        prisma.form.update({
          where: { id: formId },
          data: { title: data.title },
        }),
      removed.length > 0 &&
        prisma.question.updateMany({
          where: { formId, id: { in: removed } },
          data: { deletedAt: new Date() },
        }),
      created.length > 0 &&
        prisma.question.createMany({
          data: created.map(({ q, position }) => ({
            id: q.id,
            formId,
            label: q.label,
            type: q.type,
            required: q.required,
            placeholder: q.placeholder || null,
            logic: q.logic ?? Prisma.DbNull,
            position,
          })),
        }),
      changed.length > 0 &&
        prisma.$executeRaw`
          UPDATE "Question" AS q SET
            "label" = v."label",
            "type" = v."type"::"QuestionType",
            "required" = v."required",
            "placeholder" = NULLIF(v."placeholder", ''),
            "logic" = v."logic",
            "position" = v."position",
            "updatedAt" = NOW()
          FROM jsonb_to_recordset(${JSON.stringify(
            changed.map(({ q, position }) => ({
              id: q.id,
              label: q.label,
              type: q.type,
              required: q.required,
              placeholder: q.placeholder,
              logic: q.logic,
              position,
            })),
          )}::jsonb) AS v(
            "id" text, "label" text, "type" text,
            "required" boolean, "placeholder" text, "logic" jsonb, "position" int
          )
          WHERE q."id" = v."id" AND q."formId" = ${formId}`,
      optionsChanged.length > 0 &&
        prisma.questionOption.deleteMany({
          where: { questionId: { in: optionsChanged } },
        }),
      newOptions.length > 0 &&
        prisma.questionOption.createMany({ data: newOptions }),
    ].filter((w) => w !== false);

    if (writes.length === 1) await writes[0];
    else if (writes.length > 1) await prisma.$transaction(writes);

    if (writes.length > 0) {
      revalidatePath(`/organizations/${form.organizationId}/forms`);
      // Refresh the form's other tabs, which may be prefetched.
      revalidatePath(
        `/organizations/${form.organizationId}/forms/${formId}`,
        "layout",
      );
      notifyOrganization(
        form.organizationId,
        "FORM_UPDATED",
        "Form updated",
        `${data.title || "Untitled form"} was updated.`,
        `/organizations/${form.organizationId}/forms/${formId}/edit`,
        userId,
      );
    }

    return { ok: true, data: { title: data.title, questions } };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not save your form" };
  }
};

export const saveSubmission = async (
  formId: string,
  answers_: Record<string, string | string[]>,
) => {
  if (answers_[H_POT]) return { ok: true };
  const duration = Number(answers_[OPENED_AT]);
  if (!duration || duration < 1000) return { ok: true };

  const result = submissionSchema.safeParse({ answers: answers_ });
  if (!result.success) {
    return { ok: false, error: "Some of your responses are wrong" };
  }

  const blocked = await isRateLimited(formId);
  if (blocked)
    return { ok: false, error: "Too many attempts, please try again later" };

  const answers = result.data.answers;

  try {
    const form = await prisma.form.findUnique({
      where: {
        id: formId,
      },
      include: {
        questions: {
          where: { deletedAt: null },
          // Form order matters: logic looks at earlier answers.
          orderBy: { position: "asc" },
          include: {
            options: true,
          },
        },
      },
    });
    if (!form || form.status !== "PUBLISHED")
      return {
        ok: false,
        error: "This form doesn't exist or is closed",
      };
    // Only what the respondent was shown counts: hidden questions (by
    // logic) are not required, and any answers sent for them are dropped.
    const shown = visibleIds(
      form.questions.map((q) => ({
        id: q.id,
        type: q.type,
        logic: parseLogic(q.logic),
      })),
      answers,
    );
    for (const id of Object.keys(answers))
      if (!shown.has(id) && id !== H_POT && id !== OPENED_AT)
        delete answers[id];

    // Headings, text, images and page breaks take no answers.
    form.questions = form.questions.filter(
      (q) => !isLayout(q.type) && shown.has(q.id),
    );

    const missing = form.questions.filter(
      (q) => q.required && isEmpty(answers[q.id]),
    );
    if (missing.length > 0)
      return { ok: false, error: "Some required questions are not answered" };

    const badShape = form.questions.find(
      (q) =>
        !isEmpty(answers[q.id]) &&
        Array.isArray(answers[q.id]) !== (q.type === "CHECKBOX"),
    );
    if (badShape) return { ok: false, error: "Something went wrong" };

    const tooLong = form.questions.find(
      (q) =>
        typeof answers[q.id] === "string" &&
        (answers[q.id] as string).length >
          (q.type === "TEXTAREA" ? 5000 : 1000),
    );
    if (tooLong) return { ok: false, error: "An answer is too long" };

    for (const q of form.questions) {
      const value = answers[q.id];
      if (isEmpty(value)) continue;
      const error = validateAnswer(q.type, value);
      if (error) return { ok: false, error };
    }

    const badChoice = form.questions.find((q) => {
      if (!CHOICE_TYPE.includes(q.type) || isEmpty(answers[q.id])) return false;
      const options = q.options.map((o) => o.label);
      const picked = Array.isArray(answers[q.id])
        ? (answers[q.id] as string[])
        : [answers[q.id] as string];

      return !picked.every((v) => options.includes(v));
    });

    if (badChoice) return { ok: false, error: "Something went wrong" };

    const rows = form.questions
      .filter((q) => !isEmpty(answers[q.id]))
      .map((q) => {
        const value = answers[q.id];
        if (q.type == "CHECKBOX") return { questionId: q.id, valueJson: value };
        if (NUMERIC_TYPE.includes(q.type))
          return { questionId: q.id, valueNumber: Number(value) };
        return { questionId: q.id, value: value as string };
      });

    const visitor = await getVisitorInfo();
    await prisma.submission.create({
      data: {
        formId,
        ...visitor,
        answers: { create: rows },
      },
    });

    publishSubmissionCreated(form.organizationId);
    notifyOrganization(
      form.organizationId,
      "SUBMISSION_RECEIVED",
      "New submission received",
      `${form.title} received a new submission.`,
      `/organizations/${form.organizationId}/forms/${form.id}/submissions`,
    );

    return { ok: true };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not save your response" };
  }
};

export const getFormResponses = async (formId: string, filterDate: string) => {
  if (!(await isFormMember(formId))) return null;

  const order = filterDate === "asc" ? "asc" : "desc";

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  try {
    const [form, last7days, lastSubmission] = await Promise.all([
      prisma.form.findUnique({
        where: {
          id: formId,
        },
        include: {
          questions: {
            orderBy: { position: "asc" },
            where: {
              type: { notIn: LAYOUT_TYPE },
              OR: [{ deletedAt: null }, { answers: { some: {} } }],
            },
            select: {
              id: true,
              label: true,
              type: true,
              deletedAt: true,
              required: true,
              // For insights: every option, even ones nobody picked.
              options: {
                where: { deletedAt: null },
                orderBy: { position: "asc" },
                select: { label: true },
              },
            },
          },
          submissions: {
            orderBy: { submittedAt: order },
            include: { answers: true },
          },
          _count: { select: { submissions: true } },
        },
      }),
      prisma.submission.count({
        where: {
          formId,
          submittedAt: {
            gte: sevenDaysAgo,
          },
        },
      }),
      prisma.submission.findFirst({
        where: { formId },
        orderBy: { submittedAt: "desc" },
        select: { submittedAt: true },
      }),
    ]);

    if (!form) return null;

    return {
      id: form.id,
      organizationId: form.organizationId,
      status: form.status,
      title: form.title,
      questions: form.questions,
      submissions: form.submissions,
      total: form._count.submissions,
      last7days,
      lastSubmission: lastSubmission?.submittedAt,
    };
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const deleteSubmission = async (submissionId: string) => {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    select: {
      formId: true,
      form: { select: { organizationId: true, title: true } },
    },
  });
  if (!submission) return false;
  if (!(await isFormAdmin(submission.formId))) return false;

  try {
    await prisma.submission.delete({
      where: {
        id: submissionId,
      },
    });
    revalidatePath(
      "/organizations/[organizationId]/(dashboard)/forms/[id]/submissions",
      "page",
    );
    notifyOrganization(
      submission.form.organizationId,
      "SUBMISSION_DELETED",
      "Submission deleted",
      `A submission was deleted from ${submission.form.title}.`,
      `/organizations/${submission.form.organizationId}/forms/${submission.formId}/submissions`,
      (await getCurrentUserId()) ?? undefined,
    );
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

/** A form's style for the Style panel, and whether this user may change it. */
export const getFormStyle = async (formId: string) => {
  const form = await getFormById(formId);
  if (!form) return null;
  const role = await getMyRole(form.organizationId);
  return { style: parseStyle(form.style), canEdit: role === "ADMIN" };
};

/** Saves a form's look on its public page (font, accent, background, corners). */
export const updateFormStyle = async (formId: string, style: FormStyle) => {
  if (!(await isFormAdmin(formId))) return { ok: false, error: "Not allowed" };
  const parsed = FormStyleSchema.safeParse(style);
  if (!parsed.success) return { ok: false, error: "Invalid style" };
  try {
    await prisma.form.update({
      where: { id: formId },
      data: { style: parsed.data },
    });
    revalidatePath(`/f/${formId}`);
    return { ok: true };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not save the style" };
  }
};

const LookSchema = z.object({
  cover: z.string().max(200).nullable(),
  icon: z.string().max(200).nullable(),
});

/**
 * Sets a form's cover and icon. Saved right away (not with the questions):
 * covers are a gradient key or an image uploaded for this form; icons are an
 * emoji or an image uploaded for this form. Unused uploads are deleted.
 */
export const updateFormLook = async (
  formId: string,
  look: { cover: string | null; icon: string | null },
) => {
  if (!(await isFormAdmin(formId))) return { ok: false, error: "Not allowed" };
  const parsed = LookSchema.safeParse(look);
  if (!parsed.success) return { ok: false, error: "Invalid cover or icon" };
  const { cover, icon } = parsed.data;

  const assetId = (v: string | null) =>
    isAssetUrl(v) ? v!.slice(ASSET_PATH.length) : null;
  const used = [assetId(cover), assetId(icon)].filter(Boolean) as string[];

  if (cover && !isAssetUrl(cover) && !coverStyle(cover))
    return { ok: false, error: "Invalid cover" };
  // An icon that is not an image must be a short emoji, not arbitrary text.
  if (icon && !isAssetUrl(icon) && (icon.length > 16 || /[\w<>]/.test(icon)))
    return { ok: false, error: "Invalid icon" };

  try {
    if (used.length > 0) {
      const owned = await prisma.formAsset.count({
        where: { id: { in: used }, formId },
      });
      if (owned !== new Set(used).size)
        return { ok: false, error: "Invalid image" };
    }
    // Images shown by image blocks are in use too.
    const blocks = await prisma.question.findMany({
      where: { formId, deletedAt: null, type: "IMAGE" },
      select: { placeholder: true },
    });
    const keep = [
      ...used,
      ...blocks
        .map((b) => b.placeholder ?? "")
        .filter(isAssetUrl)
        .map((url) => url.slice(ASSET_PATH.length)),
    ];
    await prisma.$transaction([
      prisma.form.update({ where: { id: formId }, data: { cover, icon } }),
      // Drop unused uploads, but not fresh ones that may belong to a block
      // someone has not saved yet.
      prisma.formAsset.deleteMany({
        where: {
          formId,
          id: { notIn: keep },
          createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      }),
    ]);
    return { ok: true };
  } catch (error) {
    console.log(error);
    return { ok: false, error: "Could not update the form" };
  }
};

export type StatsRow = { label: string; visits: number; submissions: number };

/**
 * Visits and submissions for the Stats tab, counted by country, device,
 * OS, browser and referrer. Only visits recorded since tracking began
 * carry these details.
 */
export const getFormStats = async (formId: string) => {
  if (!(await isFormMember(formId))) return null;
  try {
    const [form, visits, submissions] = await Promise.all([
      prisma.form.findUnique({
        where: { id: formId },
        select: {
          id: true,
          title: true,
          organizationId: true,
          insights: { select: { visits: true } },
          _count: { select: { submissions: true } },
        },
      }),
      prisma.formVisit.findMany({
        where: { formId },
        select: {
          country: true,
          device: true,
          os: true,
          browser: true,
          referrer: true,
          createdAt: true,
        },
      }),
      prisma.submission.findMany({
        where: { formId },
        select: { country: true, device: true, os: true, browser: true },
      }),
    ]);
    if (!form) return null;

    const tally = (
      key: "country" | "device" | "os" | "browser" | "referrer",
      empty: string,
    ): StatsRow[] => {
      const rows = new Map<string, StatsRow>();
      const row = (label: string) => {
        let r = rows.get(label);
        if (!r) rows.set(label, (r = { label, visits: 0, submissions: 0 }));
        return r;
      };
      for (const v of visits) row(v[key] ?? empty).visits++;
      if (key !== "referrer")
        for (const s of submissions) {
          const value = s[key];
          // Submissions from before tracking have no details: skip them.
          if (value === null && key !== "country") continue;
          if (s.device === null) continue;
          row(value ?? empty).submissions++;
        }
      return [...rows.values()].sort(
        (a, b) => b.visits - a.visits || b.submissions - a.submissions,
      );
    };

    const tracked = submissions.filter((s) => s.device !== null).length;
    return {
      id: form.id,
      title: form.title,
      organizationId: form.organizationId,
      totalVisits: form.insights?.visits ?? 0,
      totalSubmissions: form._count.submissions,
      trackedVisits: visits.length,
      trackedSubmissions: tracked,
      firstTracked: visits.length
        ? new Date(Math.min(...visits.map((v) => v.createdAt.getTime())))
        : null,
      countries: tally("country", "Unknown"),
      devices: tally("device", "Unknown"),
      os: tally("os", "Unknown"),
      browsers: tally("browser", "Unknown"),
      referrers: tally("referrer", "Direct"),
    };
  } catch (error) {
    console.log(error);
    return null;
  }
};
