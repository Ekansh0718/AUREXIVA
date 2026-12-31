import React from 'react'
import { Link } from 'react-router-dom'
import { Container } from '@/components/common/Container'
import { PrimaryButton } from '@/components/ui/Button'

export const NotFound: React.FC = () => {
  return (
    <Container className="py-20 sm:py-24 text-center flex flex-col items-center gap-3">
      <img src="/wardrobe/essential-hoodie/front.webp" alt="" className="h-44 w-auto" />
      <h1 className="text-display font-semibold leading-tight">Nothing on this hanger.</h1>
      <p className="text-body text-secondary max-w-md leading-relaxed">
        This page doesn't exist or has moved. The wardrobe is still open.
      </p>
      <Link to="/" className="mt-4">
        <PrimaryButton>Back to the wardrobe</PrimaryButton>
      </Link>
    </Container>
  )
}
