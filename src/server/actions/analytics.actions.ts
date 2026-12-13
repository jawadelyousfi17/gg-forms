import "server-only";

import { addUtcDays, type ResolvedAnalyticsFilters } from "@/schemas/analytics.schema";
import { prisma } from "@/lib/prisma"
import { Prisma } from "@/generated/prisma/client";

export type DashboardAnalyticsInput = {
    organizationId: string;
    filters: ResolvedAnalyticsFilters;
}

type ResponseBucketRow = {
  bucket: Date;
  count: number;
};

export type ResponseSummary = {
  currentResponses: number;
  previousResponses: number;
  percentChange: number | null;
  averageResponsesPerDay: number;
}

export type FormActivity = {
  id: string;
  title: string;
  submissionCount: number;
  lastSubmissionAt: Date | null;
};

export type FormsSummary = {
  activeFormsCount: number;
  totalFormsCount: number;
  topForms: FormActivity[];
};

export type LatestSubmission = {
  id: string;
  formId: string;
  formTitle: string;
  submittedAt: Date;
};

export type ChartData = {
  date: string,
  label: string,
  submissions: number,
}

export async function getOrganizationForms(organizationId: string) {
  return prisma.form.findMany({
    where: { organizationId },
    select: {
      id: true,
      title: true,
    },
    orderBy: { title: "asc" },
  });
}

export async function countSubmissions(
  organizationId: string,
  formId: string | null,
  from: Date,
  to: Date
) {
  return prisma.submission.count({
    where: {
      form: formId ? {id: formId, organizationId} : {organizationId},
      submittedAt: {
        gte: from,
        lt: to,
      }
    }
  })
}

export async function getSubmissionsSummary(input: DashboardAnalyticsInput): Promise<ResponseSummary> {
    const {organizationId, filters} = input;
    
    const currentResponses = await countSubmissions(organizationId, filters.formId, filters.from, filters.to);
    const previousFrom = addUtcDays(filters.from, -filters.dayCount);

    const previousResponses = await countSubmissions(organizationId, filters.formId, previousFrom, filters.from)

    const percentChange = previousResponses === 0 ? null : Math.round(((currentResponses - previousResponses) / previousResponses) * 100);

    const averageResponsesPerDay = Number((currentResponses / filters.dayCount).toFixed(1));

    return {currentResponses, previousResponses, percentChange, averageResponsesPerDay};
}

export async function getFormActivity(input: DashboardAnalyticsInput): Promise<FormActivity[]> {
  const {organizationId, filters} = input;
  const formWhere = filters.formId
    ? { id: filters.formId, organizationId }
    : { organizationId };

  const forms = await prisma.form.findMany({
    where: formWhere,
    select: {
      id: true,
      title: true,

      _count: {
        select: {
          submissions: {
              where: {
                submittedAt: {
                  gte: filters.from,
                  lt: filters.to
                }
              }
          }
        }
      },

      submissions: {
        where: {
          submittedAt: {
            gte: filters.from,
            lt: filters.to
          }
        },
        orderBy: {
          submittedAt: "desc",
        },
        take: 1,
        select: {
          submittedAt: true,
        },
      }
    }
  })
  return forms.map((form) => ({
    id: form.id,
    title: form.title,
    submissionCount: form._count.submissions,
    lastSubmissionAt: form.submissions[0]?.submittedAt ?? null,
  }))
}

export function getFormsSummary(
  forms: FormActivity[]
): FormsSummary {
  const activeForms = forms.filter((form) => form.submissionCount > 0);

  const topForms = [...activeForms]
    .sort((firstForm, secondForm) => {
      return secondForm.submissionCount - firstForm.submissionCount;
    })
    .slice(0, 5);

  return {
    activeFormsCount: activeForms.length,
    totalFormsCount: forms.length,
    topForms,
  };
}

export async function getLatestSubmissions(
  input: DashboardAnalyticsInput
): Promise<LatestSubmission[]> {
  const { organizationId, filters } = input;

  const formWhere = filters.formId
    ? { id: filters.formId, organizationId }
    : { organizationId };

  const submissions = await prisma.submission.findMany({
    where: {
      form: formWhere,
    },
    orderBy: {
      submittedAt: "desc",
    },
    take: 5,
    select: {
      id: true,
      submittedAt: true,
      form: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  return submissions.map((submission) => ({
    id: submission.id,
    formId: submission.form.id,
    formTitle: submission.form.title,
    submittedAt: submission.submittedAt,
  }));
}

function toSubmissionsChartData(
  buckets: ResponseBucketRow[]
): ChartData[] {

  return buckets.map((bucket) => ({
    date: bucket.bucket.toISOString().slice(0, 10),
    label: bucket.bucket.toLocaleDateString("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
    }),
    submissions: bucket.count,
  }));
}

function fillMissingBuckets(
  buckets: ResponseBucketRow[],
  filters: ResolvedAnalyticsFilters
): ResponseBucketRow[] {

  const filledBuckets: ResponseBucketRow[] = [];
  let currentBucket = new Date(filters.from);
  const daysPerBucket = filters.bucket === "day" ? 1 : 7;

  if (filters.bucket === "week") {
    const daysSinceMonday = (currentBucket.getUTCDay() + 6) % 7;
    currentBucket.setUTCDate(currentBucket.getUTCDate() - daysSinceMonday);
  }

  while (currentBucket.getTime() < filters.to.getTime()) {
    const existingBucket = buckets.find(
      (bucket) => bucket.bucket.getTime() === currentBucket.getTime()
    );

    filledBuckets.push({
      bucket: new Date(currentBucket),
      count: existingBucket?.count ?? 0,
    });

    currentBucket = addUtcDays(currentBucket, daysPerBucket);
  }

  return filledBuckets;
}

export async function getSubmissionBuckets(
  input: DashboardAnalyticsInput
): Promise<ChartData[]> {
  const { organizationId, filters } = input;
  const { formId, from, to, bucket } = filters;

  const formFilter = formId
    ? Prisma.sql`AND s."formId" = ${formId}`
    : Prisma.empty;

  const buckets = await prisma.$queryRaw<ResponseBucketRow[]>(Prisma.sql`
    SELECT
      date_trunc(${bucket}, s."submittedAt") AS bucket,
      count(*)::int AS count
    FROM "Submission" AS s
    JOIN "Form" AS f ON f.id = s."formId"
    WHERE f."organizationId" = ${organizationId}
      AND s."submittedAt" >= ${from}
      AND s."submittedAt" < ${to}
      ${formFilter}
    GROUP BY 1
    ORDER BY 1
  `);

  const filledbuckets = fillMissingBuckets(buckets, filters);

  const submissionsChartData = toSubmissionsChartData(filledbuckets);

  return submissionsChartData;
}
