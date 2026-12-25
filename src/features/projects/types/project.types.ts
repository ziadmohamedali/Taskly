export interface CreateProjectInput {
  name: string
  description: string
}

export interface Project {
  id: string | number | null
  name: string
  description: string | null
}

export interface ProjectFormValues {
  title: string
  description: string
}

export interface ProjectFormErrors {
  title?: string
  description?: string
}
