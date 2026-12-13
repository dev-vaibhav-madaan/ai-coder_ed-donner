"use client";

import { useState } from "react";
import {
  closestCorners,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  useDroppable,
  useSensors,
  useSensor,
  PointerSensor,
  KeyboardSensor,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus, Trash2, X } from "lucide-react";
import { Card, Column, initialColumns, moveCard } from "@/lib/board";

function SortableCard({
  card,
  onDelete,
}: {
  card: Card;
  onDelete: (cardId: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group rounded-xl border border-[#e5e8ee] bg-white p-4 shadow-[0_3px_12px_rgba(3,33,71,0.06)] ${
        isDragging ? "opacity-35" : ""
      }`}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] font-semibold leading-5 text-[#032147]">
          {card.title}
        </h3>
        <button
          type="button"
          aria-label={`Delete ${card.title}`}
          onClick={(event) => {
            event.stopPropagation();
            onDelete(card.id);
          }}
          className="mt-[-2px] shrink-0 rounded-md p-1 text-[#888888] opacity-0 transition hover:bg-[#f3f4f6] hover:text-[#753991] group-hover:opacity-100 focus:opacity-100"
        >
          <Trash2 size={15} />
        </button>
      </div>
      <p className="mt-2 text-xs leading-5 text-[#888888]">{card.details}</p>
    </article>
  );
}

function CardPreview({ card }: { card: Card }) {
  return (
    <article className="w-[260px] rounded-xl border border-[#209dd7]/30 bg-white p-4 shadow-xl">
      <h3 className="text-[15px] font-semibold leading-5 text-[#032147]">
        {card.title}
      </h3>
      <p className="mt-2 text-xs leading-5 text-[#888888]">{card.details}</p>
    </article>
  );
}

function BoardColumn({
  column,
  onRename,
  onDeleteCard,
  onAddCard,
}: {
  column: Column;
  onRename: (columnId: string, title: string) => void;
  onDeleteCard: (cardId: string) => void;
  onAddCard: (columnId: string, title: string, details: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [cardTitle, setCardTitle] = useState("");
  const [cardDetails, setCardDetails] = useState("");
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  const saveTitle = () => {
    const nextTitle = title.trim();
    if (nextTitle) onRename(column.id, nextTitle);
    else setTitle(column.title);
    setIsEditing(false);
  };

  const addCard = () => {
    if (!cardTitle.trim()) return;
    onAddCard(column.id, cardTitle.trim(), cardDetails.trim());
    setCardTitle("");
    setCardDetails("");
    setIsAdding(false);
  };

  return (
    <section
      ref={setNodeRef}
      className={`flex h-fit min-h-[520px] w-[280px] shrink-0 flex-col rounded-2xl border p-3 transition-colors ${
        isOver
          ? "border-[#209dd7] bg-[#edf8fd]"
          : "border-[#edf0f4] bg-[#f7f8fa]"
      }`}
      aria-label={`${column.title} column`}
    >
      <div className="flex h-11 items-center justify-between px-1">
        {isEditing ? (
          <input
            autoFocus
            aria-label={`Rename ${column.title}`}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onBlur={saveTitle}
            onKeyDown={(event) => {
              if (event.key === "Enter") saveTitle();
              if (event.key === "Escape") {
                setTitle(column.title);
                setIsEditing(false);
              }
            }}
            className="min-w-0 w-[190px] rounded-md border border-[#209dd7] bg-white px-2 py-1 text-sm font-bold text-[#032147] outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-md px-1 text-left text-sm font-bold text-[#032147] hover:text-[#209dd7]"
            title="Rename column"
          >
            {column.title}
          </button>
        )}
        <span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-[#888888] shadow-sm">
          {column.cards.length}
        </span>
      </div>

      <SortableContext
        items={column.cards.map((card) => card.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-1 flex-col gap-2">
          {column.cards.map((card) => (
            <SortableCard key={card.id} card={card} onDelete={onDeleteCard} />
          ))}
        </div>
      </SortableContext>

      {isAdding ? (
        <div className="mt-3 rounded-xl border border-[#209dd7]/30 bg-white p-3 shadow-sm">
          <input
            autoFocus
            aria-label="Card title"
            value={cardTitle}
            onChange={(event) => setCardTitle(event.target.value)}
            placeholder="Card title"
            className="w-full rounded-lg border border-[#dfe3ea] px-3 py-2 text-sm font-semibold text-[#032147] outline-none focus:border-[#209dd7]"
          />
          <textarea
            aria-label="Card details"
            value={cardDetails}
            onChange={(event) => setCardDetails(event.target.value)}
            placeholder="Details"
            rows={3}
            className="mt-2 w-full resize-none rounded-lg border border-[#dfe3ea] px-3 py-2 text-sm text-[#032147] outline-none focus:border-[#209dd7]"
          />
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={addCard}
              className="rounded-lg bg-[#753991] px-3 py-2 text-xs font-bold text-white hover:bg-[#632a7a]"
            >
              Add card
            </button>
            <button
              type="button"
              aria-label="Cancel adding card"
              onClick={() => setIsAdding(false)}
              className="rounded-lg p-2 text-[#888888] hover:bg-[#f3f4f6]"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="mt-3 flex h-10 items-center justify-center gap-2 rounded-xl border border-dashed border-[#cfd5df] text-xs font-bold text-[#888888] transition hover:border-[#753991] hover:text-[#753991]"
        >
          <Plus size={15} />
          Add card
        </button>
      )}
    </section>
  );
}

export default function KanbanBoard() {
  const [columns, setColumns] = useState(initialColumns);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragStart = ({ active }: DragStartEvent) => {
    const card = columns
      .flatMap((column) => column.cards)
      .find((item) => item.id === active.id);
    setActiveCard(card ?? null);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveCard(null);
    if (!over) return;

    const targetColumn =
      columns.find((column) => column.id === over.id) ??
      columns.find((column) => column.cards.some((card) => card.id === over.id));
    if (!targetColumn) return;

    const targetCardIndex = targetColumn.cards.findIndex(
      (card) => card.id === over.id,
    );
    setColumns((current) =>
      moveCard(
        current,
        String(active.id),
        targetColumn.id,
        targetCardIndex >= 0 ? targetCardIndex : undefined,
      ),
    );
  };

  const renameColumn = (columnId: string, title: string) => {
    setColumns((current) =>
      current.map((column) =>
        column.id === columnId ? { ...column, title } : column,
      ),
    );
  };

  const deleteCard = (cardId: string) => {
    setColumns((current) =>
      current.map((column) => ({
        ...column,
        cards: column.cards.filter((card) => card.id !== cardId),
      })),
    );
  };

  const addCard = (columnId: string, title: string, details: string) => {
    const card = {
      id: `card-${crypto.randomUUID()}`,
      title,
      details: details || "No details added",
    };
    setColumns((current) =>
      current.map((column) =>
        column.id === columnId
          ? { ...column, cards: [...column.cards, card] }
          : column,
      ),
    );
  };

  return (
    <main className="flex min-h-screen flex-col bg-[#fdfdfd]">
      <header className="border-b border-[#edf0f4] bg-white px-6 py-5">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 grid-cols-2 gap-1 rounded-lg bg-[#032147] p-2">
              <span className="rounded-sm bg-[#ecad0a]" />
              <span className="rounded-sm bg-[#209dd7]" />
              <span className="rounded-sm bg-[#753991]" />
              <span className="rounded-sm bg-white" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#888888]">
                Project
              </p>
              <h1 className="text-lg font-bold text-[#032147]">Momentum</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#ecad0a]" />
            <span className="text-xs font-semibold text-[#888888]">Board</span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1480px] flex-1 flex-col px-6 pb-8 pt-7">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#209dd7]">
            Kanban board
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#032147]">
            Product roadmap
          </h2>
        </div>

        <DndContext
          id="kanban-board"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="board-scroll flex gap-4 overflow-x-auto pb-5">
            {columns.map((column) => (
              <BoardColumn
                key={column.id}
                column={column}
                onRename={renameColumn}
                onDeleteCard={deleteCard}
                onAddCard={addCard}
              />
            ))}
          </div>
          <DragOverlay>
            {activeCard ? <CardPreview card={activeCard} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </main>
  );
}
