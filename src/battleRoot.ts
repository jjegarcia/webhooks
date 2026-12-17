type BattleRoot = { value: string; left: string[]; right: string[] }
export type RootSize = 1 | 2 | 3 | 4
export type BattleRootSize = RootSize | 'random'
export type Side = 'left' | 'right'
const rootSizes: readonly number[] = [1, 2, 3, 4]

export function randomBattleRoot(roots: BattleRoot[], random = Math.random, requestedSize?: RootSize, excludeIndex?: number): { index: number; size: RootSize; side: Side } {
  const sides: Side[] = ['left', 'right']
  if (requestedSize !== undefined) {
    const candidates = roots
        .map((root, index) => ({ root, index }))
        .filter(({ root }) => root.value.length === requestedSize && sides.some((side) => root[side].length > 0))
    const alternatives = candidates.filter(({ index }) => index !== excludeIndex)
    const eligible = alternatives.length > 0 ? alternatives : candidates
    const availableSides = sides.filter((side) => eligible.some(({ root }) =>
      root.value.length === requestedSize && root[side].length > 0))
    if (availableSides.length === 0) throw new Error(`No playable ${requestedSize}-letter battle roots are available`)
    const side = availableSides[Math.floor(random() * availableSides.length)]
    const entries = eligible.filter(({ root }) => root[side].length > 0)
    return {
      index: entries[Math.floor(random() * entries.length)].index,
      size: requestedSize,
      side,
    }
  }

  const candidates = roots
      .map((root, index) => ({ root, index }))
      .filter(({ root }) => rootSizes.includes(root.value.length) && sides.some((side) => root[side].length > 0))
  const alternatives = candidates.filter(({ index }) => index !== excludeIndex)
  const eligible = alternatives.length > 0 ? alternatives : candidates
  const availableSides = sides.filter((side) => eligible.some(({ root }) => root[side].length > 0))
  if (availableSides.length === 0) throw new Error('No playable battle roots are available')

  const side = availableSides[Math.floor(random() * availableSides.length)]
  const groups = ([1, 2, 3, 4] as const).map((size) => ({
    size,
    entries: eligible.filter(({ root }) => root.value.length === size && root[side].length > 0),
  })).filter((group) => group.entries.length > 0)

  const group = groups[Math.floor(random() * groups.length)]
  return {
    index: group.entries[Math.floor(random() * group.entries.length)].index,
    size: group.size,
    side,
  }
}
