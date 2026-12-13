"use client";

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { BarChart3, Download } from "@/components/icons";

import type { ChartData } from "@/server/actions/analytics.actions";
import { downloadFile } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "../ui/chart";

const chartConfig = {
  submissions: {
    label: "Submissions",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export default function ResponsesOverTimeChart({
  data,
}: {
  data: ChartData[];
}) {
  const totalSubmissions = data.reduce((sum, point) => sum + point.submissions, 0);
  const hasSubmissions = totalSubmissions > 0;

  function exportCsv() {
    const csv = [
      "Date,Submissions",
      ...data.map((point) => `${point.date},${point.submissions}`),
    ].join("\n");

    downloadFile({
      data: csv,
      fileName: "submissions-over-time.csv",
      mimeType: "text/csv",
    });
  }

  return (
    <section
      className="overflow-hidden rounded-xl border border-border/50 bg-card/40">
      <div className="flex flex-col justify-between gap-2 border-b border-border/40 px-5 py-3.5 sm:flex-row sm:items-center">
        <div>
          <h2
            id="responses-over-time-heading"
            className="text-sm font-medium tracking-tight text-foreground"
          >
            Submissions over time
          </h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground/75">
            Submitted responses in the selected period
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-[var(--chart-1)]" />
            <span>{new Intl.NumberFormat("en-US").format(totalSubmissions)} total</span>
          </div>
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="size-3.5" strokeWidth={1.75} />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {hasSubmissions ? (
          <ChartContainer config={chartConfig} className="h-72 w-full sm:h-80">
            <AreaChart
              data={data}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >

              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeOpacity={0.45}
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={28}
                tick={{ fontSize: 11 }}
                className="font-mono text-muted-foreground"
              />
              <ChartTooltip
                content={<ChartTooltipContent indicator="line" />}
              />

              <Area
                dataKey="submissions"
                type="monotone"
                stroke="var(--color-submissions)"
                strokeWidth={2}
                fill="var(--color-submissions)"
                fillOpacity={0.12}
              />
            </AreaChart>
          </ChartContainer>
        ) : (
          <div className="flex h-72 flex-col items-center justify-center gap-2 text-center">
            <div className="flex size-9 items-center justify-center rounded-lg border border-border/50 bg-card/40 text-muted-foreground/70">
              <BarChart3 className="size-4" strokeWidth={1.75} />
            </div>
            <p className="text-sm font-medium text-foreground">
              No responses in this period
            </p>
            <p className="max-w-xs text-xs text-muted-foreground/75">
              Once respondents submit your published forms, activity will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
