import type { CSSProperties } from 'react'
import { appById } from '../apps'
import { CheckIcon, PlayIcon, PlusIcon } from './icons'
import { exerciseDuration, routineMinutes, type Routine } from './timeline'

/** The routine's make-up: one bar per exercise, as long as it takes, in the light of its app. */
export function RoutineBar({ routine, className = '' }: { routine: Routine; className?: string }) {
  return (
    <span className={`rbar ${className}`} aria-hidden>
      {routine.items.map((ex, i) => (
        <i key={i} style={{ flexGrow: exerciseDuration(ex), '--l1': appById(ex.app).light } as CSSProperties} />
      ))}
    </span>
  )
}

/** "Atmen · Gesicht · Dehnen · Atmen": the apps in the order the routine visits them. */
export function routineTopics(routine: Routine): string {
  const topics: string[] = []
  for (const ex of routine.items) {
    const t = appById(ex.app).topic
    if (topics[topics.length - 1] !== t) topics.push(t)
  }
  return topics.join(' · ')
}

function RoutineCard({ routine, done, onOpen }: { routine: Routine; done: boolean; onOpen: () => void }) {
  return (
    <button type="button" className="routine" onClick={onOpen} aria-label={`${routine.name} öffnen, etwa ${routineMinutes(routine)} Minuten`}>
      <span className="routine-main">
        <span className="routine-kicker">
          {done ? (
            <>
              <CheckIcon size={15} /> Heute geschafft
            </>
          ) : (
            `${routine.when} · ${routineMinutes(routine)} Min`
          )}
        </span>
        <span className="routine-name">{routine.name}</span>
        <RoutineBar routine={routine} />
        <span className="routine-meta">{routineTopics(routine)}</span>
      </span>
      <span className="open">
        <PlayIcon />
      </span>
    </button>
  )
}

/** "Meine Routinen": slim cards above the apps. A routine runs its exercises in one flow, without leaving the portal. */
export function RoutineStrip({ routines, isDone, onOpen }: { routines: Routine[]; isDone: (id: string) => boolean; onOpen: (id: string) => void }) {
  return (
    <section className="routines" aria-labelledby="routines-head">
      <h2 id="routines-head" className="eyebrow section-head">Meine Routinen</h2>
      <div className="routine-row">
        {routines.map((r) => (
          <RoutineCard key={r.id} routine={r} done={isDone(r.id)} onOpen={() => onOpen(r.id)} />
        ))}
        <div className="routine routine-new" aria-label="Eigene Routine zusammenstellen, kommt bald">
          <span className="plus">
            <PlusIcon />
          </span>
          <span className="routine-main">
            <span className="routine-name">Eigene Routine</span>
            <span className="routine-meta">Übungen aus allen Apps zusammenstellen. Bald.</span>
          </span>
        </div>
      </div>
    </section>
  )
}
