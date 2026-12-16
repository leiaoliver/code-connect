export function Divider({ label }: { label: string }) {
  return (
    <div className="flex w-full items-center gap-4 text-base text-offwhite before:h-px before:flex-1 before:bg-offwhite after:h-px after:flex-1 after:bg-offwhite">
      <span className="whitespace-nowrap">{label}</span>
    </div>
  )
}
