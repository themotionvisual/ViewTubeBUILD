import React from "react";
import { Plus, Rows3, X } from "lucide-react";
import { StudioButton, StudioDropdown, StudioSquareIconButton, STUDIO_LAYOUT_BUILDER_ENTRIES } from "../../studio-ui";
import type { StudioControlSize } from "../../studio-ui/tokens";
import "../../styles/studio-confirmed-module-layout-builder.css";

type Width = "full" | "half" | "third" | "quarter";
type ComponentId = string;
type LayoutItem = { id: string; component: ComponentId; size: StudioControlSize; width: Width };
type LayoutRow = { id: string; items: LayoutItem[] };

/** One registry feeds this dropdown and the production Studio Layout Builder. */
const ENTRIES = new Map(STUDIO_LAYOUT_BUILDER_ENTRIES.map(entry => [entry.id, entry]));
const COMPONENT_OPTIONS = STUDIO_LAYOUT_BUILDER_ENTRIES.map(entry => ({ value: entry.id, label: entry.label.toUpperCase() }));
const SIZE_OPTIONS = [
  { value: "supreme", label: "60 · Supreme" }, { value: "standard", label: "44 · Standard" },
  { value: "compact", label: "28 · Compact" }, { value: "mini", label: "20 · Mini" }, { value: "micro", label: "12 · Micro" },
];
const WIDTH_OPTIONS = [
  { value: "full", label: "Full width · 1/1" }, { value: "half", label: "Half width · 1/2" },
  { value: "third", label: "One-third · 1/3" }, { value: "quarter", label: "One-fourth · 1/4" },
];
const widthPercent: Record<Width, number> = { full: 100, half: 50, third: 100 / 3, quarter: 25 };
const widthGridSpan: Record<Width, number> = { full: 12, half: 6, third: 4, quarter: 3 };
let nextId = 0;
const id = (prefix: string) => `${prefix}-${++nextId}`;

const Preview = ({ item }: { item: LayoutItem }) => <>{ENTRIES.get(item.component)?.render(item.size)}</>;

export function StudioConfirmedModuleLayoutBuilder() {
  const [component, setComponent] = React.useState<ComponentId>("button");
  const [size, setSize] = React.useState<StudioControlSize>("standard");
  const [width, setWidth] = React.useState<Width>("full");
  const [rows, setRows] = React.useState<LayoutRow[]>([{ id: id("row"), items: [] }]);

  const addComponent = () => {
    const item: LayoutItem = { id: id("item"), component, size, width };
    setRows(current => {
      const next = current.map(row => ({ ...row, items: [...row.items] }));
      if (!next.length) next.push({ id: id("row"), items: [] });
      let row = next[next.length - 1];
      const occupied = row.items.reduce((sum, entry) => sum + widthPercent[entry.width], 0);
      if ((width === "full" && row.items.length > 0) || occupied + widthPercent[width] > 100.001) {
        row = { id: id("row"), items: [] };
        next.push(row);
      }
      row.items.push(item);
      return next;
    });
  };
  const addRow = () => setRows(current => [...current, { id: id("row"), items: [] }]);
  const removeItem = (rowId: string, itemId: string) => setRows(current => current.map(row => row.id === rowId ? { ...row, items: row.items.filter(item => item.id !== itemId) } : row));

  return (
    <section className="vt-studio-confirmed-layout-builder" aria-label="Confirmed component module layout builder">
      <div className="vt-studio-confirmed-layout-builder__toolbar">
        <div className="vt-studio-confirmed-layout-builder__field vt-studio-confirmed-layout-builder__component">
          <span>COMPONENT / PRIMITIVE</span>
          <StudioDropdown value={component} options={COMPONENT_OPTIONS} onChange={value => setComponent(value as ComponentId)} ariaLabel="Choose a confirmed component or primitive" sizeVariant="standard" />
        </div>
        <div className="vt-studio-confirmed-layout-builder__field">
          <span>SIZE</span>
          <StudioDropdown value={size} options={SIZE_OPTIONS} onChange={value => setSize(value as StudioControlSize)} ariaLabel="Choose component size" sizeVariant="standard" />
        </div>
        <div className="vt-studio-confirmed-layout-builder__field">
          <span>COLUMN WIDTH</span>
          <StudioDropdown value={width} options={WIDTH_OPTIONS} onChange={value => setWidth(value as Width)} ariaLabel="Choose module column width" sizeVariant="standard" />
        </div>
        <StudioSquareIconButton className="vt-studio-confirmed-layout-builder__add" sizeVariant="standard" icon={<Plus aria-hidden="true" />} label="Add selected component to current row" onClick={addComponent} />
        <StudioButton className="vt-studio-confirmed-layout-builder__new-row" sizeVariant="standard" onClick={addRow}><Rows3 aria-hidden="true" /> NEW ROW</StudioButton>
      </div>
      <div className="vt-studio-confirmed-layout-builder__canvas" aria-live="polite">
        {rows.map((row, index) => (
          <div className="vt-studio-confirmed-layout-builder__row" data-row-index={index + 1} key={row.id}>
            <span className="vt-studio-confirmed-layout-builder__row-label">ROW {index + 1}</span>
            <div className="vt-studio-confirmed-layout-builder__cells">
              {row.items.length === 0 ? <span className="vt-studio-confirmed-layout-builder__empty">EMPTY ROW · ADD A COMPONENT ABOVE</span> : row.items.map(item => (
                <div className="vt-studio-confirmed-layout-builder__cell" data-width={item.width} key={item.id} style={{ gridColumn: `span ${widthGridSpan[item.width]}` }}>
                  <div className="vt-studio-confirmed-layout-builder__cell-meta"><span>{COMPONENT_OPTIONS.find(option => option.value === item.component)?.label} · {item.size.toUpperCase()} · {item.width.toUpperCase()}</span><StudioSquareIconButton sizeVariant="micro" className="vt-studio-confirmed-layout-builder__remove" icon={<X aria-hidden="true" />} label="Remove component from layout" onClick={() => removeItem(row.id, item.id)} /></div>
                  <div className="vt-studio-confirmed-layout-builder__preview"><Preview item={item} /></div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
