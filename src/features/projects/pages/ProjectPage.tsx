import { AuthenticatedLayout } from '../../auth/layouts/AuthenticatedLayout'
import { Link } from 'react-router'
import noProjectPicture from '../../../assets/no-project-pic.svg'
import { Button } from '../../../components/ui/atoms/Button'
import { useProjects } from '../hooks/useProjects'

export function ProjectPage() {
  const { projects, isLoading, error, reloadProjects } = useProjects()

  return (
    <AuthenticatedLayout>
      <section
        aria-labelledby="projects-heading"
        className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1
            className="text-taskly-brand-text text-taskly-heading-2 sm:text-taskly-heading-1 mt-2"
            id="projects-heading"
          >
            Projects
          </h1>
          <p className="text-taskly-text-secondary mt-2 max-w-2xl text-sm leading-6">
            Manage and curate your projects
          </p>
        </div>
        <Link
          className="from-taskly-primary-strong to-taskly-action hover:from-taskly-action-hover-start hover:to-taskly-action-hover-end focus-visible:outline-taskly-action min-h-auth-control rounded-auth-field inline-flex items-center justify-center bg-linear-to-r px-4 py-[14px] text-sm leading-5 font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition focus-visible:outline-2 focus-visible:outline-offset-2"
          to="/project/add"
        >
          Create New Project
        </Link>
      </section>

      {isLoading ? (
        <p
          aria-live="polite"
          className="text-taskly-text-secondary mt-8 text-sm"
          role="status"
        >
          Loading projects...
        </p>
      ) : error ? (
        <div
          className="bg-taskly-error/5 text-taskly-error border-taskly-error/30 mt-8 flex flex-col gap-3 rounded-lg border px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <p>{error}</p>
          <Button
            className="border-taskly-error/30 text-taskly-error border bg-white px-3 py-2"
            onClick={reloadProjects}
            type="button"
          >
            Try again
          </Button>
        </div>
      ) : projects.length === 0 ? (
        <section
          aria-labelledby="empty-projects-heading"
          className="rounded-auth-card shadow-auth-card mt-8 border border-[#E0E5F0] bg-white px-5 py-12 text-center sm:px-8"
        >
          <img
            alt=""
            aria-hidden="true"
            className="mx-auto mb-4 block h-auto w-56 max-w-full sm:w-72"
            height={288}
            src={noProjectPicture}
            width={288}
          />
          <h2
            className="text-taskly-brand-text text-taskly-heading-3-small"
            id="empty-projects-heading"
          >
            No projects yet
          </h2>
          <p className="text-taskly-text-secondary mx-auto mt-2 max-w-md text-sm leading-6">
            Create your first project to organize your team&apos;s work.
          </p>
          <Link
            className="from-taskly-primary-strong to-taskly-action hover:from-taskly-action-hover-start hover:to-taskly-action-hover-end focus-visible:outline-taskly-action min-h-auth-control rounded-auth-field mt-6 inline-flex items-center justify-center bg-linear-to-r px-4 py-[14px] text-sm leading-5 font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition focus-visible:outline-2 focus-visible:outline-offset-2"
            to="/project/add"
          >
            Create your first project
          </Link>
        </section>
      ) : (
        <section
          aria-label="Your projects"
          className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {projects.map((project, index) => (
            <article
              className="rounded-auth-card border border-[#E0E5F0] bg-white p-5 shadow-[0_4px_16px_rgba(4,27,60,0.04)]"
              key={project.id ?? `${project.name}-${index}`}
            >
              <h2 className="text-taskly-brand-text text-base leading-6 font-semibold">
                {project.name}
              </h2>
              {project.description && (
                <p className="text-taskly-text-secondary mt-2 line-clamp-3 text-sm leading-6">
                  {project.description}
                </p>
              )}
            </article>
          ))}
        </section>
      )}
    </AuthenticatedLayout>
  )
}
