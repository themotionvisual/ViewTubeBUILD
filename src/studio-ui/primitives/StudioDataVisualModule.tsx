import React from "react"
import "../../styles/studio-control-entry.css"
import "../../styles/studio-data-visual-module.css"

export type StudioDataVisualStat = {
  label: string
  value: React.ReactNode
  tone?: "default" | "accent" | "warn"
}

export type StudioDataVisualControllerCols = 1 | 2 | 3

/** One controller row: 1–3 Studio Controls laid out as equal columns. */
export type StudioDataVisualControllerRow = readonly React.ReactNode[]

export type StudioDataVisualModuleProps = {
  /** Square icon / glyph shown on the left rail. */
  railIcon?: React.ReactNode
  title: string
  subtitle?: string
  /** Up to 4 rows; each row holds 1–3 controls. Extra rows/cells are ignored. */
  controllerRows?: readonly StudioDataVisualControllerRow[]
  /** Stats bar shown directly under the header. */
  stats?: readonly StudioDataVisualStat[]
  /** Optional insight strip below the body. */
  insight?: { tag: string; text: React.ReactNode }
  /** "split-left" (default, Design A) or "controller-first" (Design B, no rail). */
  variant?: "split-left" | "controller-first"
  className?: string
  style?: React.CSSProperties
  /** The current data visual body. The module never sets chart height. */
  children?: React.ReactNode
}

const MAX_ROWS = 4
const MAX_COLS = 3

/**
 * Unified Studio data-visual module (STUDIO-30). Module chrome only: rail,
 * title, controller grid (≤4 rows × 1–3 columns), stats bar, body slot and an
 * optional insight strip. Chart geometry stays owned by data-visual-canvas.css.
 */
export function StudioDataVisualModule({
  railIcon,
  title,
  subtitle,
  controllerRows = [],
  stats = [],
  insight,
  variant = "split-left",
  className,
  style,
  children,
}: StudioDataVisualModuleProps) {
  const rows = controllerRows.slice(0, MAX_ROWS)
  return (
    <section
      className={["vt-studio-data-visual-module", className].filter(Boolean).join(" ")}
      style={style}
      data-variant={variant}
      data-vt-library-component="StudioDataVisualModule"
      aria-label={title}
    >
      <div className="vt-studio-data-visual-module__rail" aria-hidden="true">
        {railIcon ? <span className="vt-studio-data-visual-module__rail-icon">{railIcon}</span> : null}
      </div>
      <div className="vt-studio-data-visual-module__main">
        <header className="vt-studio-data-visual-module__header">
          <div className="vt-studio-data-visual-module__title-block">
            <h3 className="vt-studio-data-visual-module__title">{title}</h3>
            {subtitle ? <p className="vt-studio-data-visual-module__sub">{subtitle}</p> : null}
          </div>
          {rows.length ? (
            <div className="vt-studio-data-visual-module__controller">
              {rows.map((row, r) => {
                const cells = row.slice(0, MAX_COLS)
                return (
                  <div
                    key={r}
                    className="vt-studio-data-visual-module__ctrl-row"
                    data-cols={Math.max(1, cells.length) as StudioDataVisualControllerCols}
                  >
                    {cells.map((cell, c) => (
                      <div key={c} className="vt-studio-data-visual-module__ctrl-cell">{cell}</div>
                    ))}
                  </div>
                )
              })}
            </div>
          ) : <div className="vt-studio-data-visual-module__controller" />}
        </header>
        {stats.length ? (
          <div className="vt-studio-data-visual-module__stats" role="list">
            {stats.map((stat) => (
              <div key={stat.label} className="vt-studio-data-visual-module__stat" data-tone={stat.tone ?? "default"} role="listitem">
                <span className="vt-studio-data-visual-module__stat-label">{stat.label}</span>
                <span className="vt-studio-data-visual-module__stat-value">{stat.value}</span>
              </div>
            ))}
          </div>
        ) : <div />}
        <div className="vt-studio-data-visual-module__body">{children}</div>
        {insight ? (
          <div className="vt-studio-data-visual-module__insight">
            <span className="vt-studio-data-visual-module__insight-tag">{insight.tag}</span>
            <span>{insight.text}</span>
          </div>
        ) : <div />}
      </div>
    </section>
  )
}
