import type { ReactNode } from 'react'
import tasklyLogo from '../../../assets/taskly-logo.svg'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  cardClassName?: string
  cardPaddingClassName?: string
  cardHeaderClassName?: string
  titleClassName?: string
  decorated?: boolean
}

export function AuthLayout({
  title,
  subtitle,
  children,
  cardClassName = '',
  cardPaddingClassName = 'px-6 py-6 sm:px-12 sm:py-12',
  cardHeaderClassName = 'mb-10',
  titleClassName = 'text-auth-title sm:text-auth-title-wide',
  decorated = false,
}: AuthLayoutProps) {
  return (
    <div
      className={`font-taskly-inter min-h-screen ${
        decorated
          ? 'bg-taskly-auth-canvas relative isolate overflow-hidden'
          : 'bg-taskly-background'
      }`}
    >
      {decorated && (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="border-taskly-primary/5 absolute top-1/4 -left-12 size-64 rounded-xl border" />
          <div className="border-taskly-primary/5 absolute top-[30%] -right-24 size-96 rotate-12 border" />
        </div>
      )}
      <header
        className={`h-site-header sm:h-site-header-wide ${
          decorated ? '' : 'bg-[#F9F9FF]/80 backdrop-blur-[12px]'
        }`}
      >
        <div className="max-w-page-content mx-auto flex h-full w-full items-center px-6 sm:px-8 lg:px-10">
          <div className="flex items-center gap-2">
            <img
              alt=""
              aria-hidden="true"
              className="h-5 w-[18px] shrink-0"
              height={20}
              src={tasklyLogo}
              width={18}
            />
            <span className="text-taskly-brand-text text-xl leading-7 font-bold tracking-[0.02em]">
              TASKLY
            </span>
          </div>
        </div>
      </header>
      <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center px-6 pt-4 pb-8 sm:min-h-[calc(100vh-5rem)] sm:px-6 sm:pb-10 lg:pb-12">
        <section
          aria-labelledby="auth-heading"
          className={`max-w-auth-card rounded-auth-card bg-taskly-surface shadow-auth-card w-full ${cardPaddingClassName} ${cardClassName}`}
        >
          <header className={`${cardHeaderClassName} text-center`}>
            <h1
              className={`text-taskly-brand-text ${titleClassName}`}
              id="auth-heading"
            >
              {title}
            </h1>
            <p className="text-taskly-text-secondary mt-2 text-sm leading-5">
              {subtitle}
            </p>
          </header>
          {children}
        </section>
      </main>
    </div>
  )
}
