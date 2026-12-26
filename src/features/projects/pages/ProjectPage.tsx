import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Button } from '../../../components/ui/atoms/Button'
import { NavigationIcon } from '../../../components/ui/atoms/NavigationIcon'
import { AuthenticatedLayout } from '../../auth/layouts/AuthenticatedLayout'
import { useProjects } from '../hooks/useProjects'
import noProjectLogo from '../../../assets/no-project-logo.svg'
import projectError from '../../../assets/projectError.svg'

function formatCreatedAt(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
    year: 'numeric',
  }).format(date)
}

function getProjectNotice(state: unknown): string {
  return typeof state === 'object' &&
    state !== null &&
    'projectNotice' in state &&
    typeof state.projectNotice === 'string'
    ? state.projectNotice
    : ''
}

function ProjectCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-[4px] border border-[#E0E5F0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.04)]"
    >
      <div className="h-5 w-2/3 rounded bg-[#E8EDFF]" />
      <div className="mt-4 h-4 w-full rounded bg-[#F1F3FF]" />
      <div className="mt-2 h-4 w-4/5 rounded bg-[#F1F3FF]" />
      <div className="mt-6 h-3 w-1/3 rounded bg-[#E8EDFF]" />
    </div>
  )
}

export function ProjectPage() {
  const { projects, isLoading, hasLoaded, error, refreshProjects } =
    useProjects()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [notice] = useState(() => getProjectNotice(state))

  useEffect(() => {
    // Drop the notice from history so a refresh does not repeat it.
    if (getProjectNotice(state)) navigate('.', { replace: true, state: null })
  }, [navigate, state])

  return (
    <AuthenticatedLayout>
      <section aria-labelledby="projects-heading">
        {notice && (
          <p
            className="border-taskly-success/30 text-taskly-success-strong mb-6 rounded-[4px] border bg-white px-4 py-3 text-sm shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            role="status"
          >
            {notice}
          </p>
        )}
        {!(!isLoading && !error && hasLoaded && projects.length === 0) && (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1
                className="text-taskly-brand-text mt-2 text-2xl leading-8 font-semibold tracking-[-0.3px] sm:text-3xl sm:leading-9"
                id="projects-heading"
              >
                Projects
              </h1>
              <p className="text-taskly-text-secondary mt-2 max-w-2xl text-sm leading-6">
                Manage and curate your projects
              </p>
            </div>
            <Link
              className="bg-taskly-action hover:bg-taskly-primary-strong focus-visible:outline-taskly-action min-h-auth-control rounded-auth-field mt-2 inline-flex items-center px-4 py-[14px] text-sm leading-5 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
              to="/project/add"
            >
              Create New Project
            </Link>
          </div>
        )}

        {isLoading && (
          <div
            aria-label="Loading projects"
            aria-live="polite"
            className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            role="status"
          >
            <ProjectCardSkeleton />
            <ProjectCardSkeleton />
            <ProjectCardSkeleton />
          </div>
        )}

        {!isLoading && error && (
          <div
            className="mt-8 rounded-[4px] border border-[#E0E5F0] bg-white px-6 py-10 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.04)]"
            role="alert"
          >
            <img
              alt=""
              aria-hidden="true"
              className="mx-auto mb-4 size-16"
              height={64}
              src={projectError}
              width={64}
            />
            <h2 className="text-taskly-brand-text text-lg font-semibold">
              Projects could not be loaded
            </h2>
            <p className="text-taskly-text-secondary mt-2 text-sm">{error}</p>
            <Button
              className="bg-taskly-action hover:bg-taskly-primary-strong mt-5 text-white"
              onClick={() => void refreshProjects()}
              type="button"
            >
              Try Again
            </Button>
          </div>
        )}

        {!isLoading && !error && hasLoaded && projects.length === 0 && (
          <div className="mt-8 flex min-h-[480px] items-center justify-center bg-white px-4 py-10 text-center sm:min-h-[560px]">
            <div className="flex max-w-lg flex-col items-center">
              <img
                alt=""
                aria-hidden="true"
                className="size-48 object-contain sm:size-72"
                height={288}
                src={noProjectLogo}
                width={288}
              />
              <h2 className="text-taskly-brand-text mt-2 text-xl font-semibold">
                No Projects
              </h2>
              <p className="text-taskly-text-secondary mx-auto mt-2 max-w-lg text-sm leading-6">
                You don’t have any projects yet. Start by defining your first
                architectural workspace to begin tracking tasks and epics.
              </p>
              <Link
                className="bg-taskly-action hover:bg-taskly-primary-strong focus-visible:outline-taskly-action min-h-auth-control rounded-auth-field mt-6 inline-flex items-center px-4 py-[14px] text-sm leading-5 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
                to="/project/add"
              >
                Create New Project
              </Link>
            </div>
          </div>
        )}

        {!isLoading && !error && projects.length > 0 && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <article
                  className="group relative min-h-[164px] rounded-[4px] border border-[#E0E5F0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.04)] transition hover:-translate-y-0.5 hover:border-[#B8C7EC] hover:shadow-[0_10px_24px_rgba(16,24,40,0.08)]"
                  key={project.id}
                >
                  <h2 className="text-taskly-brand-text group-hover:text-taskly-action truncate text-lg font-semibold">
                    <Link
                      className="focus-visible:after:outline-taskly-action outline-none after:absolute after:inset-0 after:rounded-[4px] focus-visible:after:outline-2 focus-visible:after:outline-offset-2"
                      to={`/project/${encodeURIComponent(project.id)}/epics`}
                    >
                      {project.name}
                    </Link>
                  </h2>
                  <p className="text-taskly-text-secondary mt-3 min-h-10 text-sm leading-5">
                    {project.description || 'No description provided.'}
                  </p>
                  <div className="mt-4 flex items-center gap-3 text-[9px] leading-4 font-semibold text-[#64748B]">
                    <span className="flex items-center gap-1">
                      <NavigationIcon className="size-3" name="tasks" />
                      Tasks
                    </span>
                    <span className="flex items-center gap-1">
                      <NavigationIcon className="size-3" name="epics" />
                      Epics
                    </span>
                    <span className="flex items-center gap-1">
                      <NavigationIcon className="size-3" name="members" />
                      Members
                    </span>
                    <Link
                      aria-label={`Edit ${project.name}`}
                      className="hover:text-taskly-action focus-visible:outline-taskly-action relative z-10 -m-2 flex items-center gap-1 rounded p-2 focus-visible:outline-2"
                      to={`/project/${encodeURIComponent(project.id)}/edit`}
                    >
                      <NavigationIcon className="size-3" name="details" />
                      Edit
                    </Link>
                  </div>
                  <p className="text-taskly-text-muted mt-5 text-xs leading-4">
                    <span className="font-semibold">Created At</span>
                    <span className="ml-2">
                      {formatCreatedAt(project.created_at)}
                    </span>
                  </p>
                </article>
              ))}
              <Link
                aria-label="Add project"
                className="border-taskly-palette-002 text-taskly-text-muted focus-visible:outline-taskly-action flex min-h-[164px] items-center justify-center rounded-[4px] border border-dashed bg-white/70 text-center transition hover:border-[#B8C7EC] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2"
                to="/project/add"
              >
                <span className="flex flex-col items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-full border border-[#A6B0C3] text-xl leading-none">
                    +
                  </span>
                  <span className="text-[9px] leading-4 font-bold tracking-[0.08em] uppercase">
                    Add Project
                  </span>
                </span>
              </Link>
            </div>
            <nav
              aria-label="Project list pagination"
              className="mt-8 flex items-center justify-center gap-2"
            >
              <button
                className="text-taskly-text-muted min-h-9 rounded border border-[#E0E5F0] px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                disabled
                type="button"
              >
                Previous
              </button>
              <button
                aria-current="page"
                className="bg-taskly-action min-h-9 min-w-9 rounded px-3 text-sm font-semibold text-white"
                type="button"
              >
                1
              </button>
              <button
                className="text-taskly-text-muted min-h-9 rounded border border-[#E0E5F0] px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                disabled
                type="button"
              >
                Next
              </button>
            </nav>
          </>
        )}
      </section>
    </AuthenticatedLayout>
  )
}
