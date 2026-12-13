import { z } from "zod";

export const analyticsRangeValues = ["7d", "30d", "90d", "custom"] as const;

export const analyticsRangeSchema = z.enum(analyticsRangeValues);

export type AnalyticsRange = z.infer<typeof analyticsRangeSchema>;

export const DEFAULT_ANALYTICS_RANGE: AnalyticsRange = "30d";

export const ALL_FORMS = "all" as const;

export const analyticsFormFilterSchema = z
  .string()
  .trim()
  .min(1)
  .max(191);

export const analyticsDateSchema = z.string()
.regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
.refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) == value
    );
}, "Use a real calendar date");

export const MAX_CUSTOM_RANGE_DAYS = 365;

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function toUtcDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

export const customAnalyticsDateRangeSchema = z
  .object({
    from: analyticsDateSchema,
    to: analyticsDateSchema,
  })
  .refine(({ from, to }) => {
      return toUtcDate(to).getTime() >= toUtcDate(from).getTime();
    },
    {
      path: ["to"],
      message: "The end date must be on or after the start date.",
    }
  )
  .refine(({ from, to }) => {
      const differenceInDays = Math.round(
        (toUtcDate(to).getTime() - toUtcDate(from).getTime()) / DAY_IN_MS
      );

      return differenceInDays < MAX_CUSTOM_RANGE_DAYS;
    },
    {
      path: ["to"],
      message: "Custom ranges cannot exceed 365 days.",
    }
  );

export const analyticsSearchParamsSchema = z
  .object({
    range: analyticsRangeSchema,
    form: analyticsFormFilterSchema.optional(),
    from: z.string().optional(),
    to: z.string().optional(),
  })
  .refine(({ range, from, to }) => {
      if (range !== "custom") {
        return true;
      }

      return customAnalyticsDateRangeSchema.safeParse({
        from,
        to,
      }).success;
    },
    {
      path: ["to"],
      message:
        "Custom ranges need valid start and end dates within 365 days.",
    }
);

export type AnalyticsSearchParams = z.infer<
  typeof analyticsSearchParamsSchema
>;

export type AnalyticsSearchParamsInput = Record<
  string,
  string | string[] | undefined
>;

export type NormalizedAnalyticsSearchParams = {
  range: AnalyticsRange;
  formId: string | null;
  from?: string;
  to?: string;
}

function getSingleSearchParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function getDefaultAnalyticsSearchParams(): NormalizedAnalyticsSearchParams {
  return {
    range: DEFAULT_ANALYTICS_RANGE,
    formId: null,
  };
}

export function parseAnalyticsSearchParams(
  searchParams: AnalyticsSearchParamsInput
): NormalizedAnalyticsSearchParams {
  const result = analyticsSearchParamsSchema.safeParse({
    range:
      getSingleSearchParam(searchParams.range) ?? DEFAULT_ANALYTICS_RANGE,
    form: getSingleSearchParam(searchParams.form),
    from: getSingleSearchParam(searchParams.from),
    to: getSingleSearchParam(searchParams.to),
  });

  if (!result.success) {
    return getDefaultAnalyticsSearchParams();
  }

  const formId =
    result.data.form && result.data.form !== ALL_FORMS
      ? result.data.form
      : null;

  return {
    range: result.data.range,
    formId,
    ...(result.data.range === "custom"
      ? {
          from: result.data.from,
          to: result.data.to,
        }
      : {}),
  };
}

export type AnalyticsBucket = "day" | "week";

export type ResolvedAnalyticsFilters = {
  range: AnalyticsRange;
  formId: string | null;
  from: Date;
  to: Date;
  dayCount: number;
  bucket: AnalyticsBucket;
}

function startOfUtcDay(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
}

export function addUtcDays(date: Date, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);

  return result;
}

export function resolveAnalyticsFilters(
  filters: NormalizedAnalyticsSearchParams,
  now = new Date()
): ResolvedAnalyticsFilters {
  if (filters.range === "custom") {
    if (!filters.from || !filters.to) {
      return resolveAnalyticsFilters(
        getDefaultAnalyticsSearchParams(),
        now
      );
    }

    const from = toUtcDate(filters.from);
    const to = addUtcDays(toUtcDate(filters.to), 1);
    const dayCount = Math.round(
      (to.getTime() - from.getTime()) / DAY_IN_MS
    );

    return {
      range: filters.range,
      formId: filters.formId,
      from,
      to,
      dayCount,
      bucket: dayCount <= 31 ? "day" : "week",
    };
  }

  const dayCount =
    filters.range === "7d" ? 7 : filters.range === "90d" ? 90 : 30;

  const to = addUtcDays(startOfUtcDay(now), 1);
  const from = addUtcDays(to, -dayCount);

  return {
    range: filters.range,
    formId: filters.formId,
    from,
    to,
    dayCount,
    bucket: filters.range === "90d" ? "week" : "day",
  };
}