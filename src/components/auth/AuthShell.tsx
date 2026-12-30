import React from 'react'
import { Container } from '@/components/common/Container'
import { wardrobeImage } from '@/utils/wardrobe'
import { cn } from '@/utils/cn'

const HANGING = [
  { slug: 'black-long-sleeve-polo-shirt', width: '43%' },
  { slug: 'pink-polo-shirt', width: '38%' },
  { slug: 'miraggio-bella-shoulder-bag', width: '27%' },
]

/** Form on one side, a short stretch of the rail on the other. */
export const AuthShell: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <Container className="py-6 sm:py-10">
    <div className="mx-auto grid max-w-[960px] gap-3 md:grid-cols-2">
      <div className={cn('rounded-[var(--radius-frame)] border border-border-custom bg-card p-6 text-left sm:p-8', className)}>{children}</div>
      <div className="relative hidden min-h-[460px] overflow-hidden rounded-[var(--radius-frame)] bg-tile md:block" aria-hidden>
        <div className="absolute inset-x-0 top-[16%] h-[5px] bg-gradient-to-b from-[#d5d6da] to-[#85878d]" />
        <div className="absolute inset-x-4 bottom-0 top-[calc(16%-1px)] flex items-start justify-center">
          {HANGING.map((item, i) => (
            <img
              key={item.slug}
              src={wardrobeImage(item.slug, 'front')}
              alt=""
              className={cn('h-auto', i > 0 && '-ml-[7%]')}
              style={{ width: item.width }}
            />
          ))}
        </div>
      </div>
    </div>
  </Container>
)
