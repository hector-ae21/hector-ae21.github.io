import type { Confirmable, SyllabusEntry, SyllabusUnitId } from "../types/content";

export const syllabusUnits: readonly SyllabusUnitId[] = ["studied", "researched", "taught"];

export const syllabus: readonly SyllabusEntry[] = [
  { id: "degree", unit: "studied", confirmed: true },
  { id: "masters", unit: "studied", confirmed: true },
  { id: "iso27001", unit: "studied", confirmed: true },
  { id: "ismsForum", unit: "studied", confirmed: true },
  { id: "citican", unit: "researched", confirmed: true },
  { id: "phd", unit: "researched", confirmed: true },
  {
    id: "cyberintelligence",
    unit: "taught",
    confirmed: true,
    links: [
      { label: "CIBINT", url: "https://github.com/hector-ae21/CIBINT" },
      { label: "26-27-CIBINT", url: "https://github.com/hector-ae21/26-27-CIBINT" },
    ],
  },
];

export const portrait: Confirmable = { confirmed: true };
