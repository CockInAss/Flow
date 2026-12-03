import { Card, PageTitle } from '../components/ui'

/** Eerlijke plaatshouder voor onderdelen die nog niet gebouwd zijn. */
export default function Soon({ title, step }: { title: string; step: string }) {
  return (
    <>
      <PageTitle>{title}</PageTitle>
      <Card>
        <p className="m-0 py-6 text-[15px] text-muted">
          {title} is nog niet gebouwd. Dit onderdeel volgt in {step} van de bouw.
        </p>
      </Card>
    </>
  )
}
