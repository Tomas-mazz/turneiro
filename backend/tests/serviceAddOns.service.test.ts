import { beforeEach, describe, expect, it, vi } from 'vitest'

const prisma = vi.hoisted(() => ({
  business: { findUnique: vi.fn() },
  service: { findFirst: vi.fn(), count: vi.fn() },
  subService: { findFirst: vi.fn(), count: vi.fn() },
  serviceAddOn: { findMany: vi.fn(), count: vi.fn(), create: vi.fn() },
}))
vi.mock('../src/lib/prisma', () => ({ prisma }))

import { capabilitiesForCategory } from '../src/lib/industryCapabilities'
import {
  createServiceAddOnForBusiness,
  listApplicableAddOnsForSelection,
} from '../src/services/serviceAddons.service'

const input = { name: 'Nail art', price: 5000, isActive: true, serviceIds: ['svc'], subServiceIds: [] }

describe('extras', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    prisma.business.findUnique.mockResolvedValue({ category: 'manicure' })
    prisma.service.findFirst.mockResolvedValue({ id: 'svc' })
    prisma.service.count.mockResolvedValue(1)
    prisma.subService.findFirst.mockResolvedValue(null)
  })

  it('manicure has a flat service list with extras', () => {
    expect(capabilitiesForCategory('manicure')).toMatchObject({
      allowSubServices: false,
      allowServiceAddOns: true,
    })
    expect(capabilitiesForCategory('barbershop').allowServiceAddOns).toBe(false)
  })

  it('offers only the first extra created for a service', async () => {
    prisma.serviceAddOn.findMany.mockResolvedValue([])
    await listApplicableAddOnsForSelection('biz', 'svc')
    expect(prisma.serviceAddOn.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 1, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] })
    )
  })

  it('rejects a second extra', async () => {
    prisma.serviceAddOn.count.mockResolvedValue(1)
    await expect(createServiceAddOnForBusiness('biz', input)).rejects.toThrow('Ya tenés un extra')
    expect(prisma.serviceAddOn.create).not.toHaveBeenCalled()
  })

  it('creates the first extra', async () => {
    prisma.serviceAddOn.count.mockResolvedValue(0)
    prisma.serviceAddOn.create.mockResolvedValue({ id: 'a', ...input, serviceScopes: [{ serviceId: 'svc' }], subServiceScopes: [] })
    await expect(createServiceAddOnForBusiness('biz', input)).resolves.toMatchObject({ id: 'a', serviceIds: ['svc'] })
  })
})
