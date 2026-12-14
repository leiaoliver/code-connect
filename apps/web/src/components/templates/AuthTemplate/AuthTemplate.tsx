import type { ReactNode } from 'react'
import { ChainMark } from '../../atoms/ChainMark'
import { Logo } from '../../molecules/Logo'

type AuthTemplateProps = { bannerSrc: string; bannerAlt: string; children: ReactNode }

/** Shared layout of the login and sign-up screens: banner on the left, form on the right. */
export function AuthTemplate({ bannerSrc, bannerAlt, children }: AuthTemplateProps) {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-bg p-4 font-sans">
      <ChainMark className="pointer-events-none absolute top-0 left-[7%] w-[26rem] text-offwhite/3" />
      <ChainMark className="pointer-events-none absolute right-[7%] bottom-0 w-[26rem] text-offwhite/3" />

      <div className="relative flex w-full max-w-[994px] justify-center gap-[69px] rounded-4xl bg-surface p-8 lg:justify-start lg:py-[55px] lg:pr-[123px] lg:pl-[77px]">
        <div className="relative hidden w-[407px] shrink-0 self-start lg:block">
          <img src={bannerSrc} alt={bannerAlt} className="w-full" />
          <div className="absolute inset-x-0 bottom-7 flex justify-center">
            <Logo />
          </div>
        </div>
        <div className="w-full max-w-[318px]">{children}</div>
      </div>
    </main>
  )
}
