import Link from 'next/link'
import { BandMaker } from '@/components/landing/BandMaker'
import { BloodStream } from '@/components/landing/BloodStream'
import { Breathe } from '@/components/landing/Breathe'
import { PulsePad } from '@/components/landing/PulsePad'
import { Tubes } from '@/components/landing/Tubes'
import { XrayPicker } from '@/components/landing/XrayPicker'
import { Footer, Header } from '@/components/Shell'
import { naira } from '@/lib/departments'
import { findHospitals, readSearch } from '@/lib/hospitals'
import { openDays } from '@/lib/slots'
import './landing.css'

const questions = [
  { ask: 'Does Healthify cost anything?', answer: 'No. You pay the hospital for your visit, and nothing to us.' },
  { ask: 'Is my place confirmed once I book?', answer: 'Your visit is saved in Healthify. Call the hospital to confirm it before you travel.' },
  { ask: 'Can I change or cancel a visit?', answer: 'Yes. Open Visits, then move it to another time or cancel it.' },
  { ask: 'How do I know a hospital takes my cover?', answer: 'Each hospital lists the ways to pay it accepts, such as NHIS or an HMO. You can also search by them.' },
  { ask: 'What should I take with me?', answer: 'An ID, your NHIS or HMO card if you have one, any medicine you are taking, and past test results.' },
]

const Trace = () => (
  <svg className="line" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden>
    <path pathLength="1" vectorEffect="non-scaling-stroke" d="M0 50H420q14-16 28 0h20l9 9 13-54 13 70 9-25h28q20-24 40 0H1200" />
  </svg>
)

export default async function LandingPage() {
  const hospitals = await findHospitals(readSearch({})).catch((reason: unknown) => {
    console.error('The front page could not load hospitals', reason)
    return []
  })
  const shown = hospitals.slice(0, 6)
  const low = shown.at(0)
  const high = shown.at(-1)

  return (
    <>
      <Header onCeil />
      <main>
        <section className="open">
          <BloodStream />
          <div className="wrap">
            <h1>
              <span>Know the fee</span>
              <span className="beats">
                <i>before</i> <i>the queue</i>
              </span>
            </h1>
            <div className="grid content-start justify-items-start gap-6">
              <p className="say">See what Lagos hospitals charge for a first visit and what cover they take. Then choose your time.</p>
              <Link href="/explore" className="btn red">
                Find a hospital
              </Link>
            </div>
            <PulsePad />
          </div>
        </section>

        <section id="hurt" className="dark">
          <div className="wrap py-20 sm:py-28">
            <h2 className="mb-10">Where does it hurt?</h2>
            <XrayPicker />
          </div>
        </section>

        {low && high && low.fee < high.fee && (
          <section className="wrap overflow-x-clip pt-20 sm:pt-28">
            <h2 className="mb-4 max-w-4xl">
              A first visit can cost {naira(low.fee)} or {naira(high.fee)}
            </h2>
            <p className="mb-8 max-w-2xl">Fuller tube, higher fee. These are example fees, so ask the hospital before you pay.</p>
            <Tubes hospitals={shown.map(({ id, name, fee, insurances }) => ({ id, name, fee, covers: insurances }))} />
          </section>
        )}

        <div className="pt-14">
          <Trace />
        </div>

        <section className="wrap py-16 sm:py-24">
          <h2 className="mb-9">Pick a time, wear it on your wrist</h2>
          <BandMaker days={openDays()} place={low?.name ?? 'Your hospital'} />
        </section>

        <section className="bg-[#fbe6e9]">
          <div className="wrap py-16 sm:py-24">
            <Breathe />
          </div>
        </section>

        <section id="questions" className="wrap grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_1.6fr]">
          <h2>Before you go</h2>
          <div className="ask">
            {questions.map(({ ask, answer }) => (
              <details key={ask}>
                <summary>{ask}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
