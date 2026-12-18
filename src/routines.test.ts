import { describe, expect, it } from 'vitest'
import { APPS } from './apps'
import { CHEST_OPENER, MORNING, NECK_SIDE, resonance, ROUTINES, routineImages } from './routines'
import {
  exerciseDuration,
  formatClock,
  formatShort,
  frameOpacities,
  itemProgress,
  momentAt,
  NEXT_MS,
  poseAt,
  routineBlocks,
  routineMinutes,
  routinePlan,
  skipFrom,
  type Exercise,
} from './routine/timeline'

const ramp: Exercise = {
  id: 't',
  app: 'fayo',
  title: 'T',
  line: '',
  look: 'ramp',
  frames: ['a', 'b', 'c'],
  unit: 'Wiederholung',
  intro: [{ label: 'In', cue: '', durationMs: 1000, level: 0 }],
  steps: [
    { label: 'Up', cue: '', durationMs: 2000, level: 1 },
    { label: 'Hold', cue: '', durationMs: 1000, level: 1, pulse: true },
    { label: 'Down', cue: '', durationMs: 2000, level: 0 },
  ],
  repetitions: 2,
  outro: [{ label: 'Out', cue: '', durationMs: 1000, level: 0.2 }],
}

describe('exercise timeline', () => {
  it('adds intro, repetitions and outro', () => {
    expect(exerciseDuration(ramp)).toBe(1000 + 2 * 5000 + 1000)
  })
  it('eases each step from the level before', () => {
    expect(poseAt(ramp, 500).level).toBe(0)
    expect(poseAt(ramp, 2000).level).toBeCloseTo(0.5)
    expect(poseAt(ramp, 3000).level).toBeCloseTo(1)
    expect(poseAt(ramp, 5000).level).toBeCloseTo(0.5)
    expect(poseAt(ramp, 2000).step.label).toBe('Up')
  })
  it('pulses gently while holding', () => {
    const hold = [3000, 3200, 3450, 3700].map((t) => poseAt(ramp, t).level)
    expect(Math.min(...hold)).toBeGreaterThan(0.85)
    expect(Math.min(...hold)).toBeLessThan(1)
  })
  it('counts repetitions and knows when it is done', () => {
    expect(poseAt(ramp, 500).repetition).toBe(-1)
    expect(poseAt(ramp, 1500).repetition).toBe(0)
    expect(poseAt(ramp, 6500).repetition).toBe(1)
    expect(poseAt(ramp, 11500).step.label).toBe('Out')
    expect(poseAt(ramp, 12000).done).toBe(true)
    expect(poseAt(ramp, 1500).stepLeftMs).toBe(1500)
  })
  it('crossfades ramp pictures by level', () => {
    expect(frameOpacities(ramp, 0)).toEqual([1, 0, 0])
    expect(frameOpacities(ramp, 0.5)).toEqual([1, 1, 0])
    expect(frameOpacities(ramp, 0.75)).toEqual([1, 1, 0.5])
    expect(frameOpacities(ramp, 1)).toEqual([1, 1, 1])
  })
  it('keeps the picture of a light that fades out and lights the next side', () => {
    const [, right, left] = NECK_SIDE.frames
    // Holding right, then back to the middle (fading), then tilting left.
    expect(poseAt(NECK_SIDE, 4000 + 3000 + 5000).frame).toBe(right)
    const middle = poseAt(NECK_SIDE, 4000 + 3000 + 15000 + 1500)
    expect(middle.frame).toBe(right)
    expect(middle.level).toBeGreaterThan(0)
    const tilting = poseAt(NECK_SIDE, 4000 + 3000 + 15000 + 3000 + 1500)
    expect(tilting.frame).toBe(left)
    expect(frameOpacities(NECK_SIDE, tilting.level, tilting.frame)).toEqual([1, 0, tilting.level])
  })
})

describe('routine plan', () => {
  const plan = routinePlan({ id: 'r', name: 'R', when: '', lead: '', doneTitle: '', doneLead: '', items: [ramp, CHEST_OPENER] })
  it('puts a "next" card before every exercise', () => {
    expect(plan.slots.map((s) => s.kind)).toEqual(['next', 'exercise', 'next', 'exercise'])
    expect(plan.total).toBe(2 * NEXT_MS + exerciseDuration(ramp) + exerciseDuration(CHEST_OPENER))
  })
  it('finds the moment from the elapsed time', () => {
    expect(momentAt(plan, 0)).toMatchObject({ kind: 'next', item: 0 })
    expect(momentAt(plan, NEXT_MS + 10)).toMatchObject({ kind: 'exercise', item: 0 })
    const second = NEXT_MS + exerciseDuration(ramp)
    expect(momentAt(plan, second + 1)).toMatchObject({ kind: 'next', item: 1 })
    expect(momentAt(plan, plan.total)).toEqual({ kind: 'done' })
  })
  it('skips from a card into its exercise, and from an exercise to the next card', () => {
    expect(skipFrom(plan, 1000)).toBe(NEXT_MS)
    expect(skipFrom(plan, NEXT_MS + 2000)).toBe(NEXT_MS + exerciseDuration(ramp))
    expect(skipFrom(plan, plan.total - 1)).toBe(plan.total)
  })
  it('fills the progress bar per exercise', () => {
    expect(itemProgress(plan, 0)).toEqual([0, 0])
    expect(itemProgress(plan, NEXT_MS + exerciseDuration(ramp))).toEqual([1, 0])
    expect(itemProgress(plan, plan.total)).toEqual([1, 1])
  })
  it('formats durations', () => {
    expect(formatShort(40_000)).toBe('40 s')
    expect(formatShort(120_000)).toBe('2 Min')
    expect(formatClock(65_000)).toBe('1:05')
    expect(formatClock(400)).toBe('0:01')
  })
})

describe('morning routine', () => {
  it('breathes, trains the face, stretches and breathes again', () => {
    expect(routineBlocks(MORNING).map((b) => b.app)).toEqual(['fluo', 'fayo', 'tono', 'fluo'])
    expect(routineBlocks(MORNING)[1].items).toHaveLength(4)
  })
  it('breathes like Fluo: 5.5 s in, 5.5 s out, ten breaths in two minutes', () => {
    const r = resonance(2)
    expect(r.repetitions).toBe(10)
    expect(exerciseDuration(r)).toBe(120_000)
    expect(poseAt(r, 5500).level).toBeCloseTo(1)
    expect(poseAt(r, 12_000).level).toBeCloseTo(0)
  })
  it('takes about twelve minutes', () => {
    expect(routineMinutes(MORNING)).toBe(12)
  })
  it('uses only apps of the portal and pictures that exist', () => {
    const files = Object.keys(import.meta.glob('../public/**/*.webp')).map((f) => f.replace('../public/', ''))
    for (const r of ROUTINES) {
      for (const ex of r.items) expect(APPS.some((a) => a.id === ex.app)).toBe(true)
      for (const img of routineImages(r)) expect(files).toContain(img)
      for (const ex of r.items) for (const s of [...(ex.intro ?? []), ...ex.steps, ...(ex.outro ?? [])]) if (s.frame) expect(ex.frames).toContain(s.frame)
    }
  })
})
