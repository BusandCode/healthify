import type { Hospital } from '@prisma/client'
import Image from 'next/image'
import Link from 'next/link'
import { LinkBeat } from '@/components/LinkBeat'
import { SaveButton } from '@/components/forms'
import { departmentTitle, naira } from '@/lib/departments'

export function HospitalRow({ hospital, saved }: { hospital: Hospital; saved: boolean }) {
  return (
    <li className="row">
      <Image src={hospital.image} alt="" width={272} height={192} />
      <div className="min-w-0">
        <h3>
          <Link href={`/explore/${hospital.id}`}>
            {hospital.name}
            <LinkBeat />
          </Link>
        </h3>
        <p className="text-(--soft)">{hospital.address}</p>
        <p className="mt-2 flex flex-wrap gap-1.5">
          {hospital.specializations.map((name) => (
            <span key={name} className="tag">
              {departmentTitle(name)}
            </span>
          ))}
        </p>
      </div>
      <div className="fee sm:grid sm:justify-items-end sm:gap-2">
        <p>
          <strong>{naira(hospital.fee)}</strong> first visit
        </p>
        <SaveButton hospitalId={hospital.id} name={hospital.name} saved={saved} />
      </div>
    </li>
  )
}
