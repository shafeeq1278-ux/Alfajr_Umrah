import type { DetailKind } from "@/lib/types";

const PATHS: Record<DetailKind, string> = {
  hotel: "M3 19V6M3 16h18M21 19v-5a3 3 0 0 0-3-3h-7v5M7 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  flight: "M10.5 13.5 3 11l1.6-1.6 7 .4L16 5.400c1-1 2.600-1.400 3.300-.7s.3 2.300-.7 3.300l-4.400 4.400.4 7L13 21l-2.500-7.500zM10.500 13.500 7 17M4.500 16.500l3 3",
  visa: "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 13.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M8.500 10h7M9 17.500h6",
  transport: "M5 17H3.500V7a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v10H19M9 17h6M3.500 12h17M9 5v7M15 5v7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  meals: "M3 12h18a9 9 0 0 1-5.500 8h-7A9 9 0 0 1 3 12zM9 8.500c-1-1.200 1-2.300 0-3.500M13 8.500c-1-1.200 1-2.300 0-3.500",
  ziyarah: "M5 21v-7c0-3.500 4-4.500 7-8 3 3.500 7 4.500 7 8v7M3 21h18M12 6V3M10 21v-4a2 2 0 0 1 4 0v4",
  guide: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M18 20V5M18 5l4 2-4 2",
  insurance: "M12 3l7.500 3v5.500c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V6zM12 8.500v7M8.500 12h7",
};

export const DETAILS: { kind: DetailKind; label: string }[] = [
  { kind: "hotel", label: "Accommodation" },
  { kind: "flight", label: "Flight ticket" },
  { kind: "visa", label: "Visa" },
  { kind: "transport", label: "Transport" },
  { kind: "meals", label: "Meals" },
  { kind: "ziyarah", label: "Ziyarah visits" },
  { kind: "guide", label: "Group leader" },
  { kind: "insurance", label: "Insurance" },
];

export const Icon = ({ kind }: { kind: DetailKind }) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[kind]} /></svg>
);
