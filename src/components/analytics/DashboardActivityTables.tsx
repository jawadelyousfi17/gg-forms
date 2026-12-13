import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";

export type TopFormRow = {
  id: string;
  title: string;
  submissionCount: number;
};

export type LatestSubmissionRow = {
  id: string;
  formId: string;
  formTitle: string;
  submittedAt: Date;
};

type DashboardActivityTablesProps = {
  organizationId: string;
  topForms?: TopFormRow[];
  latestSubmissions?: LatestSubmissionRow[];
};

export function formatSubmittedAt(submittedAt: Date) {
  const minutesAgo = Math.floor((Date.now() - submittedAt.getTime()) / 60_000);

  if (minutesAgo < 1) return "Just now";
  if (minutesAgo < 60) return `${minutesAgo} min ago`;

  const hoursAgo = Math.floor(minutesAgo / 60);
  
  if (hoursAgo < 24) return `${hoursAgo} h ago`;

  const daysAgo = Math.floor(hoursAgo / 24);
  return `${daysAgo} d ago`;
}

export function DashboardActivityTables({
  organizationId,
  topForms = [],
  latestSubmissions = [],
}: DashboardActivityTablesProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="overflow-hidden rounded-lg border border-border/50 bg-card/40">
        <div className="flex items-center justify-between border-b border-border/40 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-medium text-foreground">Top forms</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Most submissions in this period
            </p>
          </div>
          <Link
            href={`/organizations/${organizationId}/forms`}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/80"
          >
            View all forms
            <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        {topForms.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            No form submissions in this period.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border/40 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Form</th>
                  <th className="px-5 py-3 text-right font-medium">Submissions</th>
                </tr>
              </thead>
              <tbody>
                {topForms.map((form) => {
                  return (
                    <tr
                      key={form.id}
                      className="border-b border-border/40 last:border-0 hover:bg-muted/30"
                    >
                      <td className="min-w-45 px-5 py-3.5">
                        <Link
                          href={`/organizations/${organizationId}/forms/${form.id}/submissions`}
                          className="block truncate font-medium text-foreground hover:text-primary"
                        >
                          {form.title || "Untitled"}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-foreground">
                        {form.submissionCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-lg border border-border/50 bg-card/40">
        <div className="border-b border-border/40 px-5 py-3.5">
          <h2 className="text-sm font-medium text-foreground">Latest submissions</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Recent activity across this workspace
          </p>
        </div>

        {latestSubmissions.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            No submissions yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border/40 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Form</th>
                  <th className="px-5 py-3 text-right font-medium">Received</th>
                  <th className="px-5 py-3 text-right font-medium">
                    <span className="hidden sm:inline">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {latestSubmissions.map((submission) => (
                  <tr
                    key={submission.id}
                    className="border-b border-border/40 last:border-0 hover:bg-muted/30"
                  >
                    <td className="min-w-45 px-5 py-3.5 font-medium text-foreground">
                      {submission.formTitle || "Untitled"}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs text-muted-foreground">
                      {formatSubmittedAt(submission.submittedAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/organizations/${organizationId}/forms/${submission.formId}/submissions?submission=${submission.id}`}
                        className="text-xs font-medium text-primary hover:text-primary/80"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
