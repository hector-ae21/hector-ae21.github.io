import type { Locale } from "../types/content";
import type { Dictionary } from "../types/dictionary";
import { en } from "./en";
import { es } from "./es";

export const dictionaries: Record<Locale, Dictionary> = { en, es };
