'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Clock, Scissors, Sparkles } from 'lucide-react'
import { bookingSkinForCategory } from '@/lib/booking'
import type { Business, Employee } from '../types'
import { servicesForEmployee, workingHoursForEmployee } from '../utils'
import { DAY_NAMES, DAY_ORDER, hoursLabel, todayDayOfWeek } from './BusinessInfoBar'

type EmployeeProfileDetailsProps = {
  employee: Employee
  business: Business
}

/** What a professional does and when: the body of the profile, in the flip card and in the solo row. */
export function EmployeeProfileDetails({ employee, business }: EmployeeProfileDetailsProps) {
  const [hoursOpen, setHoursOpen] = useState(false)
  const today = todayDayOfWeek()
  const hours = workingHoursForEmployee(business, employee)
  const byDay = new Map(hours.map((wh) => [wh.dayOfWeek, wh]))
  const serviceNames = servicesForEmployee(business.services, employee).map((s) => s.name)
  const ServicesIcon = bookingSkinForCategory(business.category) === 'CLASSIC' ? Scissors : Sparkles

  return (
    <>
      <section>
        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <ServicesIcon className="h-4 w-4 text-[color:var(--booking-cta-bg)]" aria-hidden />
          Servicios que realiza
        </h4>
        {serviceNames.length === 0 ? (
          <p className="text-sm text-[color:var(--booking-fg-muted)]">Sin servicios asignados.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {serviceNames.map((name) => (
              <li
                key={name}
                className="rounded-full border border-[color:var(--booking-border-soft)] bg-[color:var(--booking-control-bg)] px-3 py-1 text-sm"
              >
                {name}
              </li>
            ))}
          </ul>
        )}
      </section>

      {hours.length > 0 && (
        <section>
          <button
            type="button"
            onClick={() => setHoursOpen((open) => !open)}
            aria-expanded={hoursOpen}
            aria-controls="employee-profile-hours"
            className="flex w-full items-center gap-2 rounded-xl border border-[color:var(--booking-border-soft)] bg-[color:var(--booking-control-bg)] px-3 py-2.5 text-left text-sm transition-colors hover:bg-[color:var(--booking-control-hover)]"
          >
            <Clock className="h-4 w-4 shrink-0 text-[color:var(--booking-cta-bg)]" aria-hidden />
            <span className="font-semibold">Horario</span>
            <span className="min-w-0 flex-1 truncate text-[color:var(--booking-fg-muted)]">
              · Hoy {hoursLabel(byDay.get(today))}
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-[color:var(--booking-fg-muted)] transition-transform ${
                hoursOpen ? 'rotate-180' : ''
              }`}
              aria-hidden
            />
          </button>
          <AnimatePresence initial={false}>
            {hoursOpen && (
              <motion.ul
                id="employee-profile-hours"
                className="overflow-hidden text-sm"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {DAY_ORDER.map((d, i) => (
                  <li
                    key={d}
                    className={`flex justify-between gap-4 rounded-lg px-3 py-1.5 ${i === 0 ? 'mt-2' : 'mt-1'} ${
                      d === today
                        ? 'bg-[color:var(--booking-control-bg)] font-medium text-[color:var(--booking-fg)]'
                        : 'text-[color:var(--booking-fg-muted)]'
                    }`}
                  >
                    <span>
                      {DAY_NAMES[d]}
                      {d === today ? ' · hoy' : ''}
                    </span>
                    <span className="text-right">{hoursLabel(byDay.get(d))}</span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </section>
      )}
    </>
  )
}
