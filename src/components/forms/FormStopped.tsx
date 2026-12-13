import { Lock } from "@/components/icons";

const FormStopped = ({ title }: { title?: string }) => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Lock className="size-6 text-muted-foreground" />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">This form is closed</h1>
        <p className="text-muted-foreground">
          {title ? `"${title}" is` : "It is"} no longer accepting responses.
        </p>
      </div>
    </div>
  );
};

export default FormStopped;
