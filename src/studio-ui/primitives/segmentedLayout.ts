/**
 * Packs segmented-control options into full-width rows.
 * widths: natural width of each option (content + icon + padding + trailing divider).
 * Longest options fill the top rows; shortest options land in the bottom rows.
 * Returns rows of original option indexes (each row kept in original order).
 */
export function packSegmentRows(widths: number[], available: number, stroke = 0): number[][] {
  const count = widths.length
  if (count === 0) return []
  const rowWidth = (indexes: number[]) => indexes.reduce((sum, index) => sum + widths[index], 0) - stroke
  const fits = (indexes: number[]) => rowWidth(indexes) <= available + 0.5
  const original = widths.map((_, index) => index)
  if (fits(original)) return [original]

  const byLength = [...original].sort((a, b) => widths[b] - widths[a] || a - b)

  for (let rowCount = 2; rowCount <= count; rowCount += 1) {
    // Balanced counts with fewer (longer) options on top: 5 options / 2 rows => 2 + 3.
    const rows: number[][] = []
    let cursor = 0
    for (let row = 0; row < rowCount; row += 1) {
      const take = Math.floor((count - cursor) / (rowCount - row))
      rows.push(byLength.slice(cursor, cursor + take))
      cursor += take
    }
    if (rows.every(row => row.length > 0 && fits(row))) return rows.map(row => [...row].sort((a, b) => a - b))

    // Fallback: first-fit-decreasing keeps the longest options in the top rows.
    const bins: number[][] = Array.from({ length: rowCount }, () => [])
    const placed = byLength.every(index => {
      const bin = bins.find(candidate => fits([...candidate, index]))
      if (!bin) return false
      bin.push(index)
      return true
    })
    if (placed) return bins.filter(bin => bin.length > 0).map(bin => [...bin].sort((a, b) => a - b))
  }
  return byLength.map(index => [index])
}
