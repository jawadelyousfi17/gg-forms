"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";


export function DashboardRealtimeRefresh({ organizationId }: {organizationId: string; }) {
  const router = useRouter();

  useEffect(() => {
    const eventSource = new EventSource(
      `/api/organizations/${organizationId}/events`,
    );

    const refreshDashboard = () => router.refresh();
    eventSource.addEventListener("submission.created", refreshDashboard);

    return () => {
      eventSource.close();
    };
  }, [organizationId, router]);

  return null;
}
