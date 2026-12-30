import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Twitter, Facebook, Youtube, ArrowRight, Check } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { AurexivaLogo } from '@/components/common/AurexivaLogo'
import { supabase } from '@/lib/supabase'

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const currentYear = new Date().getFullYear()

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setStatus('submitting')
    const { error } = await supabase.from('newsletter_subscribers').insert({ email: email.trim() })

    if (error) {
      // Unique constraint violation = already subscribed; treat as success.
      if (error.code === '23505') {
        setStatus('success')
      } else {
        setStatus('error')
        setErrorMessage('Something went wrong. Please try again.')
        return
      }
    } else {
      setStatus('success')
    }
    setEmail('')
  }

  const shopLinks = [
    { label: 'Footwear', href: '/products?category=footwear' },
    { label: 'Clothing', href: '/products?category=clothing' },
    { label: 'Electronics', href: '/products?category=electronics' },
    { label: 'Bags', href: '/products?category=bags' },
  ]

  const customerServiceLinks = [
    { label: 'Track Order', href: '/orders' },
    { label: 'Bulk / Wholesale Orders', href: '/bulk-order' },
    { label: 'Shipping Policy', href: '/policies/shipping' },
    { label: 'Return & Refund Policy', href: '/policies/returns' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'About Us', href: '/about' },
  ]

  const socials = [
    { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
    { label: 'Facebook', href: 'https://facebook.com', icon: Facebook },
    { label: 'Twitter', href: 'https://twitter.com', icon: Twitter },
    { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
  ]

  return (
    <footer className="px-3 pb-3 sm:px-6 sm:pb-6">
      <div className="mx-auto max-w-[1400px] overflow-hidden rounded-[var(--radius-frame)] bg-primary pt-[72px] text-left text-white">
        <Container>
          <div className="grid grid-cols-1 gap-10 pb-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr] lg:gap-12">
            {/* Brand */}
            <div className="flex flex-col gap-6">
              <div>
                <Link to="/">
                  <AurexivaLogo iconClassName="h-10" textClassName="text-[17px]" />
                </Link>
                <p className="mt-5 max-w-xs font-display text-[26px] font-bold leading-tight text-white">
                  Everything you need. All in one place.
                </p>
                <address className="mt-4 text-[14px] not-italic leading-relaxed text-white/50">
                  Chainpur Mobarakpur, Siwan, Bihar 841203
                  <br />
                  GSTIN: 10ABFCA8055J1ZS
                </address>
              </div>
              <div className="flex items-center gap-2">
                {socials.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white/80 hover:border-sun hover:bg-sun hover:text-primary"
                    aria-label={label}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                ))}
              </div>
            </div>

            {/* Shop */}
            <div className="flex flex-col gap-5">
              <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-sun">Shop</span>
              <ul className="flex flex-col gap-1 lg:gap-3">
                {shopLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="inline-block py-1.5 text-[17px] font-medium text-white/75 hover:text-white hover:underline hover:underline-offset-4 lg:py-0"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer service */}
            <div className="flex flex-col gap-5">
              <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-sun">Customer Service</span>
              <ul className="flex flex-col gap-1 lg:gap-3">
                {customerServiceLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="inline-block py-1.5 text-[17px] font-medium text-white/75 hover:text-white hover:underline hover:underline-offset-4 lg:py-0"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter */}
            <div className="flex flex-col gap-4">
              <span className="text-[12px] font-bold uppercase tracking-[0.2em] text-sun">Newsletter</span>
              <p className="max-w-sm text-[16px] leading-relaxed text-white/70">
                Subscribe to get updates on new arrivals and offers.
              </p>
              {status === 'success' ? (
                <p className="mt-2 flex items-center gap-2 text-[15px] text-white">
                  <Check className="h-4 w-4 text-sun" /> You're subscribed — thank you.
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-2 flex w-full items-center rounded-full bg-white/10 p-1.5 pl-5 focus-within:bg-white/15">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    required
                    disabled={status === 'submitting'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border-none bg-transparent text-[16px] text-white outline-none placeholder:text-white/40 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sun text-primary hover:bg-white cursor-pointer disabled:opacity-60"
                    aria-label="Submit"
                  >
                    <ArrowRight className="h-[18px] w-[18px]" />
                  </button>
                </form>
              )}
              {status === 'error' && <p className="text-[13px] text-error">{errorMessage}</p>}
            </div>
          </div>
        </Container>

        {/* Oversized wordmark */}
        <div className="select-none overflow-hidden border-t border-white/10 pt-6 text-center" aria-hidden>
          <span className="block font-display text-[19vw] font-extrabold uppercase leading-[0.8] tracking-tighter text-white/[0.08] sm:text-[15vw] xl:text-[200px]">
            Aurexiva
          </span>
        </div>

        <Container>
          <div className="flex flex-col items-center justify-between gap-4 pb-8 pt-6 text-[14px] text-white/55 md:flex-row">
            <div className="flex flex-col items-center gap-3 md:flex-row md:gap-8">
              <span>© {currentYear} AUREXIVA PRODUCT PRIVATE LIMITED. All rights reserved.</span>
              <div className="flex gap-6">
                <Link to="/policies/privacy" className="inline-block py-2 hover:text-white">Privacy Policy</Link>
                <Link to="/policies/terms" className="inline-block py-2 hover:text-white">Terms of Service</Link>
              </div>
            </div>
            <span className="select-none text-[13px] text-white/45">Secure checkout on every order</span>
          </div>
        </Container>
      </div>
    </footer>
  )
}
