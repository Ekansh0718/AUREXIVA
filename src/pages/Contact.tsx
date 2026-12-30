import React from 'react'
import { Mail, Phone, Clock, MapPin } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { SectionTitle } from '@/components/common/SectionTitle'
import { usePageMeta } from '@/hooks/usePageMeta'

export const Contact: React.FC = () => {
  usePageMeta('Contact Us', 'Get in touch with the Aurexiva support team.')

  return (
    <Container className="py-8 sm:py-10 text-left max-w-[960px]">
      <SectionTitle title="Contact us" subtitle="We're here to help with orders, returns, or anything else." />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex items-start gap-4 bg-white border border-border-custom p-5 rounded-premium">
          <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-semibold text-primary ">Email</p>
            <a href="mailto:costomercareaurexiva@gmail.com" className="break-all text-sm text-secondary underline underline-offset-2 hover:text-primary">costomercareaurexiva@gmail.com</a>
          </div>
        </div>

        <div className="flex items-start gap-4 bg-white border border-border-custom p-5 rounded-premium">
          <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-semibold text-primary ">Phone</p>
            <a href="tel:+918789223990" className="text-sm text-secondary underline underline-offset-2 hover:text-primary">+91 87892 23990</a>
          </div>
        </div>

        <div className="flex items-start gap-4 bg-white border border-border-custom p-5 rounded-premium">
          <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-semibold text-primary ">Support Hours</p>
            <p className="text-sm text-secondary">Monday–Friday, 10am–2pm</p>
          </div>
        </div>

        <div className="flex items-start gap-4 bg-white border border-border-custom p-5 rounded-premium">
          <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-semibold text-primary ">Registered Office</p>
            <address className="not-italic text-sm text-secondary leading-relaxed">
              Chainpur Mobarakpur, Siwan, Bihar 841203, India
            </address>
          </div>
        </div>
      </div>

      <p className="mt-8 text-sm text-secondary leading-relaxed">
        For order-related questions, it helps to include your order ID — you can find it on the{' '}
        <span className="text-primary font-medium">Orders</span> page in your account.
      </p>
    </Container>
  )
}
