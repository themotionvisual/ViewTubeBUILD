/**
 * Packs options into the fewest possible full-width rows.
 * Widths are measured natural option widths (label + icon rail + padding + divider).
 * The shared trailing divider is subtracted once per row.
 *
 * Reading order wins whenever it is free: if consecutive rows in source order
 * (for example ALL, VIDEO, IMAGE, AUDIO, DOCS) use as few rows as the best possible
 * packing, that order-preserving layout is returned. Only when order-preserving rows
 * would need an extra row does the packer reorder options into the optimal packing.
 */
export function packSegmentRows(widths: number[], available: number, stroke = 0): number[][] {
  if (widths.length === 0) return []
  const optimal = packBins(widths, available, stroke)
  const ordered = packInOrder(widths, available, stroke)
  if (ordered.length <= optimal.length) return ordered
  return optimal.sort((a, b) => a[0] - b[0])
}

/**
 * Splits options into consecutive rows in source order using the fewest rows,
 * then the least unused width (sum of squared slack) among those layouts.
 */
function packInOrder(widths: number[], available: number, stroke: number): number[][] {
  const count = widths.length
  const capacity = Math.max(0, available + stroke)
  const prefix = [0]
  for (const width of widths) prefix.push(prefix[prefix.length - 1] + width)

  const best: Array<{ rows: number; cost: number; from: number }> = [{ rows: 0, cost: 0, from: 0 }]
  for (let end = 1; end <= count; end += 1) {
    let choice = { rows: Number.POSITIVE_INFINITY, cost: Number.POSITIVE_INFINITY, from: end - 1 }
    for (let start = end - 1; start >= 0; start -= 1) {
      const load = prefix[end] - prefix[start]
      if (end - start > 1 && load > capacity + 0.5) break
      const slack = Math.max(0, capacity - load)
      const rows = best[start].rows + 1
      const cost = best[start].cost + slack * slack
      if (rows < choice.rows || (rows === choice.rows && cost < choice.cost)) choice = { rows, cost, from: start }
    }
    best[end] = choice
  }

  const result: number[][] = []
  for (let end = count; end > 0; end = best[end].from) {
    result.unshift(Array.from({ length: end - best[end].from }, (_, offset) => best[end].from + offset))
  }
  return result
}

function packBins(widths: number[], available: number, stroke = 0): number[][] {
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
