export function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="rounded-card border border-foreground bg-surface px-4 py-3 font-body text-foreground"
    >
      {message}
    </div>
  );
}
