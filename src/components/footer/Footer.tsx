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

  const columns = [
    { title: 'Shop', links: shopLinks },
    { title: 'Help', links: customerServiceLinks },
  ]

  return (
    <footer className="mt-auto border-t border-border-custom bg-tile text-left">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-[1.5fr_1fr_1.2fr_1.6fr]">
        <div className="col-span-2 lg:col-span-1">
          <Link to="/" aria-label="Aurexiva home">
            <AurexivaLogo />
          </Link>
          <address className="mt-3 text-[13px] not-italic leading-relaxed text-secondary">
            Chainpur Mobarakpur, Siwan, Bihar 841203
            <br />
            GSTIN 10ABFCA8055J1ZS
          </address>
          <div className="-ml-2.5 mt-2 flex">
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full text-secondary hover:bg-border-custom hover:text-primary"
              >
                <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} />
              </a>
            ))}
          </div>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="mb-2 text-[13px] font-semibold">{column.title}</p>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="inline-block py-1 text-[13px] text-secondary hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="col-span-2 lg:col-span-1">
          <p className="mb-2 text-[13px] font-semibold">New arrivals by email</p>
          {status === 'success' ? (
            <p className="flex items-center gap-2 text-[13px]">
              <Check className="h-4 w-4 text-success" /> You're subscribed. Thank you.
            </p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex max-w-sm items-center rounded-full border border-border-custom bg-card p-1 pl-4 focus-within:border-primary">
              <input
                type="email"
                placeholder="Your email"
                aria-label="Email address"
                required
                disabled={status === 'submitting'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-secondary disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={status === 'submitting'}
                aria-label="Subscribe"
                className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-white hover:opacity-80 disabled:opacity-60"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
          {status === 'error' && <p className="mt-2 text-[13px] text-error">{errorMessage}</p>}
        </div>
      </Container>
      <Container>
        <div className="flex flex-col gap-2 border-t border-[#dddce2] py-4 text-[12px] text-secondary sm:flex-row sm:items-center sm:justify-between">
          <span>© {currentYear} Aurexiva Product Private Limited</span>
          <div className="flex gap-5">
            <Link to="/policies/privacy" className="py-1 hover:text-primary">Privacy</Link>
            <Link to="/policies/terms" className="py-1 hover:text-primary">Terms</Link>
          </div>
        </div>
      </Container>
    </footer>
  )
}
