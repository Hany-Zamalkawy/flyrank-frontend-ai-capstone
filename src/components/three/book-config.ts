export interface BookEditionPreset {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  year: string;
}

export interface BookColorOption {
  id: string;
  label: string;
  hex: string;
  accentHex: string;
}

export type MaterialFinishId = "matte" | "satin" | "metallic";

export interface MaterialFinishOption {
  id: MaterialFinishId;
  label: string;
  roughness: number;
  metalness: number;
}

export const BOOK_EDITIONS: readonly BookEditionPreset[] = [
  {
    id: "clean-code",
    title: "Clean Code",
    subtitle: "Handbook of Agile Software Craft",
    author: "Robert C. Martin",
    year: "2008",
  },
  {
    id: "design-systems",
    title: "Design Systems",
    subtitle: "Accessible UI at Scale",
    author: "BookShelf Edition",
    year: "2026",
  },
  {
    id: "ai-engineering",
    title: "AI Engineering",
    subtitle: "Streaming UI & Structured Tools",
    author: "FlyRank Capstone",
    year: "2026",
  },
];

export const BOOK_COLORS: readonly BookColorOption[] = [
  { id: "indigo", label: "Indigo", hex: "#3730a3", accentHex: "#a5b4fc" },
  { id: "emerald", label: "Emerald", hex: "#065f46", accentHex: "#6ee7b7" },
  { id: "slate", label: "Charcoal", hex: "#1e293b", accentHex: "#94a3b8" },
  { id: "amber", label: "Burgundy", hex: "#7c2d12", accentHex: "#fdba74" },
  { id: "rose", label: "Plum", hex: "#881337", accentHex: "#fda4af" },
];

export const MATERIAL_FINISHES: readonly MaterialFinishOption[] = [
  { id: "matte", label: "Matte Cloth", roughness: 0.88, metalness: 0.05 },
  { id: "satin", label: "Satin Cover", roughness: 0.45, metalness: 0.18 },
  { id: "metallic", label: "Foil Metallic", roughness: 0.25, metalness: 0.65 },
];

export interface BookViewerState {
  editionId: string;
  colorId: string;
  finishId: MaterialFinishId;
  isOpen: boolean;
  wireframe: boolean;
  autoRotate: boolean;
}

export const DEFAULT_VIEWER_STATE: BookViewerState = {
  editionId: "ai-engineering",
  colorId: "indigo",
  finishId: "satin",
  isOpen: false,
  wireframe: false,
  autoRotate: true,
};

export function resolveEdition(id: string): BookEditionPreset {
  return BOOK_EDITIONS.find((item) => item.id === id) ?? BOOK_EDITIONS[0]!;
}

export function resolveColor(id: string): BookColorOption {
  return BOOK_COLORS.find((item) => item.id === id) ?? BOOK_COLORS[0]!;
}

export function resolveFinish(id: MaterialFinishId): MaterialFinishOption {
  return (
    MATERIAL_FINISHES.find((item) => item.id === id) ?? MATERIAL_FINISHES[1]!
  );
}
