import { db } from '@/utils/db'

export const visitsOf = (userId: string) =>
  db.booking.findMany({ where: { userId }, include: { hospital: true }, orderBy: { dateTime: 'asc' }, take: 200 })

export type Visit = Awaited<ReturnType<typeof visitsOf>>[number]

export const isComing = (visit: Pick<Visit, 'status' | 'dateTime'>, now = new Date()) =>
  visit.status === 'upcoming' && visit.dateTime > now

export const savedBy = async (userId: string) =>
  (await db.savedHospital.findMany({ where: { userId }, include: { hospital: true }, orderBy: { createdAt: 'desc' } })).map(
    (row) => row.hospital
  )
