export default function Loader() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex w-full flex-1 items-center justify-center py-6"
    >
      <div className="size-8 animate-spin rounded-full border-3 border-accent border-t-transparent" />
    </div>
  );
}
