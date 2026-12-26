import { Navigate, useParams } from 'react-router'
import { Button } from '../../../components/ui/atoms/Button'
import { NavigationIcon } from '../../../components/ui/atoms/NavigationIcon'
import { Skeleton } from '../../../components/ui/atoms/Skeleton'
import { Breadcrumb } from '../../../components/ui/molecules/Breadcrumb'
import { ErrorState } from '../../../components/ui/molecules/ErrorState'
import { useAuth } from '../../auth/hooks/useAuth'
import { AuthenticatedLayout } from '../../auth/layouts/AuthenticatedLayout'
import {
  ProjectMemberList,
  ProjectMemberListSkeleton,
} from '../components/ProjectMemberList'
import { useProjectResource } from '../hooks/useProjectResource'
import { useProjects } from '../hooks/useProjects'
import { getProjectMembers } from '../services/project.service'

function MembersEmptyState() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-[4px] border border-[#EEF1F7] px-6 py-12 text-center">
      <span className="bg-taskly-info text-taskly-brand-text grid size-16 place-items-center rounded-xl">
        <NavigationIcon className="size-8" name="members" />
      </span>
      <h2 className="text-taskly-heading-3 text-taskly-brand-text mt-6">
        No members yet
      </h2>
      <p className="text-taskly-body-medium-2 text-taskly-text-secondary mt-2 max-w-xs">
        People who join this project will appear here with their role.
      </p>
    </div>
  )
}

function ProjectMembersContent({ projectId }: { projectId: string }) {
  const { user } = useAuth()
  const { activeProject } = useProjects()
  const {
    data: members,
    error,
    isLoading,
    retry,
  } = useProjectResource(projectId, getProjectMembers)

  if (error) {
    return (
      <ErrorState
        message="We're having trouble retrieving your project members right now. Please try again in a moment."
        onRetry={retry}
      />
    )
  }

  return (
    <section aria-labelledby="project-members-heading">
      <div className="hidden sm:block">
        {isLoading || !activeProject ? (
          <Skeleton className="h-4 w-48" />
        ) : (
          <Breadcrumb
            items={[
              { label: 'Projects', to: '/project' },
              {
                label: activeProject.name,
                to: `/project/${encodeURIComponent(projectId)}/epics`,
              },
              { label: 'Members' },
            ]}
          />
        )}
      </div>
      <div className="flex items-center justify-center gap-4 sm:mt-3 sm:justify-between">
        <h1
          className="text-taskly-heading-1 text-taskly-brand-text lg:text-taskly-display-medium"
          id="project-members-heading"
        >
          Project Members
        </h1>
        <Button
          aria-label="Invite Members"
          className="sm:rounded-auth-field fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 inline-flex shrink-0 items-center justify-center gap-2 rounded-lg p-3 shadow-lg sm:static sm:px-6 sm:shadow-md"
          type="button"
          variant="gradient"
        >
          <NavigationIcon className="size-5" name="invite" />
          <span className="hidden sm:inline">Invite Members</span>
        </Button>
      </div>

      <div className="mt-4 pb-16 sm:mt-10 sm:pb-0 lg:mt-16">
        {isLoading || !members ? (
          <ProjectMemberListSkeleton />
        ) : members.length === 0 ? (
          <MembersEmptyState />
        ) : (
          <ProjectMemberList currentUser={user} members={members} />
        )}
      </div>
    </section>
  )
}

export function ProjectMembersPage() {
  const { projectId } = useParams()
  const { projects, hasLoaded, isLoading, error } = useProjects()
  const isUnknownProject =
    hasLoaded &&
    !isLoading &&
    !error &&
    !projects.some((project) => project.id === projectId)

  if (!projectId || isUnknownProject) return <Navigate replace to="/project" />

  return (
    <AuthenticatedLayout>
      <ProjectMembersContent projectId={projectId} />
    </AuthenticatedLayout>
  )
}
