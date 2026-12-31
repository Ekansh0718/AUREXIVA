import React from 'react'
import { Link } from 'react-router-dom'
import { Truck, ShieldCheck, RotateCcw, Headset } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { wardrobeImage } from '@/utils/wardrobe'
import { usePageMeta } from '@/hooks/usePageMeta'

const values = [
  { icon: ShieldCheck, title: 'Quality Assured', description: 'Every product is chosen for craftsmanship that lasts.' },
  { icon: Truck, title: 'Fast Dispatch', description: 'Orders leave our hands within 1–2 business days.' },
  { icon: RotateCcw, title: 'Easy Returns', description: 'A straightforward 5-day return window on eligible items.' },
  { icon: Headset, title: 'Real support', description: 'Phone and email, Monday to Friday, 10am to 2pm.' },
]

export const AboutUs: React.FC = () => {
  usePageMeta(
    'About Us',
    'Aurexiva curates handcrafted luxury footwear, organic clothing, and premium electronics for the modern lifestyle.'
  )

  return (
    <Container className="max-w-[1100px] py-8 text-left sm:py-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="col-span-2 flex flex-col justify-between gap-8 rounded-premium bg-primary p-5 text-white sm:p-6 lg:row-span-2">
          <h1 className="text-h1 font-semibold">Everyday essentials that feel considered, not disposable.</h1>
          <p className="text-[14px] leading-relaxed text-white/75">
            Aurexiva curates a focused collection of clothing, footwear, bags and electronics, choosing each piece for
            craftsmanship and quality rather than chasing every passing trend.
          </p>
        </div>
        {['striped-men-s-polo-t-shirt', 'inovera-faux-leather-handbag-combo'].map((slug) => (
          <Link key={slug} to={`/product/${slug}`} className="relative min-h-52 overflow-hidden rounded-premium bg-tile lg:row-span-2 lg:min-h-72">
            <img src={wardrobeImage(slug, 'front')} alt="View this product" className="absolute inset-0 h-full w-full object-contain p-4" />
          </Link>
        ))}
        {values.map(({ icon: Icon, title, description }) => (
          <div key={title} className="rounded-premium border border-border-custom bg-card p-4">
            <Icon className="h-5 w-5" strokeWidth={1.6} />
            <p className="mt-5 text-[14px] font-semibold">{title}</p>
            <p className="mt-0.5 text-[13px] leading-snug text-secondary">{description}</p>
          </div>
        ))}
        <p className="col-span-2 rounded-premium border border-border-custom bg-card p-5 text-[14px] leading-relaxed text-secondary">
          Every order is handled with the same care we'd want for ourselves, from secure checkout to careful packaging to
          support that actually helps when something goes wrong. We're a small, growing team, and we take that seriously.
        </p>
        <div className="col-span-2 rounded-premium border border-border-custom bg-card p-5">
          <p className="text-[14px] font-semibold">Registered office</p>
          <address className="mt-1 text-[14px] not-italic leading-relaxed text-secondary">
            Aurexiva Product Private Limited
            <br />
            Chainpur Mobarakpur, Siwan, Bihar 841203, India
            <br />
            GSTIN 10ABFCA8055J1ZS
          </address>
        </div>
      </div>
    </Container>
  )
}
