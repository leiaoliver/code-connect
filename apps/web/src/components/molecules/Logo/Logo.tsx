import { ChainMark } from '../../atoms/ChainMark'

export function Logo() {
  return (
    <div role="img" aria-label="code connect" className="flex items-center gap-1.5">
      <ChainMark className="h-8 text-primary" />
      <span aria-hidden="true" className="text-2xl leading-[0.8] font-semibold">
        <span className="block text-muted">code</span>
        <span className="block text-offwhite">connect</span>
      </span>
    </div>
  )
}
