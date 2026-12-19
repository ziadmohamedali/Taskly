import { Link } from 'react-router'
import { AuthenticatedLayout } from '../../auth/layouts/AuthenticatedLayout'
import { NavigationIcon } from '../../../components/ui/atoms/NavigationIcon'
import { CreateProjectForm } from '../components/CreateProjectForm'
import { useProjects } from '../hooks/useProjects'

export function CreateProjectPage() {
  const { createProject } = useProjects()

  return (
    <AuthenticatedLayout>
      <section aria-labelledby="create-project-heading" className="w-full">
        <nav
          aria-label="Breadcrumb"
          className="text-taskly-text-muted flex items-center gap-2 text-xs font-medium tracking-wide uppercase"
        >
          <Link
            className="hover:text-taskly-action focus-visible:outline-taskly-action focus-visible:outline-2 focus-visible:outline-offset-2"
            to="/project"
          >
            Projects
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-taskly-brand-text">
            Add New Project
          </span>
        </nav>

        <header className="mt-3 mb-8">
          <h1
            className="text-taskly-brand-text text-taskly-heading-2 sm:text-taskly-heading-1"
            id="create-project-heading"
          >
            Add New Project
          </h1>
        </header>

        <div className="rounded-auth-card shadow-auth-card mx-auto w-full max-w-2xl overflow-hidden border border-[#E0E5F0] bg-white">
          <div className="p-5 sm:p-8">
            <div className="mb-8 flex items-start gap-3">
              <span className="bg-taskly-info text-taskly-action grid size-10 shrink-0 place-items-center rounded-lg">
                <NavigationIcon name="projects" />
              </span>
              <div>
                <h2 className="text-taskly-brand-text text-taskly-heading-3-small">
                  Initialize New Project
                </h2>
                <p className="text-taskly-text-secondary text-taskly-body-small-2 mt-0.5">
                  Define the scope and foundational details of your project.
                </p>
              </div>
            </div>
            <CreateProjectForm onCreateProject={createProject} />
          </div>
          <p className="text-taskly-text-secondary text-taskly-body-small-2 bg-taskly-background border-t border-[#E6EAF2] px-5 py-3 sm:px-8">
            <span className="text-taskly-brand-text font-semibold">
              Pro Tip:
            </span>{' '}
            You can invite project members and assign epics immediately after
            the initial creation process.
          </p>
        </div>
      </section>
    </AuthenticatedLayout>
  )
}
