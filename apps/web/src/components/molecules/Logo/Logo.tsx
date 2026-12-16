/** `decorative` hides it from screen readers, where it only fills a space. */
export function Logo({ decorative = false }: { decorative?: boolean }) {
  return <img src="/logo.svg" alt={decorative ? '' : 'code connect'} width={128} height={40} />
}
