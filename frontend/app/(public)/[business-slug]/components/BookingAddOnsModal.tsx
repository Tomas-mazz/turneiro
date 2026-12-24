'use client'

import { useState, useEffect } from 'react'

export type BookingAddOnItem = { id: string; name: string; price: number }

type Props = {
  open: boolean
  title?: string
  items: BookingAddOnItem[]
  pageBackgroundColor: string
  onClose: () => void
  onConfirm: (selected: BookingAddOnItem[]) => void
  /** User explicitly continues without extras */
  onWithoutAddOns: () => void
}

export function BookingAddOnsModal({
  open,
  title = '¿Querés sumar un extra?',
  items,
  pageBackgroundColor,
  onClose,
  onConfirm,
  onWithoutAddOns,
}: Props) {
  const [picked, setPicked] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (open) setPicked(new Set())
  }, [open, items])

  if (!open) return null

  const fg = 'text-[color:var(--booking-fg)]'
  const muted = 'text-[color:var(--booking-fg-muted)]'
  const border = 'border-[color:var(--booking-divide)]'

  const toggle = (id: string) => {
    setPicked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectedRows = items.filter((i) => picked.has(i.id))
  const extraTotal = selectedRows.reduce((a, i) => a + i.price, 0)

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6 sm:px-6 sm:py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-addons-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/60"
        aria-label="Cerrar"
        onClick={onClose}
      />
      <div
        className={`relative z-[81] flex max-h-[min(88vh,640px)] w-full max-w-md flex-col overflow-hidden rounded-2xl border ${border} p-5 shadow-xl sm:max-w-lg sm:p-6`}
        style={{ backgroundColor: pageBackgroundColor }}
      >
        <div className="shrink-0">
          <h2 id="booking-addons-title" className={`text-lg font-semibold ${fg}`}>
            {title}
          </h2>
          <p className={`mt-1 text-sm ${muted}`}>Es opcional. Si querés algo más, lo ves directamente en el local.</p>
        </div>

        <ul className={`mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto border-t ${border} pt-3`}>
          {items.map((item) => {
            const checked = picked.has(item.id)
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                    checked
                      ? 'border-[color:var(--booking-accent)] bg-[color:var(--booking-control-bg)]'
                      : border
                  }`}
                  aria-pressed={checked}
                >
                  <span className={`min-w-0 flex-1 font-medium ${fg}`}>{item.name}</span>
                  <span className={`shrink-0 font-semibold ${fg}`}>$ {item.price.toFixed(0)}</span>
                </button>
              </li>
            )
          })}
        </ul>

        <div className="mt-4 shrink-0 space-y-3">
          {selectedRows.length > 0 && (
            <p className={`text-sm ${muted}`}>
              Extra: <span className="font-semibold text-[color:var(--booking-fg)]">$ {extraTotal.toFixed(0)}</span>
            </p>
          )}

          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <button
            type="button"
            onClick={onWithoutAddOns}
            className={`self-center border-0 bg-transparent py-2 text-left text-sm font-normal ${muted} underline-offset-4 outline-none ring-0 transition-opacity hover:underline hover:opacity-90 focus-visible:underline sm:self-auto`}
          >
            Sin extra
          </button>
          <button
            type="button"
            onClick={() => onConfirm(selectedRows)}
            className={`min-h-[44px] rounded-[var(--booking-radius-control)] bg-[color:var(--booking-cta-bg)] px-5 py-2.5 text-sm font-semibold text-[color:var(--booking-cta-fg)] transition-opacity hover:opacity-90 sm:min-w-[10rem]`}
          >
            Continuar
            {selectedRows.length > 0 ? ` ($ ${extraTotal.toFixed(0)})` : ''}
          </button>
          </div>
        </div>
      </div>
    </div>
  )
}
