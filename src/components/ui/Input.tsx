import React, { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Label } from '@/components/ui/Label'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  /** Sits on the label's line, right aligned (e.g. "Forgot password?"). */
  labelAction?: React.ReactNode
  error?: string
  helperText?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, labelAction, error, helperText, id, ...props }, ref) => {
    const generatedId = React.useId()
    const inputId = id || generatedId
    const noteId = `${inputId}-note`
    const isPassword = type === 'password'
    const [isRevealed, setRevealed] = useState(false)

    return (
      <div className="flex w-full flex-col gap-1.5 text-left">
        {(label || labelAction) && (
          <div className="flex items-center justify-between gap-3">
            {label && <Label htmlFor={inputId}>{label}</Label>}
            {labelAction}
          </div>
        )}
        <div className="relative">
          <input
            type={isPassword && isRevealed ? 'text' : type}
            id={inputId}
            ref={ref}
            aria-invalid={Boolean(error)}
            aria-describedby={error || helperText ? noteId : undefined}
            className={cn(
              'flex w-full h-11 border border-border-custom bg-card px-3.5 text-[15px] placeholder:text-secondary/60 hover:border-primary/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50 rounded-xl',
              isPassword && 'pr-12',
              error && 'border-error focus:border-error focus:ring-error/20',
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              aria-label="Show password"
              aria-pressed={isRevealed}
              onClick={() => setRevealed((shown) => !shown)}
              className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-xl text-secondary hover:text-primary"
            >
              {isRevealed ? <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.75} /> : <Eye className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            </button>
          )}
        </div>
        {error && <p id={noteId} className="text-xs text-error font-medium">{error}</p>}
        {!error && helperText && <p id={noteId} className="text-xs text-secondary">{helperText}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
