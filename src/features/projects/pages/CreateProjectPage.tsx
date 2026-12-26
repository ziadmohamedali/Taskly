import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '../../../components/ui/atoms/Button'
import { AuthenticatedLayout } from '../../auth/layouts/AuthenticatedLayout'
import { ProjectFormFields } from '../components/ProjectFormFields'
import { useProjects } from '../hooks/useProjects'
import { getProjectErrorMessage } from '../services/project.service'
import type { ProjectInput } from '../types/project.types'
import {
  validateProject,
  type ProjectFormErrors,
} from '../utils/validateProject'
import addNewProjectLogo from '../../../assets/AddNewProjectLogo.svg'

export function CreateProjectPage() {
  const { createProject } = useProjects()
  const [values, setValues] = useState<ProjectInput>({
    name: '',
    description: '',
  })
  const [errors, setErrors] = useState<ProjectFormErrors>({})
  const [requestError, setRequestError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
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
    setSuccessMessage('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submittingRef.current) return

    const validationErrors = validateProject(values)
    setErrors(validationErrors)
    setRequestError('')
    setSuccessMessage('')
    if (Object.keys(validationErrors).length > 0) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await createProject({
        name: values.name.trim(),
        description: values.description.trim(),
      })
      setValues({ name: '', description: '' })
      setErrors({})
      setSuccessMessage('Project created successfully.')
    } catch (error) {
      setSuccessMessage('')
      setRequestError(
        error instanceof Error
          ? getProjectErrorMessage(error, 'create')
          : 'Failed to add new project. Please try again later.',
      )
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <AuthenticatedLayout>
      <section aria-labelledby="create-project-heading" className="w-full">
        {successMessage && (
          <p
            aria-live="polite"
            className="border-taskly-success/30 text-taskly-success-strong mb-6 rounded-[4px] border bg-white px-4 py-3 text-sm shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            role="status"
          >
            {successMessage}
          </p>
        )}
        <nav
          aria-label="Breadcrumb"
          className="text-taskly-text-muted flex items-center gap-2 text-[10px] leading-4 font-bold tracking-[0.08em] uppercase"
        >
          <Link
            className="hover:text-taskly-action focus-visible:outline-taskly-action focus-visible:outline-2 focus-visible:outline-offset-2"
            to="/project"
          >
            Projects
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-taskly-brand-text">Add New Project</span>
        </nav>
        <h1
          className="text-taskly-brand-text mt-4 text-xl leading-7 font-semibold tracking-[-0.2px] sm:text-2xl sm:leading-8"
          id="create-project-heading"
        >
          Add New Project
        </h1>

        <div className="mx-auto mt-6 w-full max-w-[670px] overflow-hidden rounded-[4px] border border-[#C3C6D633]">
          <form
            className="w-full bg-white px-5 py-6 sm:px-6"
            noValidate
            onSubmit={(event) => void handleSubmit(event)}
          >
            <div className="flex items-start gap-3">
              <img
                alt=""
                aria-hidden="true"
                className="h-11 w-[46px] shrink-0"
                height={44}
                src={addNewProjectLogo}
                width={46}
              />
              <div>
                <h2 className="text-taskly-brand-text text-base leading-6 font-semibold">
                  Initialize New Project
                </h2>
                <p className="text-taskly-text-muted mt-0.5 text-xs leading-5">
                  Define the scope and foundational details of your project.
                </p>
              </div>
            </div>

            <ProjectFormFields
              errors={errors}
              namePlaceholder="Pr"
              onChange={handleFieldChange}
              values={values}
            />

            {requestError && (
              <p
                className="border-taskly-error/30 bg-taskly-error/5 text-taskly-error mt-5 rounded-[4px] border px-4 py-3 text-sm"
                role="alert"
              >
                {requestError}
              </p>
            )}

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EEF1F7] pt-5">
              <Link
                className="focus-visible:outline-taskly-action text-taskly-text-secondary hover:text-taskly-brand-text inline-flex h-11 items-center rounded-md px-3 text-xs leading-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
                to="/project"
              >
                Back
              </Link>
              <Button
                className="bg-taskly-action hover:bg-taskly-primary-strong h-11 text-white"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? 'Creating...' : 'Create Project'}
              </Button>
            </div>
          </form>
          <div className="flex w-full items-start gap-2 bg-[#F1F3FF] px-4 py-4 text-[#64748B]">
            <span
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-base leading-6"
            >
              ◷
            </span>
            <p className="min-w-0 flex-1 text-sm leading-[1.5]">
              <strong className="text-[15px] font-semibold">Pro Tip:</strong>{' '}
              You can define project members and assign epics immediately after
              the initial creation process.
            </p>
          </div>
        </div>
      </section>
    </AuthenticatedLayout>
  )
}
