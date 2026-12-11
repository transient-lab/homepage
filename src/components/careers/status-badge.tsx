export function CareerStatusBadge({ open }: { open: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide shrink-0 ${
        open ? "bg-orange text-white" : "bg-border text-muted"
      }`}
    >
      {open ? "모집중" : "마감"}
    </span>
  );
}
