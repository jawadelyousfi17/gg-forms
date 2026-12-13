import { downloadFile } from "@/lib/utils";
import { FormResponse } from "@/types/forms.types";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { json2csv } from "json-2-csv";

export type ExportType = "csv" | "json";

export const useSubmission = ({
  form,
  visits,
}: {
  form: FormResponse;
  visits: number;
}) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filterDate = searchParams.get("date");
  const submissionId = searchParams.get("submission");

  const initialSubmission = submissionId
    ? form.submissions.find((submission) => submission.id === submissionId)
    : null;

  const [activeSubmission, setActiveSubmission] = useState<
    FormResponse["submissions"][number] | null | undefined
  >(initialSubmission);

  const initialDate: "asc" | "desc" = filterDate === "asc" ? "asc" : "desc";
  const [dateFilter, setDateFilter] = useState<"desc" | "asc">(initialDate);

  const [filtering, startTransition] = useTransition();
  const pathname = usePathname();

  const [deletedId, setDeletedId] = useState<string | null>(null);

  const query = search.trim().toLowerCase();

  const filteredSubmissions = form.submissions.filter((submission) => {
    if (query === "") return true;
    return submission.answers.some((answer) => {
      const text =
        answer.value ??
        (answer.valueNumber !== null ? String(answer.valueNumber) : null) ??
        (answer.valueJson !== null ? String(answer.valueJson) : "");
      return text.toLowerCase().includes(query);
    });
  });

  const updateUrl = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "" || value === "ALL") params.delete(key);
    else params.set(key, value);

    if (key !== "page") params.delete("page");

    startTransition(() => {
      router.push(pathname + "?" + params.toString());
    });
  };

  const rate =
    visits > 0 ? Math.min(100, Math.round((form.total / visits) * 100)) : 0;

  const handleExport = async (type: ExportType = "json") => {
    const checked = form.submissions.filter((s) => selectedIds[s.id]);
    const toExport =
      selecting && checked.length > 0 ? checked : form.submissions;

    const submissions = toExport.map((submission) => {
      const answers: Record<string, string | number | string[] | null> = {};

      for (const [i, question] of form.questions.entries()) {
        const answer = submission.answers.find(
          (a) => a.questionId === question.id,
        );
        let key = question.label + (question.deletedAt ? " (Deleted)" : "");
        if (key in answers) key += ` (${i + 1})`;

        if (!answer) answers[key] = null;
        else if (answer.valueJson) answers[key] = answer.valueJson as string[];
        else if (answer.valueNumber !== null) answers[key] = answer.valueNumber;
        else answers[key] = answer.value;
      }

      return { submittedAt: submission.submittedAt, answers };
    });

    const data = {
      form: form.title,
      exportedAt: new Date(),
      total: submissions.length,
      submissions,
    };

    const csvData: string = json2csv(submissions, {
      excelBOM: true,
      emptyFieldValue: "",
      preventCsvInjection: true,
    });

    if (type == "json")
      downloadFile({
        data: JSON.stringify(data, null, 2),
        fileName: `submissions-${form.title}.json`,
        mimeType: "application/json",
      });
    if (type == "csv") {
      downloadFile({
        data: csvData,
        fileName: `submissions-${form.title}.csv`,
        mimeType: "text/csv",
      });
    }
  };

  const handleRowClick = (submission: FormResponse["submissions"][number]) => {
    setActiveSubmission(submission);
    if (submissionId) updateUrl("submission", "");
  };

  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelctedIds] = useState<Record<string, boolean>>(
    Object.fromEntries(
      form.submissions.map((submissoon) => [submissoon.id, false]),
    ),
  );

  const allSelected = (): boolean => {
    for (const key of Object.keys(selectedIds)) {
      if (!selectedIds[key]) return false;
    }
    return true;
  };

  const selectAll = (checked: boolean) => {
    setSelctedIds((prev) => {
      const copy = { ...prev };
      for (const key of Object.keys(copy)) copy[key] = checked;
      return copy;
    });
  };

  return {
    search,
    setSearch,
    activeSubmission,
    filteredSubmissions,
    filtering,
    setDeletedId,
    rate,
    setActiveSubmission,
    dateFilter,
    setDateFilter,
    handleRowClick,
    handleExport,
    updateUrl,
    deletedId,
    setSelecting,
    selecting,
    selectedIds,
    allSelected,
    selectAll,
    setSelctedIds,
  };
};
