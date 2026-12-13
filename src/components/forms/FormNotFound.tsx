import { FileQuestion } from "@/components/icons";

const FormNotFound = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted">
        <FileQuestion className="size-6 text-muted-foreground" />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Form not found</h1>
        <p className="text-muted-foreground">
          The link may be wrong, or this form was removed.
        </p>
      </div>
    </div>
  );
};

export default FormNotFound;
