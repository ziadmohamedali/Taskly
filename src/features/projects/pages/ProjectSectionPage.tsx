import { Navigate, useParams } from 'react-router'
import { AuthenticatedLayout } from '../../auth/layouts/AuthenticatedLayout'
import { useProjects } from '../hooks/useProjects'
import type { ProjectSection } from '../types/project.types'

const sectionTitles: Record<ProjectSection, string> = {
  tasks: 'Tasks',
  epics: 'Epics',
}

function isProjectSection(value: string | undefined): value is ProjectSection {
  return value === 'tasks' || value === 'epics'
}

export function ProjectSectionPage() {
  const { projectId, section } = useParams()
  const { projects, isLoading, hasLoaded } = useProjects()

  if (!isProjectSection(section) || !projectId) {
    return <Navigate replace to="/project" />
  }

  const project = projects.find((item) => item.id === projectId)
  if (hasLoaded && !isLoading && !project) {
    return <Navigate replace to="/project" />
  }

  return (
    <AuthenticatedLayout>
      {project ? (
        <section aria-labelledby="project-section-heading">
          <h1
            className="text-taskly-brand-text mt-2 text-2xl leading-8 font-semibold tracking-[-0.3px] sm:text-3xl sm:leading-9"
            id="project-section-heading"
          >
            {sectionTitles[section]}
          </h1>
          <p className="text-taskly-text-secondary mt-2 text-sm leading-6">
            {project.name}
          </p>
        </section>
      ) : (
        <p
          aria-live="polite"
          className="text-taskly-text-secondary"
          role="status"
        >
          Loading project…
        </p>
      )}
    </AuthenticatedLayout>
  )
}
