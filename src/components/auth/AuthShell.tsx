import React from 'react'
import { Banknote, PackageCheck, RefreshCw } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { usePageMeta } from '@/hooks/usePageMeta'
import { wardrobeImage } from '@/utils/wardrobe'
import { cn } from '@/utils/cn'

const HANGING = [
  { slug: 'black-long-sleeve-polo-shirt', width: '44%' },
  { slug: 'pink-polo-shirt', width: '39%' },
  { slug: 'miraggio-bella-shoulder-bag', width: '28%' },
]

const BENEFITS = [
  { icon: PackageCheck, text: 'Track every order' },
  { icon: Banknote, text: 'Cash on delivery' },
  { icon: RefreshCw, text: '5-day returns on electronics' },
]

interface AuthShellProps {
  title: string
  description: React.ReactNode
  /** Shown above the title on confirmation screens. */
  icon?: React.ReactNode
  /** The "other way in" line under the form. */
  footer?: React.ReactNode
  children?: React.ReactNode
}

/** One card: the form on the left, a stretch of the wardrobe rail on the right. */
export const AuthShell: React.FC<AuthShellProps> = ({ title, description, icon, footer, children }) => {
  usePageMeta(title)
  return (
    <Container className="py-6 sm:py-10">
      <div className="mx-auto grid max-w-[1080px] overflow-hidden rounded-frame border border-border-custom bg-card text-left md:min-h-[600px] md:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-16">
          <div className="mx-auto w-full max-w-[400px]">
            {icon && <div className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-tile">{icon}</div>}
            <h1 className="text-h1 font-semibold">{title}</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-secondary">{description}</p>
            {children && <div className="mt-7">{children}</div>}
            {footer && <p className="mt-7 border-t border-border-custom pt-5 text-[14px] text-secondary">{footer}</p>}
          </div>
        </div>

        <div className="relative hidden flex-col overflow-hidden bg-tile md:flex">
          <div className="relative flex-1" aria-hidden>
            <div className="absolute inset-x-0 top-[17%] h-[5px] bg-gradient-to-b from-[#d5d6da] to-[#85878d]" />
            <div className="absolute inset-x-5 top-[calc(17%-1px)] flex items-start justify-center">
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
          <ul className="flex flex-wrap gap-x-6 gap-y-2 px-8 pb-8 lg:px-10">
            {BENEFITS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 text-[13px] font-medium">
                <Icon className="h-4 w-4 text-secondary" strokeWidth={1.75} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Container>
  )
}

export const FormError: React.FC<{ message: string | null }> = ({ message }) =>
  message && (
    <p role="alert" className="rounded-xl border border-error/20 bg-error/5 px-3.5 py-2.5 text-[13px] font-medium text-error">
      {message}
    </p>
  )

export const authLink = 'font-semibold text-primary underline underline-offset-4 hover:text-accent'
