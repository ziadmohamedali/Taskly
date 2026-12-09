import type { ReactNode } from 'react'
import tasklyLogo from '../../../assets/taskly-logo.svg'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  cardClassName?: string
  cardPaddingClassName?: string
  cardHeaderClassName?: string
  afterCard?: ReactNode
}

export function AuthLayout({
  title,
  subtitle,
  children,
  cardClassName = '',
  cardPaddingClassName = 'px-6 py-6 sm:px-12 sm:py-12',
  cardHeaderClassName = 'mb-10',
  afterCard,
}: AuthLayoutProps) {
  return (
    <div className="font-taskly-inter bg-taskly-background min-h-screen">
      <header className="h-site-header sm:h-site-header-wide bg-[#F9F9FF]/80 backdrop-blur-[12px]">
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
          className={`max-w-auth-card rounded-auth-card bg-taskly-background shadow-auth-card w-full ${cardPaddingClassName} ${cardClassName}`}
        >
          <header className={`${cardHeaderClassName} text-center`}>
            <h1
              className="text-auth-title text-taskly-brand-text sm:text-auth-title-wide"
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
        {afterCard}
      </main>
    </div>
  )
}
