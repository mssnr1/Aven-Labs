import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { appById } from '../apps'
import { routineImages } from '../routines'
import { CheckIcon, CloseIcon, PauseIcon, PlayIcon, SkipIcon } from './icons'
import { RoutineBar } from './RoutineStrip'
import {
  exerciseDuration,
  formatClock,
  formatShort,
  frameOpacities,
  itemProgress,
  momentAt,
  routineBlocks,
  routineMinutes,
  routinePlan,
  skipFrom,
  type AppId,
  type Exercise,
  type Pose,
  type Routine,
} from './timeline'

const BASE = import.meta.env.BASE_URL
const light = (app: AppId) => ({ '--l1': appById(app).light, '--l2': appById(app).light2 }) as CSSProperties

type Phase = 'intro' | 'run' | 'done'

/** Keeps the screen on while `on` (where the browser allows it), and again after the page comes back. */
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on) return
    type Sentinel = { release(): Promise<void> }
    const nav = navigator as unknown as { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } }
    let lock: Sentinel | null = null
    let alive = true
    const get = () => {
      if (document.visibilityState !== 'visible' || !nav.wakeLock) return
      nav.wakeLock
        .request('screen')
        .then((l) => {
          if (alive) lock = l
          else l.release().catch(() => {})
        })
        .catch(() => {})
    }
    get()
    document.addEventListener('visibilitychange', get)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', get)
      lock?.release().catch(() => {})
    }
  }, [on])
}

/**
 * A routine from start to end, inside the portal: its overview, then every exercise in one flow with a short
 * "next" card between them, then a quiet end. The figure on the stage shows what works: the lungs light with
 * the breath, the face muscles and the stretched side light in their app's colour.
 */
export function RoutinePlayer({ routine, onClose, onDone }: { routine: Routine; onClose: () => void; onDone: () => void }) {
  const plan = useMemo(() => routinePlan(routine), [routine])
  const [phase, setPhase] = useState<Phase>('intro')
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const dialog = useRef<HTMLDivElement>(null)
  const moment = momentAt(plan, elapsed)
  useWakeLock(phase === 'run')

  // Load every picture up front, so the flow never waits.
  useEffect(() => {
    for (const src of routineImages(routine)) new Image().src = BASE + src
    dialog.current?.focus()
  }, [routine])

  // One clock for the whole routine. A frame never counts more than a quarter second, so time stands
  // still while the page is in the background.
  useEffect(() => {
    if (phase !== 'run') return
    let last = performance.now()
    let raf = requestAnimationFrame(function tick(now) {
      const dt = Math.min(now - last, 250)
      last = now
      if (!pausedRef.current) setElapsed((e) => e + dt)
      raf = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(raf)
  }, [phase])

  useEffect(() => {
    if (phase === 'run' && moment.kind === 'done') {
      setPhase('done')
      onDone()
    }
  }, [phase, moment.kind, onDone])

  // A short tap on phones that can, whenever a new step or card begins.
  const stepKey = moment.kind === 'exercise' ? `${moment.slot}-${moment.pose.stepIndex}` : moment.kind === 'next' ? `${moment.slot}` : 'done'
  const lastKey = useRef(stepKey)
  useEffect(() => {
    if (lastKey.current !== stepKey && phase === 'run') navigator.vibrate?.(25)
    lastKey.current = stepKey
  }, [stepKey, phase])

  const start = () => {
    setElapsed(0)
    setPaused(false)
    setPhase('run')
  }
  const skip = () => setElapsed((e) => skipFrom(plan, e))

  // Escape closes; while running, space pauses and the right arrow skips.
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {})
  onKey.current = (e) => {
    if (e.key === 'Escape') onClose()
    else if (phase === 'run' && e.key === ' ') {
      e.preventDefault()
      setPaused((p) => !p)
    } else if (phase === 'run' && e.key === 'ArrowRight') skip()
  }
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey.current(e)
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])

  return (
    <div className="player" role="dialog" aria-modal="true" aria-label={routine.name} tabIndex={-1} ref={dialog}>
      {phase === 'intro' && <Intro routine={routine} onStart={start} onClose={onClose} />}
      {phase === 'run' && moment.kind !== 'done' && (
        <div className={`pl-run${paused ? ' is-paused' : ''}`}>
          {moment.kind === 'next' ? (
            <Stage key={moment.item} ex={routine.items[moment.item]} level={0} dim />
          ) : (
            <Stage key={moment.item} ex={routine.items[moment.item]} level={moment.pose.level} frame={moment.pose.frame} />
          )}
          <header className="pl-top">
            <Progress routine={routine} done={itemProgress(plan, elapsed)} />
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Routine beenden">
              <CloseIcon />
            </button>
          </header>
          <div className="pl-bottom">
            {moment.kind === 'next' ? (
              <NextCard
                key={moment.item}
                ex={routine.items[moment.item]}
                index={moment.item}
                count={routine.items.length}
                progress={moment.progress}
                leftMs={moment.leftMs}
              />
            ) : (
              <Coach ex={routine.items[moment.item]} pose={moment.pose} />
            )}
            <div className="controls">
              <button type="button" className="pill" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
                {paused ? <PlayIcon size={20} /> : <PauseIcon size={20} />}
                {paused ? 'Weiter' : 'Pause'}
              </button>
              <button type="button" className="pill" onClick={skip}>
                {moment.kind === 'next' ? 'Jetzt starten' : 'Überspringen'}
                <SkipIcon size={20} />
              </button>
            </div>
          </div>
          {paused && <p className="paused-note" aria-live="polite">Pausiert</p>}
        </div>
      )}
      {phase === 'done' && <Done routine={routine} onClose={onClose} onAgain={start} />}
    </div>
  )
}

/** Where a picture is cut for a small round preview: the lungs, the face, neck and shoulders. */
function thumb(ex: Exercise): { src: string; style: CSSProperties } {
  if (ex.look === 'breath') return { src: ex.frames[0], style: { transformOrigin: '50% 40%', transform: 'scale(1.9)' } }
  if (ex.look === 'lit') return { src: ex.frames[1] ?? ex.frames[0], style: { transformOrigin: '50% 34%', transform: 'scale(1.6)' } }
  return { src: ex.frames[ex.frames.length - 1], style: { transformOrigin: '50% 45%', transform: 'scale(1.2)' } }
}

const BLOCK_NAMES: Record<AppId, string> = { fluo: 'Atemübung', fayo: 'Gesichtsyoga', tono: 'Dehnen' }

function Intro({ routine, onStart, onClose }: { routine: Routine; onStart: () => void; onClose: () => void }) {
  return (
    <div className="pl-intro">
      <div className="pl-intro-inner">
        <div className="pl-bar">
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Schließen">
            <CloseIcon />
          </button>
        </div>
        <p className="eyebrow">
          {routine.when} · etwa {routineMinutes(routine)} Minuten
        </p>
        <h1 className="display">{routine.name}</h1>
        <p className="lead">{routine.lead}</p>
        <button type="button" className="btn-solid" onClick={onStart}>
          <PlayIcon /> Starten
        </button>
        <h2 className="eyebrow intro-head">So läuft sie ab</h2>
        <RoutineBar routine={routine} className="rbar-lg" />
        <ol className="blocks">
          {routineBlocks(routine).map((b, i) => {
            const app = appById(b.app)
            const t = thumb(b.items[0])
            return (
              <li key={i} style={light(b.app)}>
                <span className="thumb">
                  <img src={BASE + t.src} alt="" style={t.style} />
                </span>
                <span className="block-text">
                  <span className="block-kicker">
                    {app.topic} · {app.name}
                    <span>{formatShort(b.durationMs)}</span>
                  </span>
                  <span className="block-title">{b.items.length === 1 ? b.items[0].title : BLOCK_NAMES[b.app]}</span>
                  {b.items.length > 1 && <span className="block-sub">{b.items.map((e) => e.title).join(', ')}</span>}
                </span>
              </li>
            )
          })}
        </ol>
        <p className="fine intro-fine">Alles läuft hier nacheinander, der Bildschirm bleibt an. Bei Schmerzen oder Schwindel abbrechen. Keine medizinische Beratung.</p>
      </div>
    </div>
  )
}

/** The figure for one exercise. Its pictures lie on top of each other; the level decides how much of each shows. */
function Stage({ ex, level, frame, dim = false }: { ex: Exercise; level: number; frame?: string; dim?: boolean }) {
  const ops = frameOpacities(ex, level, frame)
  return (
    <div className={`stage${dim ? ' is-dim' : ''}`} style={light(ex.app)} aria-hidden>
      <div className="frame-box">
        {ex.look === 'breath' ? (
          <>
            <img className="frame" src={BASE + ex.frames[0]} alt="" />
            <img className="frame lungs" src={BASE + ex.frames[0]} alt="" style={{ opacity: 0.08 + 0.92 * level, transform: `scale(${1 + 0.04 * level})` }} />
          </>
        ) : (
          ex.frames.map((f, i) => <img key={f} className="frame" src={BASE + f} alt="" style={{ opacity: ops[i] }} />)
        )}
      </div>
      <div className="aura" style={{ opacity: dim ? 0.5 : 0.25 + 0.45 * level }} />
      {dim && (
        <>
          <div className="wash" />
          <div className="sweep" />
        </>
      )}
    </div>
  )
}

/** One bar per exercise, as long as it takes; each fills in its app's light. */
function Progress({ routine, done }: { routine: Routine; done: number[] }) {
  const current = done.findIndex((d) => d < 1)
  return (
    <div className="segs" role="progressbar" aria-label="Fortschritt" aria-valuemin={0} aria-valuemax={routine.items.length} aria-valuenow={current < 0 ? routine.items.length : current}>
      {routine.items.map((ex, i) => (
        <span key={i} style={{ flexGrow: exerciseDuration(ex), ...light(ex.app) }}>
          <i style={{ transform: `scaleX(${done[i]})` }} />
        </span>
      ))}
    </div>
  )
}

function NextCard({ ex, index, count, progress, leftMs }: { ex: Exercise; index: number; count: number; progress: number; leftMs: number }) {
  const app = appById(ex.app)
  const C = 2 * Math.PI * 22
  return (
    <div className="next" style={light(ex.app)}>
      <p className="eyebrow">{index === 0 ? 'Gleich geht es los' : 'Als Nächstes'}</p>
      <p className="kicker-l">
        {app.topic} · {app.name}
      </p>
      <h2 className="next-title">{ex.title}</h2>
      <p className="next-line">{ex.line}</p>
      <div className="next-row">
        <span className="next-count" aria-label={`Start in ${Math.ceil(leftMs / 1000)} Sekunden`}>
          <svg viewBox="0 0 48 48" className="count-ring" aria-hidden>
            <circle className="track" cx="24" cy="24" r="22" />
            <circle className="halo" cx="24" cy="24" r="22" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
            <circle className="fill" cx="24" cy="24" r="22" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
          </svg>
          {Math.max(1, Math.ceil(leftMs / 1000))}
        </span>
        <span className="next-meta">
          Übung {index + 1} von {count}
          <br />
          {formatShort(exerciseDuration(ex))}
        </span>
      </div>
    </div>
  )
}

function Coach({ ex, pose }: { ex: Exercise; pose: Pose }) {
  const app = appById(ex.app)
  const breath = ex.look === 'breath'
  const count = pose.repetition >= 0 && ex.repetitions > 1 ? `${ex.unit} ${pose.repetition + 1} von ${ex.repetitions}` : ''
  return (
    <div className="coach" style={light(ex.app)}>
      <p className="kicker-l">
        {ex.title} · {app.name}
      </p>
      <h2 key={breath ? pose.step.label + pose.repetition : pose.stepIndex} className={breath ? 'phase-word' : 'step-word'} aria-live="polite">
        {pose.step.label}
      </h2>
      <p key={pose.step.cue} className="cue">
        {pose.step.cue}
      </p>
      <p className="coach-meta">
        <span>{count}</span>
        <b>{breath ? `noch ${formatClock(pose.leftMs)}` : `${Math.max(1, Math.ceil(pose.stepLeftMs / 1000))} s`}</b>
      </p>
    </div>
  )
}

function Done({ routine, onClose, onAgain }: { routine: Routine; onClose: () => void; onAgain: () => void }) {
  // The routine's lights in the order they first appear.
  const lights = [...new Set(routine.items.map((ex) => appById(ex.app).light))]
  return (
    <div className="pl-done">
      <div className="aurora" aria-hidden>
        {lights.map((c, i) => (
          <i key={c} style={{ '--c': c, '--i': i, '--n': lights.length } as CSSProperties} />
        ))}
      </div>
      <div className="done-body">
        <p className="eyebrow done-eyebrow">
          <CheckIcon size={16} /> Geschafft · {routineMinutes(routine)} Minuten
        </p>
        <h1 className="display">{routine.doneTitle}</h1>
        <p className="lead">{routine.doneLead}</p>
        <RoutineBar routine={routine} className="rbar-lg" />
        <button type="button" className="btn-solid" onClick={onClose}>
          Fertig
        </button>
        <button type="button" className="btn-link" onClick={onAgain}>
          Noch einmal
        </button>
      </div>
    </div>
  )
}
