import type { ReactNode } from 'react'
import { Avatar } from '../../../components/ui/atoms/Avatar'
import { RoleBadge } from '../../../components/ui/atoms/RoleBadge'
import { Skeleton } from '../../../components/ui/atoms/Skeleton'
import type { AuthenticatedUser } from '../../auth/types/auth.types'
import type { ProjectMember } from '../types/project.types'

const rowClassName =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[4px] border border-[#EEF1F7] bg-taskly-background p-4 sm:grid-cols-[minmax(0,1fr)_7rem] sm:gap-6 sm:rounded-none sm:border-0 sm:border-t sm:px-8 sm:py-5'

function MemberTable({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl sm:overflow-hidden sm:rounded-[4px] sm:border sm:border-[#EEF1F7] sm:shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div
        aria-hidden="true"
        className="bg-taskly-palette-003 text-taskly-caption text-taskly-palette-001 hidden grid-cols-[minmax(0,1fr)_7rem] gap-6 px-8 py-5 uppercase sm:grid"
      >
        <span>Member</span>
        <span>Role</span>
      </div>
      {children}
    </div>
  )
}

export function ProjectMemberListSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading project members…</span>
      <MemberTable>
        <div className="space-y-3 sm:space-y-0">
          {Array.from({ length: 5 }, (_, index) => (
            <div className={rowClassName} key={index}>
              <div className="flex min-w-0 items-center gap-4">
                <Skeleton className="size-12 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
              </div>
              <Skeleton className="h-4 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </MemberTable>
    </div>
  )
}

interface ProjectMemberListProps {
  currentUser: AuthenticatedUser | null
  members: ProjectMember[]
}

export function ProjectMemberList({
  currentUser,
  members,
}: ProjectMemberListProps) {
  return (
    <MemberTable>
      <ul aria-label="Project members" className="space-y-3 sm:space-y-0">
        {members.map((member) => {
          // project_members exposes only user_id and role, and the backend has no
          // public profiles, so a name and email are known only for the signed-in user.
          const profile = member.userId === currentUser?.id ? currentUser : null
          const name = profile?.name ?? null

          return (
            <li className={rowClassName} key={member.id}>
              <div className="flex min-w-0 items-center gap-4">
                <Avatar name={name} />
                <div className="min-w-0">
                  <p className="text-taskly-brand-text truncate text-sm leading-5 font-bold">
                    {name ?? 'Name unavailable'}
                  </p>
                  <p className="text-taskly-body-small-2 text-taskly-palette-001 truncate">
                    {profile?.email ||
                      `Email unavailable · ID ${member.userId.slice(0, 8)}`}
                  </p>
                </div>
              </div>
              <div className="min-w-0">
                <span className="sr-only">Role: </span>
                <RoleBadge role={member.role} />
              </div>
            </li>
          )
        })}
      </ul>
    </MemberTable>
  )
}
