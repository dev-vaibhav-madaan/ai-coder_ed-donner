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
  { id: "backlog", title: "Backlog", cards: [
    { id: "card-1", title: "Map the customer journey", details: "Identify the moments that matter from first visit to first value." },
    { id: "card-2", title: "Explore new audiences", details: "Gather a few fresh perspectives from the people we serve." },
  ] },
  { id: "todo", title: "To do", cards: [
    { id: "card-3", title: "Shape the launch story", details: "Bring the product promise and key milestones together." },
    { id: "card-4", title: "Refine the product brief", details: "Align on the outcomes we want this release to create." },
  ] },
  { id: "progress", title: "In progress", cards: [
    { id: "card-5", title: "Build the new dashboard", details: "Turn the first-run experience into a clear next step." },
    { id: "card-6", title: "Review visual direction", details: "Gather feedback on the latest concepts and components." },
  ] },
  { id: "review", title: "In review", cards: [
    { id: "card-7", title: "Test onboarding flow", details: "Walk through sign up and setup on desktop and mobile." },
  ] },
  { id: "done", title: "Done", cards: [
    { id: "card-8", title: "Set up the workspace", details: "Bring the project essentials into one shared place." },
    { id: "card-9", title: "Agree on success metrics", details: "Choose a small set of signals to keep the team focused." },
  ] },
];

export function moveCard(columns: Column[], cardId: string, targetColumnId: string, targetIndex?: number): Column[] {
  const sourceColumn = columns.find((column) => column.cards.some((card) => card.id === cardId));
  const targetColumn = columns.find((column) => column.id === targetColumnId);
  if (!sourceColumn || !targetColumn) return columns;

  const sourceIndex = sourceColumn.cards.findIndex((card) => card.id === cardId);
  const card = sourceColumn.cards[sourceIndex];
  if (!card) return columns;

  const next = columns.map((column) => ({ ...column, cards: [...column.cards] }));
  const source = next.find((column) => column.id === sourceColumn.id)!;
  const target = next.find((column) => column.id === targetColumnId)!;
  source.cards.splice(sourceIndex, 1);
  const index = targetIndex ?? target.cards.length;
  target.cards.splice(Math.max(0, Math.min(index, target.cards.length)), 0, card);
  return next;
}
