import { AuthenticatedLayout } from '../../auth/layouts/AuthenticatedLayout'

export function ProjectPage() {
  return (
    <AuthenticatedLayout>
      <section aria-labelledby="projects-heading">
        <h1
          className="text-taskly-brand-text mt-2 text-2xl leading-8 font-semibold tracking-[-0.3px] sm:text-3xl sm:leading-9"
          id="projects-heading"
        >
          Projects
        </h1>
        <p className="text-taskly-text-secondary mt-2 max-w-2xl text-sm leading-6">
          Manage and curate your projects
        </p>
      </section>
    </AuthenticatedLayout>
  )
}
