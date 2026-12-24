import type { Hospital, Prisma } from '@prisma/client'
import { cache } from 'react'
import { covers, departments } from '@/lib/departments'
import { db } from '@/utils/db'

export type Search = { q: string; department: string; cover: string; most: number | null; sort: 'fee' | 'name' }

const one = (value: string | string[] | undefined) => (typeof value === 'string' ? value.trim().slice(0, 80) : '')

/** Reads the search from the page address. Anything unknown is ignored. */
export const readSearch = (params: Record<string, string | string[] | undefined>): Search => {
  const most = Number(one(params.most))
  return {
    q: one(params.q),
    department: departments.find((item) => item.name === one(params.department))?.name ?? '',
    cover: covers.find((item) => item === one(params.cover)) ?? '',
    most: Number.isInteger(most) && most > 0 && most <= 1_000_000 ? most : null,
    sort: one(params.sort) === 'name' ? 'name' : 'fee',
  }
}

export const findHospitals = ({ q, department, cover, most, sort }: Search): Promise<Hospital[]> => {
  const where: Prisma.HospitalWhereInput = {
    ...(q && { OR: [{ name: { contains: q, mode: 'insensitive' } }, { address: { contains: q, mode: 'insensitive' } }] }),
    ...(department && { specializations: { has: department } }),
    ...(cover && { insurances: { has: cover } }),
    ...(most && { fee: { lte: most } }),
  }
  return db.hospital.findMany({ where, orderBy: sort === 'name' ? { name: 'asc' } : [{ fee: 'asc' }, { name: 'asc' }], take: 60 })
}

export const findHospital = cache(async (id: string) =>
  /^\d{1,9}$/.test(id) ? db.hospital.findUnique({ where: { id: Number(id) } }) : null
)
