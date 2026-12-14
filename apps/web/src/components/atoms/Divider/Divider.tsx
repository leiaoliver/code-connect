export function Divider({ label }: { label: string }) {
  return (
    <div className="flex w-full items-center gap-4 text-[15px] text-offwhite before:h-0.5 before:flex-1 before:bg-muted after:h-0.5 after:flex-1 after:bg-muted">
      <span className="whitespace-nowrap">{label}</span>
    </div>
  )
}
