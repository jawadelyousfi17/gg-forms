export default function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="p-10 text-center text-xs text-destructive">{message}</div>
  );
}
