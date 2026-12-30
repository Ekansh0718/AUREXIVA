import React from 'react'
import { cn } from '@/utils/cn'

interface OptionPillsProps {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
}

export const OptionPills: React.FC<OptionPillsProps> = ({ label, options, value, onChange }) => {
  if (options.length === 0) return null
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-[12px] text-secondary">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={cn(
              'min-h-9 min-w-10 cursor-pointer rounded-full border px-3.5 text-[13px] font-medium',
              value === option ? 'border-primary bg-primary text-white' : 'border-border-custom bg-card hover:border-primary'
            )}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}
