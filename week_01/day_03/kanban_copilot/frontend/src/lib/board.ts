export type Card = {
  id: string;
  title: string;
  details: string;
};

export type Column = {
  id: string;
  title: string;
  cards: Card[];
};

export const initialColumns: Column[] = [
  {
    id: "backlog",
    title: "Backlog",
    cards: [
      { id: "card-1", title: "Plan product launch", details: "Define the launch story and key milestones." },
      { id: "card-2", title: "Research competitors", details: "Review positioning, pricing, and core workflows." },
    ],
  },
  {
    id: "todo",
    title: "To do",
    cards: [
      { id: "card-3", title: "Create wireframes", details: "Explore the primary dashboard experience." },
      { id: "card-4", title: "Write project brief", details: "Capture goals, scope, and success metrics." },
    ],
  },
  {
    id: "progress",
    title: "In progress",
    cards: [
      { id: "card-5", title: "Build landing page", details: "Implement the responsive marketing page." },
    ],
  },
  {
    id: "review",
    title: "Review",
    cards: [
      { id: "card-6", title: "QA onboarding flow", details: "Test signup and profile setup across devices." },
    ],
  },
  {
    id: "done",
    title: "Done",
    cards: [
      { id: "card-7", title: "Set up analytics", details: "Configure the dashboard event taxonomy." },
      { id: "card-8", title: "Brand foundations", details: "Approve the core palette and typography." },
    ],
  },
];

export function moveCard(
  columns: Column[],
  cardId: string,
  targetColumnId: string,
  targetIndex?: number,
): Column[] {
  const sourceColumn = columns.find((column) =>
    column.cards.some((card) => card.id === cardId),
  );
  if (!sourceColumn) return columns;

  const card = sourceColumn.cards.find((item) => item.id === cardId);
  if (!card) return columns;

  if (sourceColumn.id === targetColumnId) {
    return columns.map((column) => {
      if (column.id !== targetColumnId) return column;
      const cards = column.cards.filter((item) => item.id !== cardId);
      const index =
        targetIndex === undefined
          ? cards.length
          : Math.max(0, Math.min(targetIndex, cards.length));
      cards.splice(index, 0, card);
      return { ...column, cards };
    });
  }

  return columns.map((column) => {
    if (column.id === sourceColumn.id) {
      return {
        ...column,
        cards: column.cards.filter((item) => item.id !== cardId),
      };
    }
    if (column.id === targetColumnId) {
      const cards = [...column.cards];
      const index =
        targetIndex === undefined
          ? cards.length
          : Math.max(0, Math.min(targetIndex, cards.length));
      cards.splice(index, 0, card);
      return { ...column, cards };
    }
    return column;
  });
}
