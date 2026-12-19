import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '../../../components/ui/atoms/Button'
import { Input } from '../../../components/ui/atoms/Input'
import { Label } from '../../../components/ui/atoms/Label'
import type {
  CreateProjectInput,
  ProjectFormErrors,
  ProjectFormValues,
} from '../types/project.types'

const initialValues: ProjectFormValues = { title: '', description: '' }

function validateProject(values: ProjectFormValues): ProjectFormErrors {
  const errors: ProjectFormErrors = {}
  const title = values.title.trim()

  if (!title) {
    errors.title = 'Project title is required.'
  } else if (title.length < 3) {
    errors.title = 'Project title must be at least 3 characters.'
  } else if (title.length > 100) {
    errors.title = 'Project title must be no more than 100 characters.'
  }

  if (values.description.length > 500) {
    errors.description = 'Description must be no more than 500 characters.'
  }

  return errors
}

interface CreateProjectFormProps {
  onCreateProject: (input: CreateProjectInput) => Promise<unknown>
}

export function CreateProjectForm({ onCreateProject }: CreateProjectFormProps) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<ProjectFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{
    message: string
    type: 'error' | 'success'
  } | null>(null)
  const submissionInProgress = useRef(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submissionInProgress.current) return

    const validationErrors = validateProject(values)
    setErrors(validationErrors)
    setFeedback(null)
    if (Object.keys(validationErrors).length > 0) return

    submissionInProgress.current = true
    setIsSubmitting(true)
    try {
      await onCreateProject({
        name: values.title.trim(),
        description: values.description,
      })
      setValues(initialValues)
      setErrors({})
      setFeedback({
        message: 'Project created successfully',
        type: 'success',
      })
    } catch (error) {
      setFeedback({
        message:
          error instanceof Error
            ? error.message
            : 'The project could not be created. Please try again.',
        type: 'error',
      })
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  const handleChange = (field: keyof ProjectFormValues, value: string) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    if (errors[field]) setErrors(validateProject(nextValues))
    setFeedback(null)
  }

  return (
    <form className="space-y-6" noValidate onSubmit={handleSubmit}>
      {feedback && (
        <p
          className={`rounded-auth-card border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-taskly-success/30 bg-taskly-success/10 text-taskly-success-strong'
              : 'border-taskly-error/30 bg-taskly-error/5 text-taskly-error'
          }`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}

      <div>
        <Label className="uppercase" htmlFor="project-title">
          Project Title <span aria-hidden="true">*</span>
        </Label>
        <Input
          aria-describedby={errors.title ? 'project-title-error' : undefined}
          aria-invalid={Boolean(errors.title)}
          autoComplete="off"
          id="project-title"
          onChange={(event) => handleChange('title', event.target.value)}
          placeholder="Enter project title"
          required
          value={values.title}
        />
        {errors.title && (
          <p
            className="text-taskly-error mt-1.5 text-xs leading-4"
            id="project-title-error"
            role="alert"
          >
            {errors.title}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="project-description">Description</Label>
          <span className="text-taskly-caption-2 text-taskly-text-muted">
            Optional
          </span>
        </div>
        <textarea
          aria-describedby={
            errors.description
              ? 'project-description-error project-description-count'
              : 'project-description-count'
          }
          aria-invalid={Boolean(errors.description)}
          className="rounded-auth-field bg-taskly-input text-taskly-brand-text placeholder:text-taskly-placeholder focus:border-taskly-action focus:ring-taskly-action/10 aria-invalid:border-taskly-error mt-1.5 block min-h-36 w-full resize-y border border-transparent px-4 py-3 text-base leading-6 transition outline-none focus:ring-4"
          id="project-description"
          onChange={(event) => handleChange('description', event.target.value)}
          placeholder="Provide a high-level overview of the project's architectural objectives and key milestones..."
          value={values.description}
        />
        <p
          className="text-taskly-caption-2 text-taskly-text-muted mt-1.5 text-right"
          id="project-description-count"
        >
          {values.description.length} / 500 characters
        </p>
        {errors.description && (
          <p
            className="text-taskly-error mt-1.5 text-xs leading-4"
            id="project-description-error"
            role="alert"
          >
            {errors.description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 pt-1">
        <Link
          className="text-taskly-brand-text focus-visible:outline-taskly-action min-h-auth-control inline-flex items-center px-4 py-[14px] text-sm leading-5 font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          to="/project"
        >
          Back
        </Link>
        <Button
          className="from-taskly-primary-strong to-taskly-action hover:from-taskly-action-hover-start hover:to-taskly-action-hover-end bg-linear-to-r text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Creating...' : 'Create Project'}
        </Button>
      </div>
    </form>
  )
}
