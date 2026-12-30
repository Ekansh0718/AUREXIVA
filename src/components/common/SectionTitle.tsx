import React from 'react'
import { cn } from '@/utils/cn'

interface SectionTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  subtitle?: string
  align?: 'left' | 'center' | 'right'
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  subtitle,
  align = 'left',
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'mb-6 flex flex-col gap-1.5',
        align === 'center' && 'items-center text-center',
        align === 'right' && 'items-end text-right',
        className
      )}
      {...props}
    >
      <h1 className="text-h1 font-semibold text-primary">
        {title}
      </h1>
      {subtitle && (
        <p className="max-w-xl text-small leading-relaxed text-secondary">
          {subtitle}
        </p>
      )}
    </div>
  )
}
