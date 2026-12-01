import React from 'react'
import { cn } from '@/utils/cn'
import { Label } from '@/components/ui/Label'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, error, helperText, id, ...props }, ref) => {
    const generatedId = React.useId()
    const inputId = id || generatedId

    return (
      <div className="flex w-full flex-col gap-1.5 text-left">
        {label && <Label htmlFor={inputId}>{label}</Label>}
        <input
          type={type}
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error)}
          className={cn(
            'flex w-full border border-primary/20 bg-card px-4 py-3 text-[15px] transition-all duration-300 placeholder:text-secondary/50 focus:outline-none focus:border-primary focus:ring-2 focus:ring-sun disabled:cursor-not-allowed disabled:opacity-50 rounded-2xl',
            error && 'border-error focus:border-error focus:ring-error/20',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-error font-medium select-none">{error}</p>}
        {!error && helperText && <p className="text-xs text-secondary/70 select-none">{helperText}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
