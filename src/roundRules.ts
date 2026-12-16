import type { Side } from './battleRoot'

export type Mode = 'practice' | 'ninja' | 'battle'
type RootHooks = Record<Side, readonly string[]>

export function areResultsHidden(mode: Mode, playing: boolean, seconds: number, roundComplete: boolean) {
  return mode === 'ninja' ? playing || (seconds > 0 && !roundComplete) : mode === 'battle' && seconds > 0
}

export function getRoundRules(mode: Mode, root: RootHooks, side: Side, playing: boolean, seconds: number, completedCount: number) {
  const totalHooks = mode === 'practice' ? root.left.length + root.right.length : root[side].length
  const roundComplete = totalHooks > 0 && completedCount === totalHooks
  return {
    totalHooks,
    roundComplete,
    canSubmit: playing && (mode !== 'practice' || !roundComplete),
    canSwitchSide: mode === 'practice' ? !roundComplete : mode === 'ninja' && !playing && seconds > 0 && !roundComplete,
    canStart: mode !== 'ninja' || roundComplete || seconds === 0 || totalHooks > 0,
  }
}

export function getSideResults(root: RootHooks, side: Side, usedHooks: readonly string[], wrongGuesses: readonly string[]) {
  const found = new Set(usedHooks)
  const right = root[side].filter((letter) => found.has(`${side}:${letter}`)).length
  const wrong = new Set(wrongGuesses.filter((guess) => guess.startsWith(`${side}:`))).size
  return { right, wrong, missed: root[side].length - right }
}
