import { formatDistanceToNow } from "date-fns";

export default function TimeMeta({
  value,
  prefix,
  suffix,
}: {
  value: Date;
  prefix?: string;
  suffix: "ago" | "left";
}) {
  const text = formatDistanceToNow(value, { addSuffix: false }).replace(
    "about ",
    "",
  );

  return (
    <span className="flex items-center gap-1 tabular-nums whitespace-nowrap">
      {prefix && <span>{prefix}</span>}
      <span>{text}</span>
      <span>{suffix}</span>
    </span>
  );
}
