import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import addNewProjectLogo from '../../../assets/AddNewProjectLogo.svg'
import { Button } from '../../../components/ui/atoms/Button'
import { useProjects } from '../hooks/useProjects'
import { getProjectUpdateErrorMessage } from '../services/project.service'
import type { Project, ProjectInput } from '../types/project.types'
import {
  validateProject,
  type ProjectFormErrors,
} from '../utils/validateProject'
import { ProjectFormFields } from './ProjectFormFields'

interface EditProjectFormProps {
  project: Project
}

export function EditProjectForm({ project }: EditProjectFormProps) {
  const navigate = useNavigate()
  const { updateProject } = useProjects()
  const [values, setValues] = useState<ProjectInput>({
    name: project.name,
    description: project.description ?? '',
  })
  const [errors, setErrors] = useState<ProjectFormErrors>({})
  const [requestError, setRequestError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  const handleFieldChange = (field: keyof ProjectInput, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      const nextErrors = { ...current }
      delete nextErrors[field]
      return nextErrors
    })
    setRequestError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submittingRef.current) return

    const validationErrors = validateProject(values)
    setErrors(validationErrors)
    setRequestError('')
    if (Object.keys(validationErrors).length > 0) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await updateProject(project.id, {
        name: values.name.trim(),
        description: values.description.trim(),
      })
      navigate('/project', {
        state: { projectNotice: 'Project updated successfully' },
      })
    } catch (error) {
      setRequestError(getProjectUpdateErrorMessage(error))
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form
      className="bg-white pb-6 sm:p-8"
      noValidate
      onSubmit={(event) => void handleSubmit(event)}
    >
      <div className="flex items-start gap-4">
        <img
          alt=""
          aria-hidden="true"
          className="hidden h-11 w-[46px] shrink-0 sm:block"
          height={44}
          src={addNewProjectLogo}
          width={46}
        />
        <div className="min-w-0">
          <h2 className="text-taskly-heading-2 text-taskly-brand-text">
            Edit Project
          </h2>
          <p className="text-taskly-body-medium-2 text-taskly-text-muted">
            Define the scope and foundational details of your project.
          </p>
        </div>
      </div>

      <ProjectFormFields
        errors={errors}
        namePlaceholder="Project title"
        onChange={handleFieldChange}
        values={values}
      />

      {requestError && (
        <p
          className="border-taskly-error/30 bg-taskly-error/5 text-taskly-error mt-5 rounded-[4px] border px-4 py-3 text-sm break-words"
          role="alert"
        >
          {requestError}
        </p>
      )}

      <div className="mt-8 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          className="focus-visible:outline-taskly-action text-taskly-text-secondary hover:text-taskly-brand-text inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
          to="/project"
        >
          Cancel
        </Link>
        <Button
          className="sm:min-w-40"
          disabled={isSubmitting}
          type="submit"
          variant="gradient"
        >
          {isSubmitting ? 'Saving…' : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}
