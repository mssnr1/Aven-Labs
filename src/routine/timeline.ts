/**
 * Routines: exercises from the apps played one after another in the portal, with a short "next" card between
 * them. Everything here is pure: a moment of a routine is worked out from the elapsed time alone, so the
 * player never depends on how often it asks.
 */

/** Which app an exercise comes from: its signature light and name. */
export type AppId = 'fluo' | 'fayo' | 'tono'

/** One timed step of an exercise. */
export type Step = {
  /** Short name of the step, e.g. "Halten" or "einatmen". */
  label: string
  /** The instruction shown during the step. */
  cue: string
  durationMs: number
  /** How strongly the lit part works at the end of the step, 0..1; it eases there from the step before. */
  level: number
  /** A gentle pulse while the step holds, so a long hold still reads as work. */
  pulse?: boolean
  /** For `look: 'lit'`: the picture whose light this step shows (one of `frames`). */
  frame?: string
}

export type Exercise = {
  id: string
  app: AppId
  title: string
  /** One sentence on what to do, for the "next" card and the routine's overview. */
  line: string
  /**
   * How the stage shows it:
   * - `breath`: one picture whose lungs light up with the breath (`frames[0]`).
   * - `ramp`: pictures from rest to full work, crossfaded by the level.
   * - `lit`: a resting picture (`frames[0]`) and, per step, the picture of what is stretched (`Step.frame`).
   */
  look: 'breath' | 'ramp' | 'lit'
  /** Pictures relative to the site root. */
  frames: string[]
  /** What one repetition is called in the count, e.g. "Atemzug". */
  unit: string
  /** Steps done once before the repeated ones (getting into position). */
  intro?: Step[]
  /** One repetition. */
  steps: Step[]
  repetitions: number
  /** Steps done once at the end. */
  outro?: Step[]
}

export type Routine = {
  id: string
  /** Name of the routine, e.g. "Morgenroutine". */
  name: string
  /** When it fits, e.g. "Morgens". */
  when: string
  /** One or two calm sentences on what it does. */
  lead: string
  /** Headline and sentence when it is done. */
  doneTitle: string
  doneLead: string
  items: Exercise[]
}

/** How long the "next" card stands before each exercise. */
export const NEXT_MS = 5000

/** Smootherstep, the family's curve for breath and movement. */
export const ease = (t: number) => {
  const x = Math.min(Math.max(t, 0), 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

type Placed = { step: Step; start: number; repetition: number }

function placed(ex: Exercise): { list: Placed[]; total: number } {
  const list: Placed[] = []
  let t = 0
  const add = (step: Step, repetition: number) => {
    list.push({ step, start: t, repetition })
    t += Math.max(0, step.durationMs)
  }
  ex.intro?.forEach((s) => add(s, -1))
  for (let r = 0; r < ex.repetitions; r++) ex.steps.forEach((s) => add(s, r))
  ex.outro?.forEach((s) => add(s, -1))
  return { list, total: t }
}

/** Length of an exercise in milliseconds. */
export function exerciseDuration(ex: Exercise): number {
  return placed(ex).total
}

export type Pose = {
  step: Step
  /** Index of the step in the whole exercise; changes whenever a new step starts. */
  stepIndex: number
  /** Repetition (0-based) of the current step, or -1 in the intro and outro. */
  repetition: number
  /** 0..1 how strongly the lit part works right now. */
  level: number
  /** The picture whose light shows now (`look: 'lit'`). */
  frame?: string
  stepProgress: number
  stepLeftMs: number
  progress: number
  leftMs: number
  done: boolean
}

/** Where an exercise stands `elapsedMs` after its start. */
export function poseAt(ex: Exercise, elapsedMs: number): Pose {
  const { list, total } = placed(ex)
  if (!list.length) throw new Error(`Exercise ${ex.id} has no steps`)
  const t = Math.min(Math.max(elapsedMs, 0), total)
  let i = list.findIndex((p, k) => t < p.start + p.step.durationMs || k === list.length - 1)
  if (i < 0) i = list.length - 1
  const cur = list[i]
  const prev = i > 0 ? list[i - 1].step : undefined
  const from = prev?.level ?? 0
  const to = cur.step.level
  const local = cur.step.durationMs > 0 ? Math.min((t - cur.start) / cur.step.durationMs, 1) : 1
  let level = from + (to - from) * ease(local)
  if (cur.step.pulse && to > 0) level *= 1 - 0.06 * (1 - Math.cos(((t - cur.start) / 900) * Math.PI * 2))
  // A light fading out keeps its own picture; a light coming up shows the step's.
  const frame = to >= from ? (cur.step.frame ?? prev?.frame) : (prev?.frame ?? cur.step.frame)
  return {
    step: cur.step,
    stepIndex: i,
    repetition: cur.repetition,
    level: Math.min(Math.max(level, 0), 1),
    frame,
    stepProgress: local,
    stepLeftMs: Math.max(0, cur.start + cur.step.durationMs - t),
    progress: total ? t / total : 1,
    leftMs: total - t,
    done: elapsedMs >= total,
  }
}

/**
 * How visible each of an exercise's pictures is at `level` (same order as `frames`). The first one is the
 * base and always shown; the others lie on top of it.
 */
export function frameOpacities(ex: Exercise, level: number, frame?: string): number[] {
  const n = ex.frames.length
  if (ex.look === 'ramp' && n > 1) {
    const x = Math.min(Math.max(level, 0), 1) * (n - 1)
    return ex.frames.map((_, i) => (i === 0 ? 1 : Math.min(Math.max(x - (i - 1), 0), 1)))
  }
  if (ex.look === 'lit') return ex.frames.map((f, i) => (i === 0 ? 1 : f === frame ? level : 0))
  return ex.frames.map((_, i) => (i === 0 ? 1 : 0))
}

/** A routine as one timeline: before each exercise its "next" card. */
export type Slot = { kind: 'next' | 'exercise'; item: number; start: number; durationMs: number }
export type Plan = { slots: Slot[]; total: number; routine: Routine }

export function routinePlan(routine: Routine): Plan {
  const slots: Slot[] = []
  let t = 0
  routine.items.forEach((ex, item) => {
    slots.push({ kind: 'next', item, start: t, durationMs: NEXT_MS })
    t += NEXT_MS
    const d = exerciseDuration(ex)
    slots.push({ kind: 'exercise', item, start: t, durationMs: d })
    t += d
  })
  return { slots, total: t, routine }
}

export type Moment =
  | { kind: 'next'; item: number; slot: number; progress: number; leftMs: number }
  | { kind: 'exercise'; item: number; slot: number; pose: Pose }
  | { kind: 'done' }

/** What the routine shows `ms` after it started. */
export function momentAt(plan: Plan, ms: number): Moment {
  if (ms >= plan.total || !plan.slots.length) return { kind: 'done' }
  const t = Math.max(ms, 0)
  const slot = plan.slots.findIndex((s) => t < s.start + s.durationMs)
  const s = plan.slots[slot]
  const local = t - s.start
  if (s.kind === 'next') return { kind: 'next', item: s.item, slot, progress: local / s.durationMs, leftMs: s.durationMs - local }
  return { kind: 'exercise', item: s.item, slot, pose: poseAt(plan.routine.items[s.item], local) }
}

/** Where "skip" leads from `ms`: the start of the next slot (from a "next" card straight into its exercise). */
export function skipFrom(plan: Plan, ms: number): number {
  const s = plan.slots.find((x) => ms < x.start + x.durationMs)
  return s ? s.start + s.durationMs : plan.total
}

/** How far each exercise is done at `ms`, 0..1, for the progress bar. */
export function itemProgress(plan: Plan, ms: number): number[] {
  return plan.routine.items.map((_, item) => {
    const s = plan.slots.find((x) => x.kind === 'exercise' && x.item === item)!
    return Math.min(Math.max((ms - s.start) / s.durationMs, 0), 1)
  })
}

/** A routine's length in whole minutes, "next" cards included. */
export function routineMinutes(routine: Routine): number {
  return Math.max(1, Math.round(routinePlan(routine).total / 60_000))
}

/** Exercises that follow each other from the same app, as one block of the routine. */
export type Block = { app: AppId; items: Exercise[]; durationMs: number }

export function routineBlocks(routine: Routine): Block[] {
  const blocks: Block[] = []
  for (const ex of routine.items) {
    const last = blocks[blocks.length - 1]
    if (last && last.app === ex.app) {
      last.items.push(ex)
      last.durationMs += exerciseDuration(ex)
    } else blocks.push({ app: ex.app, items: [ex], durationMs: exerciseDuration(ex) })
  }
  return blocks
}

/** "2 Min", "1 Min", "40 s". */
export function formatShort(ms: number): string {
  if (ms < 60_000) return `${Math.max(1, Math.round(ms / 1000))} s`
  return `${Math.max(1, Math.round(ms / 60_000))} Min`
}

/** "1:05" */
export function formatClock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
