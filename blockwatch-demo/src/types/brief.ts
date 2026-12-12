export type Language = "en" | "es";

export type CommentStance = "concern" | "support" | "question";
export type CommentTone = "neighbor" | "concise" | "detailed";

export interface SourceLink {
  title: string;
  url: string;
}

export interface GlossaryItem {
  term: string;
  plain_english: string;
  plain_spanish?: string;
}

export interface CardSpanish {
  title?: string;
  category?: string;
  whats_happening?: string;
  why_it_matters?: string;
  how_to_act?: string;
}

export interface CivicCard {
  id: string;
  title: string;
  category?: string;
  whats_happening: string;
  why_it_matters: string;
  deadline: string;
  how_to_act: string;
  council_member: string;
  council_email?: string;
  project_number: string;
  sources: SourceLink[];
  glossary?: GlossaryItem[];
  es?: CardSpanish;
}

export interface BlockWatchBrief {
  neighborhood: string;
  address?: string;
  district?: string;
  council_member?: string;
  council_email?: string;
  generated_at?: string;
  mode?: "cached" | "live";
  cards: CivicCard[];
}

export interface DraftedComment {
  to: string;
  subject: string;
  body: string;
}
