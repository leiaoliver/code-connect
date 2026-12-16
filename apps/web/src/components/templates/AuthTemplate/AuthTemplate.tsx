import type { ReactNode } from 'react'
import { ChainMark } from '../../atoms/ChainMark'
import { Logo } from '../../molecules/Logo'

/** Width and height are the file's own, so the browser reserves the space before it loads. */
type BannerImage = { src: string; width: number; height: number }

/** One crop of the banner per screen size. */
export type AuthBanner = { mobile: BannerImage; tablet: BannerImage; desktop: BannerImage; alt: string }

type AuthTemplateProps = { banner: AuthBanner; children: ReactNode }

/** Shared layout of the login and sign-up screens: banner above the form, or beside it on desktop. */
export function AuthTemplate({ banner, children }: AuthTemplateProps) {
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-bg p-4 font-sans">
      <ChainMark className="pointer-events-none absolute top-0 left-0 w-19 sm:w-72 lg:-top-2 lg:left-36 lg:w-102" />
      <ChainMark className="pointer-events-none absolute right-0 bottom-0 w-19 sm:w-72 lg:right-36 lg:w-102" />

      <div className="relative flex w-full max-w-162 flex-col items-center gap-8 rounded-2xl bg-surface px-4 py-8 sm:rounded-4xl sm:px-15 sm:py-14 lg:max-w-249 lg:flex-row lg:items-start lg:gap-14 lg:pr-27 lg:pl-19.5">
        <div className="relative w-full max-w-120 lg:w-102 lg:shrink-0">
          <picture>
            {/* Same breakpoints as Tailwind's lg and sm. */}
            <source media="(min-width: 64rem)" srcSet={banner.desktop.src} width={banner.desktop.width} height={banner.desktop.height} />
            <source media="(min-width: 40rem)" srcSet={banner.tablet.src} width={banner.tablet.width} height={banner.tablet.height} />
            <img {...banner.mobile} alt={banner.alt} fetchPriority="high" className="w-full" />
          </picture>
          <div className="absolute inset-x-0 bottom-6 flex justify-center lg:bottom-8">
            <Logo />
          </div>
        </div>
        <div className="w-full max-w-120 lg:max-w-none">{children}</div>
      </div>
    </main>
  )
}
