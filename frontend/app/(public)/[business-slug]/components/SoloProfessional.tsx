'use client'

import { useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import type { Business, Employee } from '../types'
import { EmployeeProfileDetails } from './EmployeeProfileDetails'

type SoloProfessionalProps = {
  employee: Employee
  business: Business
}

/** The only professional of the business, already selected: a slim row that unfolds into the profile. */
export function SoloProfessional({ employee, business }: SoloProfessionalProps) {
  const [open, setOpen] = useState(false)
  const bio = employee.bio?.trim()

  return (
    <section
      id="booking-team"
      aria-label="Tu profesional"
      className="overflow-hidden rounded-[var(--booking-radius-card)] border border-[color:var(--booking-card-border)] bg-[color:var(--booking-card-bg)] text-[color:var(--booking-fg)] shadow-[shadow:var(--booking-card-shadow)]"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="solo-professional-profile"
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[color:var(--booking-control-hover)] md:px-5"
      >
        <span className="relative shrink-0">
          <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-[color:var(--booking-avatar-bg)] text-lg font-semibold text-[color:var(--booking-avatar-text)]">
            {employee.photoUrl ? (
              <Image
                src={employee.photoUrl}
                alt=""
                width={48}
                height={48}
                className="h-full w-full object-cover"
                unoptimized
              />
            ) : (
              employee.name.charAt(0).toUpperCase()
            )}
          </span>
          <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[color:var(--booking-accent)] text-[color:var(--booking-accent-fg)]">
            <Check className="h-3 w-3" aria-hidden />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-[color:var(--booking-fg-muted)]">Te atiende</span>
          <span className="block truncate font-semibold">{employee.name}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-[color:var(--booking-fg-muted)]">
          {open ? 'Cerrar' : 'Ver perfil'}
          <ChevronDown
            className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="solo-professional-profile"
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="border-t border-[color:var(--booking-divide)] p-4 md:p-5">
              {bio && <p className="mb-4 text-sm text-[color:var(--booking-fg-muted)]">{bio}</p>}
              <div className="grid gap-5 md:grid-cols-2 md:items-start">
                <EmployeeProfileDetails employee={employee} business={business} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
