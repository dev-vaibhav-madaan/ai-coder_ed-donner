"use client";

import { useEffect, useRef, useState } from "react";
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
import {
  Circle,
  CircleDashed,
  CircleDot,
  Eye,
  Plus,
  SquareCheckBig,
  Trash2,
  Triangle,
  X,
  type LucideIcon,
} from "lucide-react";
import { Card, Column, initialColumns, moveCard } from "@/lib/board";

type DisplayTheme = "default" | "astigmatism" | "high-contrast" | "light-sensitive";

const columnMarkers: Record<
  string,
  { icon: LucideIcon; regularColor: string; colorBlindColor: string }
> = {
  backlog: {
    icon: CircleDashed,
    regularColor: "#ecad0a",
    colorBlindColor: "#E69F00",
  },
  todo: {
    icon: Circle,
    regularColor: "#209dd7",
    colorBlindColor: "#56B4E9",
  },
  progress: {
    icon: CircleDot,
    regularColor: "#753991",
    colorBlindColor: "#009E73",
  },
  review: {
    icon: Triangle,
    regularColor: "#888888",
    colorBlindColor: "#D55E00",
  },
  done: {
    icon: SquareCheckBig,
    regularColor: "#032147",
    colorBlindColor: "#0072B2",
  },
};

function SortableCard({
  card,
  onDelete,
  reduceMotion,
}: {
  card: Card;
  onDelete: (cardId: string) => void;
  reduceMotion: boolean;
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
      style={{
        transform: CSS.Transform.toString(transform),
        transition: reduceMotion ? "none" : transition,
      }}
      className={`card-surface group rounded-xl border p-4 shadow-[0.1875rem_0.75rem_0.75rem_rgba(3,33,71,0.06)] ${
        isDragging ? "opacity-35" : ""
      }`}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="card-title text-[0.9375rem] font-semibold leading-5">
          {card.title}
        </h3>
        <button
          type="button"
          aria-label={`Delete ${card.title}`}
          onClick={(event) => {
            event.stopPropagation();
            onDelete(card.id);
          }}
          onPointerDown={(event) => event.stopPropagation()}
          className="surface-hover muted-text flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-md px-2 text-sm font-semibold transition hover:text-[var(--accent-purple)]"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>
      <p className="card-detail mt-2 text-xs">{card.details}</p>
    </article>
  );
}

function CardPreview({ card }: { card: Card }) {
  return (
    <article className="card-surface w-[16.25rem] rounded-xl border border-[var(--accent-blue)]/30 p-4 shadow-xl">
      <h3 className="card-title text-[0.9375rem] font-semibold leading-5">
        {card.title}
      </h3>
      <p className="card-detail mt-2 text-xs">{card.details}</p>
    </article>
  );
}

function BoardColumn({
  column,
  onRename,
  onDeleteCard,
  onAddCard,
  reduceMotion,
  colourBlindSafe,
}: {
  column: Column;
  onRename: (columnId: string, title: string) => void;
  onDeleteCard: (cardId: string) => void;
  onAddCard: (columnId: string, title: string, details: string) => void;
  reduceMotion: boolean;
  colourBlindSafe: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState(column.title);
  const [cardTitle, setCardTitle] = useState("");
  const [cardDetails, setCardDetails] = useState("");
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const marker = columnMarkers[column.id];
  const MarkerIcon = marker.icon;
  const markerColor = colourBlindSafe
    ? marker.colorBlindColor
    : marker.regularColor;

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
      className={`column-surface flex h-fit min-h-[32.5rem] min-w-0 w-full flex-col rounded-2xl border p-3 transition-colors ${
        isOver ? "column-over" : ""
      }`}
      aria-label={`${column.title} column`}
    >
      <div className="flex h-11 items-center justify-between px-1">
        <div className="flex min-w-0 items-center gap-2">
          <span className="column-marker flex shrink-0 items-center gap-1">
            <span
              data-testid={`column-dot-${column.id}`}
              className="column-status-dot h-3 w-3 rounded-full"
              style={{ backgroundColor: markerColor }}
              aria-hidden="true"
            />
            <MarkerIcon
              data-testid={`column-icon-${column.id}`}
              className="column-status-icon h-4 w-4"
              style={{ color: markerColor }}
              aria-hidden="true"
            />
          </span>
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
              className="surface-input min-h-11 min-w-0 w-[11.875rem] rounded-md border border-[var(--accent-blue)] px-2 py-1 text-sm font-bold outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="card-title min-h-11 rounded-md px-2 text-left text-sm font-bold hover:text-[var(--accent-blue)]"
              title="Rename column"
            >
              {column.title}
            </button>
          )}
        </div>
        <span className="surface-raised muted-text rounded-full px-2 py-1 text-xs font-semibold shadow-sm">
          {column.cards.length}
        </span>
      </div>

      <SortableContext
        items={column.cards.map((card) => card.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-1 flex-col gap-2">
          {column.cards.map((card) => (
            <SortableCard
              key={card.id}
              card={card}
              onDelete={onDeleteCard}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>
      </SortableContext>

      {isAdding ? (
        <div className="form-surface mt-3 rounded-xl border border-[var(--accent-blue)]/30 p-3 shadow-sm">
          <input
            autoFocus
            aria-label="Card title"
            value={cardTitle}
            onChange={(event) => setCardTitle(event.target.value)}
            placeholder="Card title"
            className="surface-input min-h-11 w-full rounded-lg border px-3 py-2 text-sm font-semibold outline-none focus:border-[var(--accent-blue)]"
          />
          <textarea
            aria-label="Card details"
            value={cardDetails}
            onChange={(event) => setCardDetails(event.target.value)}
            placeholder="Details"
            rows={3}
            className="surface-input mt-2 w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none focus:border-[var(--accent-blue)]"
          />
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={addCard}
              className="min-h-11 rounded-lg bg-[var(--accent-action)] px-3 py-2 text-sm font-bold text-[var(--accent-button-text)] hover:bg-[var(--accent-action-hover)]"
            >
              Add card
            </button>
            <button
              type="button"
              aria-label="Cancel adding card"
              onClick={() => setIsAdding(false)}
              className="surface-hover muted-text flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="muted-text mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] text-sm font-bold transition hover:border-[var(--accent-purple)] hover:text-[var(--accent-purple)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add card
        </button>
      )}
    </section>
  );
}

export default function KanbanBoard() {
  const [columns, setColumns] = useState(initialColumns);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [isDisplayOpen, setIsDisplayOpen] = useState(false);
  const [displayTheme, setDisplayTheme] =
    useState<DisplayTheme>("astigmatism");
  const [colourBlindSafe, setColourBlindSafe] = useState(false);
  const [largerText, setLargerText] = useState(false);
  const [textSize, setTextSize] = useState(100);
  const effectiveTextSize = Math.round(textSize * (largerText ? 1.2 : 1));
  const displayMenuRef = useRef<HTMLDivElement>(null);
  const displayTriggerRef = useRef<HTMLButtonElement>(null);
  const astigmatismThemeRef = useRef<HTMLInputElement>(null);
  const [systemPrefersReducedMotion, setSystemPrefersReducedMotion] =
    useState(false);
  const [reduceMotionOverride, setReduceMotionOverride] = useState<
    boolean | null
  >(null);
  const reduceMotion = reduceMotionOverride ?? systemPrefersReducedMotion;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () =>
      setSystemPrefersReducedMotion(preference.matches);

    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (reduceMotionOverride === false) {
      document.documentElement.dataset.motionOverride = "full";
    } else {
      delete document.documentElement.dataset.motionOverride;
    }
  }, [reduceMotionOverride]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--text-scale",
      String(effectiveTextSize / 100),
    );
  }, [effectiveTextSize]);

  useEffect(() => {
    if (!isDisplayOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !displayMenuRef.current?.contains(event.target)
      ) {
        setIsDisplayOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsDisplayOpen(false);
        displayTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    astigmatismThemeRef.current?.focus();
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDisplayOpen]);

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

  const selectTheme = (theme: DisplayTheme) => {
    setDisplayTheme(theme);
    if (theme === "default") {
      setColourBlindSafe(false);
      setLargerText(false);
      setTextSize(100);
      setReduceMotionOverride(null);
    }
  };

  return (
    <main
      className={`app-shell flex min-h-screen flex-col ${
        reduceMotion ? "reduce-motion" : ""
      } ${
        displayTheme === "default"
          ? "theme-default"
          : displayTheme === "high-contrast"
            ? "theme-high-contrast"
            : displayTheme === "light-sensitive"
              ? "theme-light-sensitive"
              : ""
      }`}
    >
      <header className="app-header border-b px-6 py-5">
        <div className="mx-auto flex max-w-[92.5rem] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 grid-cols-2 gap-1 rounded-lg bg-[var(--brand-surface)] p-2">
              <span className="rounded-sm bg-[var(--accent-yellow)]" />
              <span className="rounded-sm bg-[var(--accent-blue)]" />
              <span className="rounded-sm bg-[var(--accent-purple)]" />
              <span className="surface-raised rounded-sm" />
            </div>
            <div>
              <p className="muted-text text-[0.6875rem] font-bold uppercase tracking-[0.18em]">
                Project
              </p>
              <h1 className="card-title text-lg font-bold">Momentum</h1>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-[var(--accent-yellow)]" />
              <span className="muted-text text-xs font-semibold">Board</span>
            </div>
            <div ref={displayMenuRef} className="relative">
              <button
                ref={displayTriggerRef}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isDisplayOpen}
                aria-controls="display-popover"
                onClick={() => setIsDisplayOpen((open) => !open)}
                className="card-title flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <Eye className="h-5 w-5" aria-hidden="true" />
                Display
              </button>
              {isDisplayOpen && (
                <div
                  id="display-popover"
                  role="dialog"
                  aria-labelledby="display-heading"
                  className="display-popover absolute right-0 top-full z-50 mt-3 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border p-5 shadow-xl"
                >
                  <h2
                    id="display-heading"
                    className="card-title text-base font-bold"
                  >
                    Display settings
                  </h2>
                  <fieldset className="mt-4">
                    <legend className="card-title text-sm font-semibold">
                      Theme <span className="muted-text font-normal">(choose one)</span>
                    </legend>
                    <div className="mt-2 grid gap-1">
                      {(
                        [
                          ["default", "Default"],
                          ["astigmatism", "Astigmatism"],
                          ["high-contrast", "High contrast"],
                          ["light-sensitive", "Light sensitive (dim)"],
                        ] as const
                      ).map(([value, label]) => (
                        <label
                          key={value}
                          className="display-option flex cursor-pointer items-center gap-3 rounded-lg px-2 text-sm"
                        >
                          <input
                            ref={
                              value === "astigmatism"
                                ? astigmatismThemeRef
                                : undefined
                            }
                            type="radio"
                            name="display-theme"
                            value={value}
                            checked={displayTheme === value}
                            onChange={() => selectTheme(value)}
                            className="h-6 w-6 accent-[var(--accent-purple)]"
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="mt-4 border-t border-[var(--border)] pt-4">
                    <legend className="card-title text-sm font-semibold">
                      Toggles <span className="muted-text font-normal">(can combine)</span>
                    </legend>
                    <div className="mt-2 grid gap-1">
                      <label className="display-option flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 text-sm">
                        Colour-blind safe
                        <input
                          type="checkbox"
                          checked={colourBlindSafe}
                          onChange={(event) =>
                            setColourBlindSafe(event.target.checked)
                          }
                          className="h-6 w-6 accent-[var(--accent-purple)]"
                        />
                      </label>
                      <label className="display-option flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 text-sm">
                        Larger text and layout
                        <input
                          type="checkbox"
                          checked={largerText}
                          onChange={(event) => setLargerText(event.target.checked)}
                          className="h-6 w-6 accent-[var(--accent-purple)]"
                        />
                      </label>
                      <div className="display-option flex items-center justify-between gap-3 rounded-lg px-2 text-sm">
                        <span>Reduce motion</span>
                        <button
                          type="button"
                          role="switch"
                          aria-label="Reduce motion"
                          aria-checked={reduceMotion}
                          onClick={() =>
                            setReduceMotionOverride(!reduceMotion)
                          }
                          className="flex min-h-11 min-w-11 items-center justify-center"
                        >
                          <span
                            className={`motion-toggle-track flex h-5 w-9 items-center rounded-full p-0.5 ${
                            reduceMotion ? "is-checked" : ""
                            }`}
                          >
                            <span
                              className={`motion-toggle-knob h-4 w-4 rounded-full ${
                              reduceMotion ? "translate-x-4" : ""
                              }`}
                            />
                          </span>
                        </button>
                      </div>
                    </div>
                  </fieldset>

                  <div className="mt-4 border-t border-[var(--border)] pt-4">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="display-text-size"
                        className="card-title text-sm font-semibold"
                      >
                        Text size
                      </label>
                      <output
                        htmlFor="display-text-size"
                        className="muted-text text-xs font-semibold"
                      >
                        {effectiveTextSize}%
                      </output>
                    </div>
                    <input
                      id="display-text-size"
                      type="range"
                      min="100"
                      max="150"
                      step="5"
                      value={textSize}
                      onChange={(event) =>
                        setTextSize(Number(event.target.value))
                      }
                      className="mt-1 h-11 w-full accent-[var(--accent-purple)]"
                    />
                    <div className="muted-text flex justify-between text-[0.6875rem]">
                      <span>100%</span>
                      <span>150%</span>
                    </div>
                  </div>
                  <p className="muted-text mt-4 text-xs leading-5">
                    Additional visual adjustments will be added in follow-up steps.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[92.5rem] flex-1 flex-col px-6 pb-8 pt-7">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent-blue)]">
            Kanban board
          </p>
          <h2 className="card-title mt-1 text-2xl font-bold">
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
          <div className="board-scroll w-full pb-5">
            {columns.map((column) => (
              <BoardColumn
                key={column.id}
                column={column}
                onRename={renameColumn}
                onDeleteCard={deleteCard}
                onAddCard={addCard}
                reduceMotion={reduceMotion}
                colourBlindSafe={colourBlindSafe}
              />
            ))}
          </div>
          <DragOverlay dropAnimation={reduceMotion ? null : undefined}>
            {activeCard ? <CardPreview card={activeCard} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </main>
  );
}
