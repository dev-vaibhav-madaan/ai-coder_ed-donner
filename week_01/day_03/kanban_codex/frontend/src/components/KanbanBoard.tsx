"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  closestCorners, DndContext, DragEndEvent, DragOverlay, DragStartEvent, pointerWithin,
  PointerSensor, useDroppable, useSensor, useSensors,
} from "@dnd-kit/core";
import type { CollisionDetection } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, Circle, Diamond, Eye, MoveRight, Plus, Square, Trash2, Triangle, X } from "lucide-react";
import { Card, Column, initialColumns, moveCard } from "@/lib/board";

type DisplayTheme = "default" | "astigmatism" | "high-contrast" | "light-sensitive";

const accents = ["gold", "blue", "purple", "sky", "green"];
const columnMarks = [Square, Triangle, Diamond, Circle, Check];
const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  return pointerCollisions.length ? pointerCollisions : closestCorners(args);
};

function TaskCard({ card, onDelete, onMove, columnOptions, currentColumnId, dragging = false }: {
  card: Card; onDelete?: (id: string) => void; onMove?: (cardId: string, columnId: string) => void;
  columnOptions?: Column[]; currentColumnId?: string; dragging?: boolean;
}) {
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({ id: card.id, disabled: dragging });
  const [moveOptionsOpen, setMoveOptionsOpen] = useState(false);
  const style = dragging ? undefined : { transform: CSS.Transform.toString(transform), transition };
  return (
    <article ref={dragging ? undefined : setNodeRef} {...(dragging ? {} : listeners)} style={style} className={`task-card${isDragging && !dragging ? " is-dragging" : ""}${dragging ? " task-preview" : ""}`} role="group" aria-roledescription="draggable card">
      <div className="task-topline"><span className="task-mark" aria-hidden="true" />{!dragging && <button className="task-delete" aria-label={`Delete card: ${card.title}`} type="button" onPointerDown={(event) => event.stopPropagation()} onClick={() => onDelete?.(card.id)}><Trash2 size={15} /><span>Delete</span></button>}</div>
      <h3>{card.title}</h3>
      {card.details && <p>{card.details}</p>}
      {!dragging && <>
        <button className="move-card-control" type="button" aria-label={`Move card: ${card.title}`} aria-expanded={moveOptionsOpen} aria-controls={`move-options-${card.id}`} onPointerDown={(event) => event.stopPropagation()} onClick={() => setMoveOptionsOpen((open) => !open)}><MoveRight size={15} /><span>Move</span></button>
        {moveOptionsOpen && <div className="move-card-options" id={`move-options-${card.id}`} role="group" aria-label={`Move ${card.title} to column`} onPointerDown={(event) => event.stopPropagation()}>
          <span>Move to:</span><div className="move-card-destinations">
            {(columnOptions ?? []).filter((column) => column.id !== currentColumnId).map((column) => <button key={column.id} type="button" aria-label={`Move ${card.title} to ${column.title}`} onClick={() => { onMove?.(card.id, column.id); setMoveOptionsOpen(false); }}>{column.title}</button>)}
          </div>
        </div>}
      </>}
    </article>
  );
}

function CardPreview({ card }: { card: Card }) {
  return <article className="task-card task-preview"><div className="task-topline"><span className="task-mark" aria-hidden="true" /></div><h3>{card.title}</h3>{card.details && <p>{card.details}</p>}</article>;
}

function ColumnView({ column, index, onRename, onAdd, onDelete, onMove, columnOptions }: {
  column: Column; index: number; onRename: (id: string, title: string) => void;
  onAdd: (id: string, title: string, details: string) => void; onDelete: (id: string) => void;
  onMove: (cardId: string, columnId: string) => void; columnOptions: Column[];
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(column.title);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const ColumnMark = columnMarks[index];

  const commitName = () => {
    const trimmed = name.trim();
    if (trimmed) onRename(column.id, trimmed);
    else setName(column.title);
    setEditing(false);
  };
  const submitCard = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd(column.id, title.trim(), details.trim());
    setTitle(""); setDetails(""); setAdding(false);
  };

  return (
    <section className={`column column-${accents[index]}${isOver ? " column-over" : ""}`} ref={setNodeRef} aria-label={`${column.title} column`}>
      <header className="column-heading">
        <span className="column-marker" aria-hidden="true"><span className="column-dot" /><ColumnMark size={12} strokeWidth={2.5} /></span>
        {editing ? <input className="rename-input" aria-label={`Rename ${column.title}`} value={name} autoFocus onChange={(event) => setName(event.target.value)} onBlur={commitName} onKeyDown={(event) => { if (event.key === "Enter") commitName(); if (event.key === "Escape") { setName(column.title); setEditing(false); } }} /> : <button className="column-name" type="button" aria-label={`Rename ${column.title}`} title="Rename column" onClick={() => { setName(column.title); setEditing(true); }}>{column.title}</button>}
        <span className="column-count">{column.cards.length}</span>
      </header>
      <SortableContext items={column.cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div className="card-stack">
          {column.cards.map((card) => <TaskCard key={card.id} card={card} onDelete={onDelete} onMove={onMove} columnOptions={columnOptions} currentColumnId={column.id} />)}
          {column.cards.length === 0 && <div className="empty-hint">Drop a card here</div>}
        </div>
      </SortableContext>
      {adding ? <form className="add-form" onSubmit={submitCard}>
        <input autoFocus aria-label="Card title" placeholder="Give this card a title…" value={title} onChange={(event) => setTitle(event.target.value)} />
        <textarea aria-label="Card details" placeholder="Add a few details (optional)" rows={3} value={details} onChange={(event) => setDetails(event.target.value)} />
        <div className="form-actions"><button className="button-primary" type="submit" disabled={!title.trim()}>Add card <Check size={14} /></button><button className="icon-button" type="button" aria-label="Cancel adding card" onClick={() => setAdding(false)}><X size={16} /></button></div>
      </form> : <button className="add-card" type="button" onClick={() => setAdding(true)}><Plus size={16} /> Add a card</button>}
    </section>
  );
}

export default function KanbanBoard() {
  const [columns, setColumns] = useState(initialColumns);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [theme, setTheme] = useState<DisplayTheme>("astigmatism");
  const [colorBlindSafe, setColorBlindSafe] = useState(false);
  const [largerTextAndLayout, setLargerTextAndLayout] = useState(false);
  const [compactLayout, setCompactLayout] = useState(false);
  const [textSize, setTextSize] = useState(100);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [manuallyReduceMotion, setManuallyReduceMotion] = useState(false);
  const displayRef = useRef<HTMLDivElement>(null);
  const displayTriggerRef = useRef<HTMLButtonElement>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty("--text-scale", String(textSize / 100));
  }, [textSize]);
  useEffect(() => () => { document.documentElement.style.removeProperty("--text-scale"); }, []);
  useEffect(() => {
    if (!displayOpen) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !displayRef.current?.contains(event.target)) {
        setDisplayOpen(false);
      }
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDisplayOpen(false);
        displayTriggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [displayOpen]);
  const handleDragStart = ({ active }: DragStartEvent) => setActiveCard(columns.flatMap((column) => column.cards).find((card) => card.id === active.id) ?? null);
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveCard(null);
    if (!over) return;
    const target = columns.find((column) => column.id === over.id) ?? columns.find((column) => column.cards.some((card) => card.id === over.id));
    if (!target) return;
    const index = target.cards.findIndex((card) => card.id === over.id);
    setColumns((current) => moveCard(current, String(active.id), target.id, index < 0 ? undefined : index));
  };
  const rename = (id: string, title: string) => setColumns((current) => current.map((column) => column.id === id ? { ...column, title } : column));
  const add = (id: string, title: string, details: string) => setColumns((current) => current.map((column) => column.id === id ? { ...column, cards: [...column.cards, { id: crypto.randomUUID(), title, details }] } : column));
  const remove = (id: string) => setColumns((current) => current.map((column) => ({ ...column, cards: column.cards.filter((card) => card.id !== id) })));
  const moveToColumn = (cardId: string, columnId: string) => setColumns((current) => moveCard(current, cardId, columnId));
  const reduceMotion = prefersReducedMotion || manuallyReduceMotion;
  const motionClass = manuallyReduceMotion ? " reduce-motion" : "";
  const displayClasses = [
    "app-shell",
    `theme-${theme}`,
    colorBlindSafe ? "color-blind-safe" : "",
    largerTextAndLayout ? "larger-text-layout" : "",
    compactLayout ? "compact-layout" : "",
    motionClass.trim(),
  ].filter(Boolean).join(" ");
  return <main className={displayClasses} id="board">
      <header className="topbar"><a className="brand" href="#board"><span className="brand-icon"><i /><i /><i /><i /></span><span>Momentum<span className="brand-period">.</span></span></a><div className="display-control" ref={displayRef}><button ref={displayTriggerRef} className="display-trigger" type="button" aria-label="Display" aria-haspopup="dialog" aria-expanded={displayOpen} aria-controls="display-settings" onClick={() => setDisplayOpen((open) => !open)}><Eye size={18} /><span>Display</span></button>{displayOpen && <div className="display-popover" id="display-settings" role="dialog" aria-label="Display settings">
        <fieldset className="display-section theme-options"><legend>Theme</legend>
          {([["default", "Default"], ["astigmatism", "Astigmatism"], ["high-contrast", "High contrast"], ["light-sensitive", "Light sensitive (dim)"]] as const).map(([value, label]) => <label className="theme-option" key={value}><input type="radio" name="display-theme" value={value} checked={theme === value} onChange={() => setTheme(value)} /><span>{label}</span></label>)}
        </fieldset>
        <div className="display-section display-toggles"><h2>Toggles</h2>
          <label className="display-toggle"><span>Colour-blind safe</span><input type="checkbox" role="switch" aria-label="Colour-blind safe" checked={colorBlindSafe} onChange={(event) => setColorBlindSafe(event.target.checked)} /></label>
          <label className="display-toggle"><span>Larger text and layout</span><input type="checkbox" role="switch" aria-label="Larger text and layout" checked={largerTextAndLayout} onChange={(event) => setLargerTextAndLayout(event.target.checked)} /></label>
          <label className="display-toggle"><span>Compact layout</span><input type="checkbox" role="switch" aria-label="Compact layout" checked={compactLayout} onChange={(event) => setCompactLayout(event.target.checked)} /></label>
          <label className="display-toggle"><span>Reduce motion</span><input type="checkbox" role="switch" aria-label="Reduce motion" checked={reduceMotion} disabled={prefersReducedMotion} title={prefersReducedMotion ? "Reduced motion is enabled by your system" : undefined} onChange={() => setManuallyReduceMotion((current) => !current)} /></label>
        </div>
        <div className="display-section text-size-setting"><label htmlFor="text-size"><span>Text size</span><output htmlFor="text-size">{textSize}%</output></label><input id="text-size" type="range" min="100" max="400" step="10" value={textSize} onChange={(event) => setTextSize(Number(event.target.value))} /><div className="slider-limits"><span>100%</span><span>400%</span></div></div>
      </div>}</div></header>
      <section className="board-content">
        <div className="board-intro"><div className="eyebrow"><span className="eyebrow-line" /> KANBAN BOARD</div><h1>Product roadmap</h1></div>
        <DndContext id="kanban-board" sensors={sensors} collisionDetection={collisionDetection} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => setActiveCard(null)}>
          <div className="board-scroll" aria-label="Product roadmap board">
            {columns.map((column, index) => <ColumnView key={column.id} column={column} index={index} onRename={rename} onAdd={add} onDelete={remove} onMove={moveToColumn} columnOptions={columns} />)}
          </div>
          <DragOverlay dropAnimation={null}>{activeCard ? <CardPreview card={activeCard} /> : null}</DragOverlay>
        </DndContext>
      </section>
  </main>;
}
