"use client";

import type { FormResponse } from "@/types/forms.types";
import SubmissionsTab from "./SubmissionsTab";

export const FormsSubClientPage = ({
  form,
  visits,
  canDelete,
}: {
  form: FormResponse;
  visits: number;
  canDelete: boolean;
}) => (
  <main data-full-width className="min-w-0">
    <SubmissionsTab form={form} visits={visits} canDelete={canDelete} />
  </main>
);

export default FormsSubClientPage;
