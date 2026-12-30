import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/utils/cn'

const tab = ({ isActive }: { isActive: boolean }) =>
  cn(
    '-mb-px border-b-2 px-0.5 pb-2.5 pt-1 text-[14px] font-medium',
    isActive ? 'border-primary' : 'border-transparent text-secondary hover:text-primary'
  )

export const AccountNav: React.FC = () => {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  return (
    <nav aria-label="Account" className="mb-5 flex items-start gap-6 border-b border-border-custom">
      <NavLink to="/profile" className={tab}>Details</NavLink>
      <NavLink to="/orders" className={tab}>Orders</NavLink>
      <button
        type="button"
        className="ml-auto cursor-pointer pt-1 text-[14px] text-secondary hover:text-error"
        onClick={async () => {
          await signOut()
          navigate('/')
        }}
      >
        Log out
      </button>
    </nav>
  )
}
