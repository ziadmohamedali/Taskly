export interface Project {
  id: string
  name: string
  description: string | null
  created_at: string
}

export interface ProjectInput {
  name: string
  description: string
}

export interface ProjectMember {
  id: string
  userId: string
  role: string
}

export type ProjectSection = 'tasks' | 'epics'
