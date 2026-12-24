import type { PrismaClient } from '@prisma/client'

export const MANICURE_DEMO_SLUG = 'manicura-demo'

const SERVICES = [
  { name: 'Semipermanente', price: 18000, duration: 60, shortDescription: 'Esmaltado que dura hasta 3 semanas.' },
  { name: 'Kapping gel', price: 23000, duration: 75, shortDescription: 'Capa de gel que refuerza tu uña natural.' },
  { name: 'Uñas esculpidas', price: 32000, duration: 120, shortDescription: 'Extensión y forma a tu gusto.' },
  { name: 'Pedicura', price: 22000, duration: 60, shortDescription: 'Cuidado completo y esmaltado.' },
  { name: 'Retiro', price: 8000, duration: 30, shortDescription: 'Retiro del producto y limado.' },
]

const TEAM = [
  { name: 'Sofía', bio: 'Esculpidas', isOwner: true },
  { name: 'Valentina', bio: 'Semipermanente' },
  { name: 'Camila', bio: 'Pedicura' },
]

/** Demo nail studio. Only creates it: an existing one keeps whatever was edited from the dashboard. */
export async function seedManicureDemo(prisma: PrismaClient): Promise<void> {
  const existing = await prisma.business.findUnique({ where: { slug: MANICURE_DEMO_SLUG } })
  if (existing) return

  const business = await prisma.business.create({
    data: {
      name: 'Manicura Demo',
      slug: MANICURE_DEMO_SLUG,
      description: 'Manos y pies prolijos, con turno y sin esperas.',
      category: 'manicure',
      theme: 'LIGHT',
      primaryColor: '#171717',
      phone: '+54 11 1234-5678',
      email: 'contacto@manicura-demo.com',
      address: 'Av. Demo 456, CABA',
      settings: {
        create: { paymentRequired: false, freeCancellationWindow: 24, slotIntervalMinutes: 15 },
      },
      services: { create: SERVICES },
      employees: { create: TEAM },
      workingHours: {
        create: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
          dayOfWeek,
          startTime: '10:00',
          endTime: '19:00',
          isClosed: dayOfWeek === 0,
        })),
      },
    },
    include: { services: { select: { id: true, name: true } } },
  })

  await prisma.serviceAddOn.create({
    data: {
      businessId: business.id,
      name: 'Nail art',
      price: 5000,
      serviceScopes: {
        create: business.services.filter((s) => s.name !== 'Retiro').map((s) => ({ serviceId: s.id })),
      },
    },
  })
  console.log('Negocio de demo creado:', business.name)
}
