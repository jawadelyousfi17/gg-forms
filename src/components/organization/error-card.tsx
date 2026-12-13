import { CircleAlert } from "@/components/icons";

/** Error note in the app's style (as under a question title). */
export default function ErrorCard({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 dark:bg-red-500/10 dark:text-red-400"
    >
      <CircleAlert className="size-4 shrink-0" />
      {message}
    </div>
  );
}
