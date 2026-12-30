import React, { useState } from 'react'
import { User, MapPin, CreditCard } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { AccountNav } from '@/components/account/AccountNav'
import { SectionTitle } from '@/components/common/SectionTitle'
import { Input } from '@/components/ui/Input'
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

interface AddressFields {
  line1: string
  line2: string
  city: string
  state: string
  postal_code: string
  country: string
}

const EMPTY_ADDRESS: AddressFields = { line1: '', line2: '', city: '', state: '', postal_code: '', country: '' }

const formatAddress = (address: Record<string, unknown> | null): string | null => {
  if (!address) return null
  const { line1, line2, city, state, postal_code, country } = address as Record<string, string | undefined>
  return [line1, line2, city, state, postal_code, country].filter(Boolean).join(', ') || null
}

export const Profile: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth()
  const [isEditingAddress, setIsEditingAddress] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [addressForm, setAddressForm] = useState<AddressFields>(EMPTY_ADDRESS)

  const openAddressEditor = () => {
    const existing = (profile?.default_address as Partial<AddressFields> | null) ?? {}
    setAddressForm({ ...EMPTY_ADDRESS, ...existing })
    setIsEditingAddress(true)
  }

  const handleSaveAddress = async () => {
    if (!user) return
    setIsSaving(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ default_address: addressForm as unknown as Record<string, unknown> })
        .eq('id', user.id)
      if (error) throw error
      await refreshProfile()
      setIsEditingAddress(false)
    } finally {
      setIsSaving(false)
    }
  }

  const fullName = profile?.full_name || (user?.user_metadata?.full_name as string | undefined) || 'Member'
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '—'
  const address = formatAddress(profile?.default_address ?? null)

  return (
    <Container className="py-8 sm:py-10 text-left">
      <SectionTitle title="Your account" subtitle="Personal details and your default delivery address." />

      <AccountNav />

        {/* Main Content Area */}
        <div className="grid gap-3 lg:grid-cols-2">
          {/* Card 1: Account Info */}
          <section className="bg-white border border-border-custom p-5 rounded-premium sm:p-6 lg:col-span-2">
            <h3 className="text-[13px] font-semibold text-primary mb-4 select-none flex items-center gap-2">
              <User className="h-4.5 w-4.5 text-secondary" />
              Personal details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-secondary font-medium">
              <div className="flex flex-col gap-1">
                <span>Full Name</span>
                <span className="text-[15px] font-medium text-primary break-words">{fullName}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span>Email Address</span>
                <span className="text-[15px] font-medium text-primary break-words">{user?.email}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span>Membership status</span>
                <span className="text-[15px] font-medium text-primary break-words">Aurexiva Products Member</span>
              </div>
              <div className="flex flex-col gap-1">
                <span>Joined</span>
                <span className="text-[15px] font-medium text-primary break-words">{memberSince}</span>
              </div>
            </div>
          </section>

          {/* Card 2: Shipping Info */}
          <section className="bg-white border border-border-custom p-5 rounded-premium sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[13px] font-semibold text-primary select-none flex items-center gap-2">
                <MapPin className="h-4.5 w-4.5 text-secondary" />
                Default Shipping Address
              </h3>
              <button
                onClick={openAddressEditor}
                className="text-xs font-semibold text-accent underline hover:text-accent/80 transition-colors cursor-pointer"
              >
                Edit
              </button>
            </div>
            <div className="text-xs font-semibold text-primary">
              {address ? (
                <>
                  <p className="leading-relaxed">{fullName}</p>
                  <p className="mt-1.5 font-medium text-secondary max-w-sm leading-relaxed">{address}</p>
                </>
              ) : (
                <p className="font-medium text-secondary">No default address saved yet.</p>
              )}
            </div>
          </section>

          {/* Card 3: Payment methods mockup */}
          <section className="bg-white border border-border-custom p-5 rounded-premium sm:p-6">
            <h3 className="text-[13px] font-semibold text-primary mb-4 select-none flex items-center gap-2">
              <CreditCard className="h-4.5 w-4.5 text-secondary" />
              Saved Payment Methods
            </h3>
            <p className="text-xs font-medium text-secondary">
              No saved payment methods yet. Payment details are collected securely at checkout.
            </p>
          </section>
        </div>

      <Dialog open={isEditingAddress} onOpenChange={setIsEditingAddress}>
        <DialogContent className="rounded-premium">
          <DialogHeader>
            <DialogTitle>Edit Default Shipping Address</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 mt-2">
            <Input
              label="Address Line 1"
              value={addressForm.line1}
              onChange={(e) => setAddressForm((f) => ({ ...f, line1: e.target.value }))}
            />
            <Input
              label="Address Line 2 (optional)"
              value={addressForm.line2}
              onChange={(e) => setAddressForm((f) => ({ ...f, line2: e.target.value }))}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="City"
                value={addressForm.city}
                onChange={(e) => setAddressForm((f) => ({ ...f, city: e.target.value }))}
              />
              <Input
                label="State"
                value={addressForm.state}
                onChange={(e) => setAddressForm((f) => ({ ...f, state: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Postal Code"
                value={addressForm.postal_code}
                onChange={(e) => setAddressForm((f) => ({ ...f, postal_code: e.target.value }))}
              />
              <Input
                label="Country"
                value={addressForm.country}
                onChange={(e) => setAddressForm((f) => ({ ...f, country: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 mt-2">
              <SecondaryButton className="flex-1" onClick={() => setIsEditingAddress(false)}>
                Cancel
              </SecondaryButton>
              <PrimaryButton className="flex-1" isLoading={isSaving} onClick={handleSaveAddress}>
                Save Address
              </PrimaryButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Container>
  )
}
