import React from 'react'
import { cn } from '@/utils/cn'

interface AurexivaLogoProps {
  className?: string
}

/** Mark + live-text wordmark. The mark file is white line art, so it is darkened here. */
export const AurexivaLogo: React.FC<AurexivaLogoProps> = ({ className }) => (
  <span className={cn('inline-flex select-none items-center gap-2', className)}>
    <img src="/logo-mark.png" alt="" className="h-8 w-auto object-contain brightness-0" />
    <span className="font-display text-[17px] font-semibold leading-none tracking-[-0.02em]">Aurexiva</span>
  </span>
)
