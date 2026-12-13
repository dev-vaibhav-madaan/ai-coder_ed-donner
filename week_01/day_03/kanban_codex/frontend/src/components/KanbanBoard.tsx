"use client";

import { FormEvent, useState } from "react";
import {
  closestCorners, DndContext, DragEndEvent, DragOverlay, DragStartEvent, pointerWithin,
  PointerSensor, useDroppable, useSensor, useSensors,
} from "@dnd-kit/core";
import type { CollisionDetection } from "@dnd-kit/core";
import {
  SortableContext, useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, Plus, Trash2, X } from "lucide-react";
import { Card, Column, initialColumns, moveCard } from "@/lib/board";

const accents = ["gold", "blue", "purple", "sky", "green"];
const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  return pointerCollisions.length ? pointerCollisions : closestCorners(args);
};

function TaskCard({ card, onDelete, dragging = false }: { card: Card; onDelete?: (id: string) => void; dragging?: boolean }) {
  const sortable = useSortable({ id: card.id, disabled: dragging });
  const style = dragging ? undefined : { transform: CSS.Transform.toString(sortable.transform), transition: sortable.transition };
  return (
    <article ref={dragging ? undefined : sortable.setNodeRef} style={style} className={`task-card${sortable.isDragging && !dragging ? " is-dragging" : ""}${dragging ? " task-preview" : ""}`} role="group" aria-roledescription="draggable card" {...(!dragging ? sortable.listeners : {})}>
      <div className="task-topline"><span className="task-mark" aria-hidden="true" /><button className="task-delete" aria-label={`Delete ${card.title}`} type="button" onPointerDown={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()} onClick={() => onDelete?.(card.id)}><Trash2 size={15} /></button></div>
      <h3>{card.title}</h3>
      {card.details && <p>{card.details}</p>}
    </article>
  );
}

function CardPreview({ card }: { card: Card }) {
  return <article className="task-card task-preview"><div className="task-topline"><span className="task-mark" aria-hidden="true" /></div><h3>{card.title}</h3>{card.details && <p>{card.details}</p>}</article>;
}

function ColumnView({ column, index, onRename, onAdd, onDelete }: {
  column: Column; index: number; onRename: (id: string, title: string) => void;
  onAdd: (id: string, title: string, details: string) => void; onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(column.title);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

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
        <span className="column-dot" aria-hidden="true" />
        {editing ? <input className="rename-input" aria-label={`Rename ${column.title}`} value={name} autoFocus onChange={(event) => setName(event.target.value)} onBlur={commitName} onKeyDown={(event) => { if (event.key === "Enter") commitName(); if (event.key === "Escape") { setName(column.title); setEditing(false); } }} /> : <button className="column-name" type="button" aria-label={`Rename ${column.title}`} title="Rename column" onClick={() => { setName(column.title); setEditing(true); }}>{column.title}</button>}
        <span className="column-count">{column.cards.length}</span>
      </header>
      <SortableContext items={column.cards.map((card) => card.id)} strategy={verticalListSortingStrategy}>
        <div className="card-stack">
          {column.cards.map((card) => <TaskCard key={card.id} card={card} onDelete={onDelete} />)}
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
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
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
  return <main className="app-shell" id="board">
      <header className="topbar"><a className="brand" href="#board"><span className="brand-icon"><i /><i /><i /><i /></span><span>Momentum<span className="brand-period">.</span></span></a></header>
      <section className="board-content">
        <div className="board-intro"><div className="eyebrow"><span className="eyebrow-line" /> KANBAN BOARD</div><h1>Product roadmap</h1></div>
        <DndContext id="kanban-board" sensors={sensors} collisionDetection={collisionDetection} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={() => setActiveCard(null)}>
          <div className="board-scroll" aria-label="Product roadmap board">
            {columns.map((column, index) => <ColumnView key={column.id} column={column} index={index} onRename={rename} onAdd={add} onDelete={remove} />)}
          </div>
          <DragOverlay dropAnimation={null}>{activeCard ? <CardPreview card={activeCard} /> : null}</DragOverlay>
        </DndContext>
      </section>
  </main>;
}
