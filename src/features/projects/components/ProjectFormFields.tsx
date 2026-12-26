import { Label } from '../../../components/ui/atoms/Label'
import { FormField } from '../../../components/ui/molecules/FormField'
import errorMark from '../../../assets/ErrorMark!.svg'
import { FieldError } from '../../auth/components/FieldError'
import type { ProjectInput } from '../types/project.types'
import type { ProjectFormErrors } from '../utils/validateProject'

interface ProjectFormFieldsProps {
  values: ProjectInput
  errors: ProjectFormErrors
  namePlaceholder: string
  onChange: (field: keyof ProjectInput, value: string) => void
}

export function ProjectFormFields({
  values,
  errors,
  namePlaceholder,
  onChange,
}: ProjectFormFieldsProps) {
  const projectTitleLength = values.name.trim().length

  return (
    <>
      <div className="mt-6 border-t border-[#EEF1F7] pt-5">
        <FormField
          id="project-name"
          label="PROJECT TITLE *"
          error={<FieldError id="project-name-error" message={errors.name} />}
          inputProps={{
            'aria-describedby': errors.name ? 'project-name-error' : undefined,
            'aria-invalid': Boolean(errors.name),
            autoComplete: 'off',
            className: 'h-[54px]',
            maxLength: 100,
            name: 'name',
            onChange: (event) => onChange('name', event.target.value),
            placeholder: namePlaceholder,
            required: true,
            value: values.name,
          }}
        />
        {projectTitleLength > 0 && projectTitleLength < 3 && !errors.name && (
          <p className="font-taskly-inter text-taskly-text-muted mt-2 flex items-center gap-1.5 text-[11px] leading-[18px] font-medium">
            <img
              alt=""
              aria-hidden="true"
              className="size-3.5 shrink-0"
              height={14}
              src={errorMark}
              width={14}
            />
            <span className="text-[#BA1A1A]">
              Project title must be at least 3 characters.
            </span>
          </p>
        )}
      </div>

      <div className="mt-5">
        <Label className="w-full" htmlFor="project-description">
          <span className="flex w-full items-center justify-between">
            DESCRIPTION
            <span className="text-taskly-text-muted font-normal">Optional</span>
          </span>
        </Label>
        <textarea
          aria-describedby={
            errors.description ? 'project-description-error' : undefined
          }
          aria-invalid={Boolean(errors.description)}
          className="rounded-auth-field bg-taskly-input text-taskly-brand-text placeholder:text-taskly-placeholder focus:border-taskly-action focus:ring-taskly-action/10 aria-invalid:border-taskly-error mt-1.5 block h-[148px] w-full resize-none border border-transparent px-4 py-3 text-sm leading-5 transition outline-none focus:ring-4"
          id="project-description"
          maxLength={500}
          name="description"
          onChange={(event) => onChange('description', event.target.value)}
          placeholder="Provide a high-level overview of the project's architectural objectives and key milestones."
          value={values.description}
        />
        <FieldError
          id="project-description-error"
          message={errors.description}
        />
        <p className="text-taskly-text-muted mt-2 text-right text-[11px] leading-4">
          {values.description.length}/500 characters
        </p>
      </div>
    </>
  )
}
