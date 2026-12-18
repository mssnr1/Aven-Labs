import type { Exercise, Routine, Step } from './routine/timeline'

/**
 * Exercises the routines take from the apps, and the routines themselves. Texts and timings follow the apps:
 * the breath is Fluo's resonance breathing (`mssnr1/atmen`, src/exercises/resonance.ts), the face exercises are
 * Fayo's (`mssnr1/Fayo`, src/exercises.ts, here with fewer repetitions), the stretches are a first set for Tono.
 * Pictures in `public/routine/` are stills of the shared figure (see scripts/routine-frames/).
 */

const frames = (id: string, n: number) => Array.from({ length: n }, (_, i) => `routine/${id}-${i}.webp`)

/** Fluo's resonance breathing: 5.5 s in, a moment of rest at the top, 5.5 s out. */
export function resonance(minutes: number): Exercise {
  const cue = 'Durch die Nase, ganz ruhig. Der Bauch wird weit.'
  const breath: Step[] = [
    { label: 'einatmen', cue, durationMs: 5500, level: 1 },
    { label: 'einatmen', cue, durationMs: 1000, level: 1 },
    { label: 'ausatmen', cue, durationMs: 5500, level: 0 },
  ]
  return {
    id: `resonance-${minutes}`,
    app: 'fluo',
    title: 'Resonanzatmung',
    line: 'Etwa 5,5 Atemzüge pro Minute. Folge dem Licht in der Lunge.',
    look: 'breath',
    frames: ['figures/fluo.webp'],
    unit: 'Atemzug',
    steps: breath,
    repetitions: Math.round((minutes * 60_000) / 12_000),
  }
}

export const FACE_STRETCH: Exercise = {
  id: 'face-stretch',
  app: 'fayo',
  title: 'Gesichts-Stretch',
  line: 'Mund weit zum O öffnen, Wangen und Oberlippe nach unten ziehen.',
  look: 'ramp',
  frames: frames('face-stretch', 3),
  unit: 'Wiederholung',
  intro: [{ label: 'Ankommen', cue: 'Schultern locker, Kiefer locker, Zunge liegt entspannt.', durationMs: 4000, level: 0 }],
  steps: [
    { label: 'Öffnen', cue: 'Mund weit öffnen und die Lippen zu einem O formen.', durationMs: 2500, level: 1 },
    { label: 'Ziehen', cue: 'Wangen und Oberlippe nach unten ziehen, das Gesicht wird lang. Halten.', durationMs: 5000, level: 1, pulse: true },
    { label: 'Lösen', cue: 'Langsam schließen und locker lassen.', durationMs: 2500, level: 0 },
    { label: 'Pause', cue: 'Durchatmen.', durationMs: 2000, level: 0 },
  ],
  repetitions: 3,
}

export const BROW_LIFT: Exercise = {
  id: 'brow-lift',
  app: 'fayo',
  title: 'Brauen-Lift',
  line: 'Brauen gegen die Finger heben, die Stirn bleibt glatt.',
  look: 'ramp',
  frames: frames('brow-lift', 3),
  unit: 'Wiederholung',
  intro: [{ label: 'Ankommen', cue: 'Zeigefinger waagerecht direkt unter die Augenbrauen legen. Schultern locker, Blick geradeaus.', durationMs: 5000, level: 0 }],
  steps: [
    { label: 'Heben', cue: 'Brauen gegen die Finger nach oben drücken, Augen weit öffnen.', durationMs: 3000, level: 1 },
    { label: 'Halten', cue: 'Halten. Augen weit, Blick wach, Stirn bleibt glatt.', durationMs: 6000, level: 1, pulse: true },
    { label: 'Lösen', cue: 'Langsam loslassen.', durationMs: 3000, level: 0 },
    { label: 'Pause', cue: 'Durchatmen.', durationMs: 3000, level: 0 },
  ],
  repetitions: 5,
  outro: [{ label: 'Ausstreichen', cue: 'Mit den Fingerspitzen von der Mitte der Stirn zu den Schläfen streichen.', durationMs: 8000, level: 0.25 }],
}

export const EYE_SMOOTHER: Exercise = {
  id: 'eye-smoother',
  app: 'fayo',
  title: 'Augen-Glätter',
  line: 'Unterlider hochziehen, die Finger halten die Augenwinkel glatt.',
  look: 'ramp',
  frames: frames('eye-smoother', 3),
  unit: 'Wiederholung',
  intro: [{ label: 'Ankommen', cue: 'Zeige- und Mittelfinger als V an die äußeren Augenwinkel legen, die Haut dort sanft glatt halten.', durationMs: 5000, level: 0 }],
  steps: [
    { label: 'Anspannen', cue: 'Unterlider nach oben ziehen, als würdest du kräftig blinzeln. Blick nach oben.', durationMs: 2500, level: 1 },
    { label: 'Halten', cue: 'Halten. Die Finger halten die Haut glatt, die Stirn bleibt locker.', durationMs: 5000, level: 1, pulse: true },
    { label: 'Lösen', cue: 'Langsam öffnen und loslassen.', durationMs: 2500, level: 0 },
    { label: 'Pause', cue: 'Durchatmen.', durationMs: 2000, level: 0 },
  ],
  repetitions: 5,
  outro: [{ label: 'Ausstreichen', cue: 'Mit den Ringfingern sanft unter den Augen von innen nach außen zu den Schläfen streichen.', durationMs: 8000, level: 0.25 }],
}

export const CHEEK_LIFT: Exercise = {
  id: 'cheek-lift',
  app: 'fayo',
  title: 'Wangen-Lift',
  line: 'Finger als V an die Augenwinkel, mit geschlossenen Lippen lächeln.',
  look: 'ramp',
  frames: frames('cheek-lift', 3),
  unit: 'Wiederholung',
  intro: [{ label: 'Ankommen', cue: 'Zeige- und Mittelfinger als V an die Augenaußenwinkel legen, die übrigen Finger zur Faust. Lippen geschlossen.', durationMs: 5000, level: 0 }],
  steps: [
    { label: 'Lächeln', cue: 'Mit geschlossenen Lippen breit lächeln. Die Finger halten die Haut an den Augenwinkeln sanft nach unten.', durationMs: 2500, level: 1 },
    { label: 'Halten', cue: 'Halten. Die Wangen heben sich, unter den Fingern bleibt die Haut glatt.', durationMs: 5000, level: 1, pulse: true },
    { label: 'Lösen', cue: 'Langsam loslassen.', durationMs: 2500, level: 0 },
    { label: 'Pause', cue: 'Durchatmen.', durationMs: 2000, level: 0 },
  ],
  repetitions: 5,
  outro: [{ label: 'Ausstreichen', cue: 'Mit den Handflächen sanft von den Mundwinkeln über die Wangen zu den Schläfen streichen.', durationMs: 8000, level: 0.2 }],
}

const TONO_REST = 'routine/tono-rest.webp'
const NECK_RIGHT = 'routine/tono-neck-right.webp'
const NECK_LEFT = 'routine/tono-neck-left.webp'

/**
 * Stretches for Tono, the stretching app that is still to come. The figure faces you like a mirror: "rechts"
 * is on your right of the screen, and the side that is stretched lights up.
 */
export const NECK_SIDE: Exercise = {
  id: 'neck-side',
  app: 'tono',
  title: 'Nacken seitlich',
  line: 'Ohr Richtung Schulter sinken lassen, die andere Schulter bleibt tief.',
  look: 'lit',
  frames: [TONO_REST, NECK_RIGHT, NECK_LEFT],
  unit: 'Seite',
  intro: [{ label: 'Ankommen', cue: 'Aufrecht sitzen oder stehen, Schultern locker, Blick geradeaus.', durationMs: 4000, level: 0 }],
  steps: [
    { label: 'Nach rechts', cue: 'Rechtes Ohr sanft Richtung rechte Schulter sinken lassen. Die linke Schulter bleibt tief.', durationMs: 3000, level: 1, frame: NECK_RIGHT },
    { label: 'Halten', cue: 'Ruhig weiteratmen. Die Dehnung liegt links am Hals.', durationMs: 15000, level: 1, pulse: true, frame: NECK_RIGHT },
    { label: 'Zur Mitte', cue: 'Langsam zurück zur Mitte.', durationMs: 3000, level: 0 },
    { label: 'Nach links', cue: 'Linkes Ohr sanft Richtung linke Schulter sinken lassen. Die rechte Schulter bleibt tief.', durationMs: 3000, level: 1, frame: NECK_LEFT },
    { label: 'Halten', cue: 'Ruhig weiteratmen. Die Dehnung liegt rechts am Hals.', durationMs: 15000, level: 1, pulse: true, frame: NECK_LEFT },
    { label: 'Zur Mitte', cue: 'Langsam zurück zur Mitte.', durationMs: 3000, level: 0 },
  ],
  repetitions: 1,
}

const SHOULDERS = 'routine/tono-shoulders.webp'

export const SHOULDER_ROLL: Exercise = {
  id: 'shoulder-roll',
  app: 'tono',
  title: 'Schulterkreisen',
  line: 'Schultern langsam hoch, nach hinten und tief sinken lassen.',
  look: 'lit',
  frames: [TONO_REST, SHOULDERS],
  unit: 'Kreis',
  intro: [{ label: 'Ankommen', cue: 'Arme hängen locker, die Schultern sind entspannt.', durationMs: 3000, level: 0 }],
  steps: [
    { label: 'Hoch', cue: 'Schultern zu den Ohren ziehen.', durationMs: 1600, level: 1, frame: SHOULDERS },
    { label: 'Nach hinten', cue: 'Nach hinten kreisen, die Schulterblätter kommen zusammen.', durationMs: 1600, level: 1, frame: SHOULDERS },
    { label: 'Sinken', cue: 'Tief nach unten sinken lassen.', durationMs: 2000, level: 0 },
  ],
  repetitions: 6,
}

const CHEST = 'routine/tono-chest.webp'

export const CHEST_OPENER: Exercise = {
  id: 'chest-opener',
  app: 'tono',
  title: 'Brust öffnen',
  line: 'Hände hinter dem Rücken verschränken, die Brust wird weit.',
  look: 'lit',
  frames: [TONO_REST, CHEST],
  unit: 'Wiederholung',
  intro: [{ label: 'Ankommen', cue: 'Hände hinter dem Rücken verschränken, die Arme bleiben locker.', durationMs: 4000, level: 0 }],
  steps: [
    { label: 'Öffnen', cue: 'Schulterblätter zusammen, das Brustbein hebt sich, Blick geradeaus.', durationMs: 3000, level: 1, frame: CHEST },
    { label: 'Halten', cue: 'Ruhig weiteratmen, die Brust wird weit.', durationMs: 10000, level: 1, pulse: true, frame: CHEST },
    { label: 'Lösen', cue: 'Langsam loslassen.', durationMs: 3000, level: 0 },
  ],
  repetitions: 3,
}

export const MORNING: Routine = {
  id: 'morgen',
  name: 'Morgenroutine',
  when: 'Morgens',
  lead: 'Ruhig ankommen, das Gesicht wecken, Nacken und Schultern lösen. Zum Schluss noch einmal atmen.',
  doneTitle: 'Guten Start in den Tag.',
  doneLead: 'Atmen, Gesicht, Nacken und Schultern: alles einmal durch. Spür kurz nach, wie du dich jetzt fühlst.',
  items: [resonance(2), FACE_STRETCH, BROW_LIFT, EYE_SMOOTHER, CHEEK_LIFT, NECK_SIDE, SHOULDER_ROLL, CHEST_OPENER, resonance(2)],
}

export const ROUTINES: Routine[] = [MORNING]

/** Every picture a routine shows, to load before it starts. */
export function routineImages(routine: Routine): string[] {
  return [...new Set(routine.items.flatMap((ex) => ex.frames))]
}
