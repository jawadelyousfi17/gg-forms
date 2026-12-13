// Demo data for local development. This seed only replaces the demo
// organization and its related data.

import "dotenv/config";
import { createHash } from "node:crypto";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type {
  FormStatus,
  NotificationType,
  QuestionType,
} from "../src/generated/prisma/enums";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const ORGANIZATION_ID = "seed-analytics-org";
const ADMIN_ID = "demo-user";
const DEMO_PASSWORD = "Transcendence123!";

type SeedUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR";
};

type SeedQuestion = {
  type: QuestionType;
  label: string;
  required?: boolean;
  options?: string[];
};

type SeedForm = {
  id: string;
  title: string;
  status: FormStatus;
  submissions: number;
  questions: SeedQuestion[];
};

const users: SeedUser[] = [
  {
    id: ADMIN_ID,
    name: "Ahmed Errami",
    email: "ahmed@transcendence.local",
    role: "ADMIN",
  },
  {
    id: "demo-sara",
    name: "Sara Bennani",
    email: "sara@transcendence.local",
    role: "EDITOR",
  },
  {
    id: "demo-youssef",
    name: "Youssef Alami",
    email: "youssef@transcendence.local",
    role: "EDITOR",
  },
  {
    id: "demo-imane",
    name: "Imane Tazi",
    email: "imane@transcendence.local",
    role: "EDITOR",
  },
];

const forms: SeedForm[] = [
  {
    id: "event-registration",
    title: "Event Registration",
    status: "PUBLISHED",
    submissions: 260,
    questions: [
      { type: "TEXT", label: "Full name", required: true },
      { type: "EMAIL", label: "Email address", required: true },
      {
        type: "RADIO",
        label: "Which session will you attend?",
        required: true,
        options: ["Morning", "Afternoon"],
      },
    ],
  },
  {
    id: "product-feedback",
    title: "Product Feedback Survey",
    status: "PUBLISHED",
    submissions: 220,
    questions: [
      {
        type: "SELECT",
        label: "How satisfied are you?",
        required: true,
        options: ["Very satisfied", "Satisfied", "Not satisfied"],
      },
      { type: "TEXTAREA", label: "What can we improve?" },
    ],
  },
  {
    id: "job-application",
    title: "Frontend Developer Application",
    status: "PUBLISHED",
    submissions: 170,
    questions: [
      { type: "TEXT", label: "Full name", required: true },
      { type: "EMAIL", label: "Email", required: true },
      { type: "NUMBER", label: "Years of experience", required: true },
      { type: "TEXTAREA", label: "Why do you want to join us?" },
    ],
  },
  {
    id: "workshop-signup",
    title: "Workshop Sign-up",
    status: "PUBLISHED",
    submissions: 150,
    questions: [
      { type: "TEXT", label: "Your name", required: true },
      {
        type: "CHECKBOX",
        label: "Topics you are interested in",
        options: ["Design", "Backend", "DevOps"],
      },
      { type: "DATE", label: "Preferred date" },
    ],
  },
  {
    id: "course-feedback",
    title: "Course Feedback",
    status: "CLOSED",
    submissions: 120,
    questions: [
      {
        type: "RADIO",
        label: "How was the course pace?",
        required: true,
        options: ["Too slow", "Just right", "Too fast"],
      },
      { type: "NUMBER", label: "Hours studied each week" },
      { type: "TEXTAREA", label: "Comments for the instructors" },
    ],
  },
  {
    id: "volunteer-signup",
    title: "Volunteer Sign-up",
    status: "PUBLISHED",
    submissions: 100,
    questions: [
      { type: "TEXT", label: "Full name", required: true },
      {
        type: "CHECKBOX",
        label: "When can you help?",
        required: true,
        options: ["Friday", "Saturday", "Sunday"],
      },
    ],
  },
  {
    id: "newsletter-preferences",
    title: "Newsletter Preferences",
    status: "PUBLISHED",
    submissions: 80,
    questions: [
      { type: "EMAIL", label: "Email address", required: true },
      {
        type: "CHECKBOX",
        label: "Topics you want to receive",
        options: ["Events", "Product news", "Community"],
      },
    ],
  },
  {
    id: "room-booking",
    title: "Room Booking Request",
    status: "CLOSED",
    submissions: 70,
    questions: [
      { type: "TEXT", label: "Your name", required: true },
      { type: "DATE", label: "Booking date", required: true },
      { type: "NUMBER", label: "Number of attendees", required: true },
    ],
  },
  {
    id: "mentor-matching",
    title: "Mentor Matching",
    status: "PUBLISHED",
    submissions: 200,
    questions: [
      { type: "TEXT", label: "Full name", required: true },
      {
        type: "SELECT",
        label: "Area of interest",
        required: true,
        options: ["Frontend", "Backend", "Design", "DevOps"],
      },
      { type: "TEXTAREA", label: "What do you want to learn?" },
    ],
  },
  {
    id: "hackathon-registration",
    title: "Hackathon Registration",
    status: "CLOSED",
    submissions: 190,
    questions: [
      { type: "TEXT", label: "Team name", required: true },
      { type: "EMAIL", label: "Team contact email", required: true },
      {
        type: "RADIO",
        label: "Team size",
        required: true,
        options: ["1", "2", "3", "4"],
      },
    ],
  },
  {
    id: "club-membership",
    title: "Club Membership",
    status: "DRAFT",
    submissions: 0,
    questions: [
      { type: "TEXT", label: "Full name", required: true },
      { type: "EMAIL", label: "Email address", required: true },
    ],
  },
  {
    id: "bug-report",
    title: "Engineering Bug Report",
    status: "DRAFT",
    submissions: 0,
    questions: [
      { type: "TEXT", label: "Bug title", required: true },
      { type: "TEXTAREA", label: "Steps to reproduce", required: true },
    ],
  },
];

const people = ["Sara", "Youssef", "Imane", "Omar", "Lina", "Karim"];

function submissionDate(formIndex: number, submissionIndex: number, now: Date) {
  const date = new Date(now);
  const daysAgo = (formIndex * 13 + submissionIndex * 7) % 90;

  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(8 + (submissionIndex % 10), (submissionIndex * 17) % 60, 0, 0);

  return date;
}

function answerFor(
  question: {
    type: QuestionType;
    options: { label: string }[];
  },
  index: number,
) {
  const person = people[index % people.length];
  const optionLabels = question.options.map((option) => option.label);

  switch (question.type) {
    case "TEXT":
      return { value: `${person} Example` };
    case "TEXTAREA":
      return { value: "The form was clear and easy to complete." };
    case "EMAIL":
      return { value: `${person.toLowerCase()}${index}@example.test` };
    case "NUMBER":
      return { valueNumber: (index % 10) + 1 };
    case "DATE":
      return { value: `2026-12-${String((index % 20) + 1).padStart(2, "0")}` };
    case "SELECT":
    case "RADIO":
      return { value: optionLabels[index % optionLabels.length] };
    case "CHECKBOX":
      return {
        valueJson: optionLabels.filter((_, position) => (position + index) % 2 === 0),
      };
  }
}

async function clearDemoOrganization() {
  await prisma.$transaction(async (tx) => {
    const formsInOrganization = await tx.form.findMany({
      where: { organizationId: ORGANIZATION_ID },
      select: { id: true },
    });
    const formIds = formsInOrganization.map((form) => form.id);

    if (formIds.length > 0) {
      const questions = await tx.question.findMany({
        where: { formId: { in: formIds } },
        select: { id: true },
      });
      const submissions = await tx.submission.findMany({
        where: { formId: { in: formIds } },
        select: { id: true },
      });
      const questionIds = questions.map((question) => question.id);
      const submissionIds = submissions.map((submission) => submission.id);

      await tx.answer.deleteMany({
        where: {
          OR: [
            { questionId: { in: questionIds } },
            { submissionId: { in: submissionIds } },
          ],
        },
      });
      await tx.submission.deleteMany({ where: { formId: { in: formIds } } });
      await tx.question.deleteMany({ where: { formId: { in: formIds } } });
      await tx.form.deleteMany({ where: { id: { in: formIds } } });
    }

    await tx.notification.deleteMany({ where: { organizationId: ORGANIZATION_ID } });
    await tx.organizationInvitation.deleteMany({
      where: { organizationId: ORGANIZATION_ID },
    });
    await tx.orgMember.deleteMany({ where: { organizationId: ORGANIZATION_ID } });
    await tx.organization.deleteMany({ where: { id: ORGANIZATION_ID } });
  });
}

async function createDemoUsers() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  for (const user of users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: {
        name: user.name,
        email: user.email,
        passwordHash,
        emailVerifiedAt: new Date(),
      },
      create: {
        id: user.id,
        name: user.name,
        email: user.email,
        passwordHash,
        emailVerifiedAt: new Date(),
      },
    });
  }
}

async function createDemoOrganization() {
  await prisma.organization.create({
    data: {
      id: ORGANIZATION_ID,
      name: "Transcendence Studio",
      description: "Demo organization for analytics and UI development.",
      members: {
        create: users.map((user) => ({ userId: user.id, role: user.role })),
      },
    },
  });
}

async function createDemoInvitation(now: Date) {
  const tokenHash = createHash("sha256")
    .update("transcendence-demo-invitation")
    .digest("hex");

  await prisma.organizationInvitation.create({
    data: {
      organizationId: ORGANIZATION_ID,
      email: "new-member@transcendence.local",
      tokenHash,
      role: "EDITOR",
      status: "PENDING",
      invitedById: ADMIN_ID,
      expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    },
  });
}

async function createDemoNotifications() {
  const notifications: {
    userId: string;
    organizationId: string;
    type: NotificationType;
    title: string;
    message: string;
    href?: string;
    isRead?: boolean;
  }[] = [
    {
      userId: ADMIN_ID,
      organizationId: ORGANIZATION_ID,
      type: "SUBMISSION_RECEIVED",
      title: "New submission received",
      message: "A response was submitted to Event Registration.",
      href: `/organizations/${ORGANIZATION_ID}/forms/event-registration/submissions`,
    },
    {
      userId: "demo-sara",
      organizationId: ORGANIZATION_ID,
      type: "MEMBER_ROLE_CHANGED",
      title: "Your role was updated",
      message: "Your role in Transcendence Studio is now Editor.",
      isRead: true,
    },
    {
      userId: "demo-youssef",
      organizationId: ORGANIZATION_ID,
      type: "ORGANIZATION_UPDATED",
      title: "Organization updated",
      message: "Transcendence Studio settings were updated.",
      href: `/organizations/${ORGANIZATION_ID}/settings`,
    },
  ];

  await prisma.notification.createMany({ data: notifications });
}

async function main() {
  const now = new Date();

  await clearDemoOrganization();
  await createDemoUsers();
  await createDemoOrganization();
  await createDemoInvitation(now);

  for (const [formIndex, form] of forms.entries()) {
    const createdForm = await prisma.form.create({
      data: {
        id: form.id,
        title: form.title,
        status: form.status,
        publishedAt: form.status === "DRAFT" ? null : now,
        organizationId: ORGANIZATION_ID,
        createdById: ADMIN_ID,
        questions: {
          create: form.questions.map((question, position) => ({
            type: question.type,
            label: question.label,
            required: question.required ?? false,
            position,
            options: question.options
              ? {
                  create: question.options.map((label, optionPosition) => ({
                    label,
                    position: optionPosition,
                  })),
                }
              : undefined,
          })),
        },
      },
      include: {
        questions: {
          include: { options: true },
          orderBy: { position: "asc" },
        },
      },
    });

    const seededSubmissions = Array.from(
      { length: form.submissions },
      (_, submissionIndex) => {
        const submissionId = `seed-${form.id}-${submissionIndex}`;
        const answers = createdForm.questions
          .filter(
            (question, questionIndex) =>
              question.required || (submissionIndex + questionIndex) % 3 !== 0,
          )
          .map((question, questionIndex) => ({
            id: `seed-answer-${form.id}-${submissionIndex}-${questionIndex}`,
            submissionId,
            questionId: question.id,
            ...answerFor(question, submissionIndex + questionIndex),
          }));

        return {
          id: submissionId,
          formId: createdForm.id,
          submittedAt: submissionDate(formIndex, submissionIndex, now),
          answers,
        };
      },
    );

    if (seededSubmissions.length > 0) {
      await prisma.submission.createMany({
        data: seededSubmissions.map(({ id, formId, submittedAt }) => ({
          id,
          formId,
          submittedAt,
        })),
      });

      await prisma.answer.createMany({
        data: seededSubmissions.flatMap((submission) => submission.answers),
      });
    }

    await prisma.insights.create({
      data: {
        formId: createdForm.id,
        visits: form.submissions * 3 + 40,
      },
    });

    console.log(`Seeded ${form.title}: ${form.submissions} submissions`);
  }

  await createDemoNotifications();
  console.log(`Seeded ${forms.length} forms for ${ORGANIZATION_ID}.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
