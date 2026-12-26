import { Navigate, useParams } from 'react-router'
import { Skeleton } from '../../../components/ui/atoms/Skeleton'
import { Breadcrumb } from '../../../components/ui/molecules/Breadcrumb'
import { ErrorState } from '../../../components/ui/molecules/ErrorState'
import { AuthenticatedLayout } from '../../auth/layouts/AuthenticatedLayout'
import { EditProjectForm } from '../components/EditProjectForm'
import { useProjectResource } from '../hooks/useProjectResource'
import {
  getProject,
  getProjectLoadErrorMessage,
} from '../services/project.service'

function EditProjectSkeleton() {
  return (
    <div className="pb-6 sm:p-8" role="status">
      <span className="sr-only">Loading project…</span>
      <Skeleton className="h-8 w-40" />
      <Skeleton className="mt-2 h-4 w-3/4" />
      <Skeleton className="mt-10 h-3 w-24" />
      <Skeleton className="mt-2 h-[54px] w-full" />
      <Skeleton className="mt-6 h-3 w-24" />
      <Skeleton className="mt-2 h-[148px] w-full" />
      <Skeleton className="mt-8 h-12 w-full sm:ml-auto sm:w-40" />
    </div>
  )
}

function EditProjectContent({ projectId }: { projectId: string }) {
  const {
    data: project,
    error,
    isLoading,
    retry,
  } = useProjectResource(projectId, getProject)

  if (error) {
    return (
      <ErrorState message={getProjectLoadErrorMessage(error)} onRetry={retry} />
    )
  }

  return (
    <section aria-labelledby="edit-project-heading">
      <div className="hidden sm:block">
        <Breadcrumb
          items={[
            { label: 'Projects', to: '/project' },
            {
              label: project?.name ?? 'Project',
              to: `/project/${encodeURIComponent(projectId)}/epics`,
            },
            { label: 'Edit' },
          ]}
        />
      </div>
      <h1
        className="text-taskly-heading-1 text-taskly-brand-text lg:text-taskly-display-medium sr-only sm:not-sr-only sm:mt-3"
        id="edit-project-heading"
      >
        Edit Project
      </h1>

      <div className="mx-auto w-full max-w-[670px] overflow-hidden sm:mt-10 sm:rounded-[4px] sm:border sm:border-[#C3C6D633]">
        {isLoading || !project ? (
          <EditProjectSkeleton />
        ) : (
          <EditProjectForm key={project.id} project={project} />
        )}
        <p className="bg-taskly-palette-003 text-taskly-body-small-2 text-taskly-text-muted rounded-lg p-6 sm:rounded-none sm:px-8 sm:py-6">
          <strong className="block font-semibold sm:inline">Pro Tip:</strong>{' '}
          You can invite project members and assign epics immediately after the
          initial creation process.
        </p>
      </div>
    </section>
  )
}

export function EditProjectPage() {
  const { projectId } = useParams()
  if (!projectId) return <Navigate replace to="/project" />

  return (
    <AuthenticatedLayout>
      <EditProjectContent projectId={projectId} />
    </AuthenticatedLayout>
  )
}
