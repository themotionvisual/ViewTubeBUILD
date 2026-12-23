import React from "react"

import { getNavPaletteColor } from "../../styles/toolboxPalette"
import { NavIcon } from "../navigation/navIcons"
import { PRIMARY_NAV_ITEMS } from "../navigation/navigationContract"
import {
  StudioSnapAccordion,
  type StudioSnapAccordionItem,
  type StudioSnapAccordionSize,
} from "../../studio-ui/primitives/StudioSnapAccordion"

/**
 * Site primary navigation → snap accordion.
 * - Icon surface = that page’s nav button colour (`paletteIndex`).
 * - Open label fill = the next page’s colour (wraps User Guide → Dashboard), matching the
 *   production mobile top bar so the catalogue shows the shipped colouring.
 * Icons use the shared Phosphor “fill” nav set so weight matches production navigation.
 */
export function makeViewTubeSnapNavigationItems(): StudioSnapAccordionItem[] {
  return PRIMARY_NAV_ITEMS.map((item) => ({
    id: `vt-nav-snap-${item.id}`,
    accessibleLabel: item.label,
    label: item.label,
    color: getNavPaletteColor(item.paletteIndex),
    pairColor: getNavPaletteColor(item.paletteIndex + 1),
    icon: <NavIcon id={item.iconId} size={24} weight="fill" />,
  }))
}

function SnapSpecimenRow({
  title,
  size,
  width,
  note,
  currentIndex = 0,
}: {
  title: string
  size: StudioSnapAccordionSize
  width?: number
  note?: string
  currentIndex?: number
}) {
  const items = React.useMemo(() => makeViewTubeSnapNavigationItems(), [])
  const [openIndex, setOpenIndex] = React.useState(currentIndex)
  return (
    <div
      className="vt-confirmed-accordion-specimen"
      data-vt-confirmed-specimen="viewtube-navigation-snap-accordion"
      data-size={size}
      data-count={items.length}
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 4,
        marginBlock: 8,
        width: "100%",
        minWidth: 0,
      }}
    >
      <small style={{ display: "block", fontWeight: 1000, fontSize: 11, textTransform: "uppercase" }}>{title}</small>
      {note ? (
        <p style={{ margin: 0, fontSize: 10, fontWeight: 700, lineHeight: 1.4, color: "#444" }}>{note}</p>
      ) : null}
      <div style={{ width: width ? `min(100%, ${width}px)` : "100%", minWidth: 0 }}>
        <StudioSnapAccordion
          sizeVariant={size}
          variant="saturated"
          borderTone="black"
          items={items}
          openIndex={openIndex}
          onOpenIndexChange={setOpenIndex}
          currentIndex={currentIndex}
          fullBleed={Boolean(width)}
          accessibleLabel={title}
        />
      </div>
    </div>
  )
}

export function StudioSnapAccordionCatalogSpecimens() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 8, width: "100%", minWidth: 0 }}>
      <SnapSpecimenRow
        title="ViewTube navigation · Standard · ten pages"
        size="standard"
        note="Icon surface = page nav colour; open label = next page’s nav colour (Dashboard→Studio→…→User Guide→Dashboard). Icons follow the shared phosphor fill set; labels use the global compact/standard control type scale. Click an icon or label to navigate, click another icon to open it."
      />
      <SnapSpecimenRow
        title="ViewTube navigation · Compact · ten pages"
        size="compact"
        note="Compact keeps the same geometry at 28px so the accordion can act as a full-width bar. Labels clip at the block edge without ellipsis, matching the split accordion."
      />
      <SnapSpecimenRow
        title="ViewTube navigation · Compact · bar width (390px)"
        size="compact"
        width={390}
        currentIndex={0}
        note="Narrow-width reference for the mobile top bar: one 28px control tall, square edges, no radius. At phone widths only a few closed icon blocks stay visible beside the open label."
      />
      <SnapSpecimenRow
        title="ViewTube navigation · Compact · closed"
        size="compact"
        width={390}
        currentIndex={-1}
        note="All sections closed: every icon block keeps its page colour and hover or tap opens the label."
      />
    </div>
  )
}

export default StudioSnapAccordionCatalogSpecimens
