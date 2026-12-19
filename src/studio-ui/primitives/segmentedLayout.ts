/**
 * Packs options into the fewest possible full-width rows.
 * Widths are measured natural option widths (label + icon rail + padding + divider).
 * The shared trailing divider is subtracted once per row.
 *
 * Among minimum-row solutions, prefer the arrangement with the most evenly filled
 * rows. Each row is returned in original option order for predictable navigation.
 */
export function packSegmentRows(widths: number[], available: number, stroke = 0): number[][] {
  if (widths.length === 0) return []
  const capacity = Math.max(0, available + stroke)
  const count = widths.length
  const total = widths.reduce((sum, width) => sum + width, 0)
  const sorted = widths.map((width, index) => ({ width, index }))
    .sort((a, b) => b.width - a.width || a.index - b.index)

  if (total - stroke <= available + 0.5) {
    return [widths.map((_, index) => index)]
  }

  const lowerBound = Math.max(2, Math.ceil((total - stroke) / Math.max(1, capacity)))
  const maxRows = count
  let bestRows: number[][] | null = null

  for (let rowCount = lowerBound; rowCount <= maxRows; rowCount += 1) {
    const bins: Array<{ indexes: number[]; load: number }> =
      Array.from({ length: rowCount }, () => ({ indexes: [], load: 0 }))
    let bestScore = Number.POSITIVE_INFINITY
    let explored = 0
    const maxExplored = count <= 12 ? 250000 : 30000

    const visit = (position: number) => {
      explored += 1
      if (explored > maxExplored) return
      if (position === sorted.length) {
        if (bins.some(bin => bin.indexes.length === 0)) return
        const loads = bins.map(bin => bin.load - stroke)
        const mean = loads.reduce((sum, load) => sum + load, 0) / rowCount
        const score = loads.reduce((sum, load) => sum + (load - mean) ** 2, 0)
        if (score < bestScore) {
          bestScore = score
          bestRows = bins.map(bin => [...bin.indexes].sort((a, b) => a - b))
        }
        return
      }

      const { width, index } = sorted[position]
      const seenLoads = new Set<number>()
      for (const bin of bins) {
        if (seenLoads.has(bin.load)) continue
        seenLoads.add(bin.load)
        if (bin.load + width > capacity + 0.5) continue
        bin.indexes.push(index)
        bin.load += width
        visit(position + 1)
        bin.load -= width
        bin.indexes.pop()
        if (explored > maxExplored) return
      }
    }

    visit(0)
    if (bestRows) return bestRows
  }

  // Defensive fallback for unusually large option sets: best-fit decreasing.
  const bins: Array<{ indexes: number[]; load: number }> = []
  for (const { width, index } of sorted) {
    let target = bins
      .filter(bin => bin.load + width <= capacity + 0.5)
      .sort((a, b) => (capacity - (a.load + width)) - (capacity - (b.load + width)))[0]
    if (!target) {
      target = { indexes: [], load: 0 }
      bins.push(target)
    }
    target.indexes.push(index)
    target.load += width
  }
  return bins.map(bin => bin.indexes.sort((a, b) => a - b))
}
