import type { Language } from "@/types/brief";

export const UI_COPY: Record<
  Language,
  {
    skipToContent: string;
    heroHeadline: string;
    heroSubtext: string;
    addressLabel: string;
    addressPlaceholder: string;
    checkBtn: string;
    checkingBtn: string;
    quickPickLabel: string;
    menuBtn: string;
    textSizeLabel: string;
    textStandard: string;
    textLarge: string;
    highContrastLabel: string;
    allSourcesAction: string;
    dataSourceLabel: string;
    savedDemoLabel: string;
    liveSearchLabel: string;
    showingUpdatesFor: (count: number, neighborhood: string) => string;
    councilRepLabel: string;
    allCategories: string;
    whatsHappening: string;
    whyItMatters: string;
    writeCommentBtn: string;
    moreMenuBtn: string;
    viewSourcesItem: (n: number) => string;
    explainTermsItem: (n: number) => string;
    copySummaryItem: string;
    summaryCopied: string;
    closeLabel: string;
    draftDrawerTitle: string;
    sourcesDrawerTitle: string;
    toLabel: string;
    stanceLabel: string;
    stanceConcern: string;
    stanceSupport: string;
    stanceQuestion: string;
    customizeToneBtn: string;
    toneLabel: string;
    toneNeighbor: string;
    toneConcise: string;
    toneDetailed: string;
    subjectLabel: string;
    messageLabel: string;
    updatingDraft: string;
    copyEmailBtn: string;
    copiedEmailBtn: string;
    openMailBtn: string;
    sourcesIntro: string;
    allBriefSources: string;
    selectedCardSources: string;
    duePrefix: string;
    daysLeft: (n: number) => string;
    dueToday: string;
    pastDue: string;
    ongoingLabel: string;
    plainLanguageLabel: string;
    closeTermsBtn: string;
  }
> = {
  en: {
    skipToContent: "Skip to local updates",
    heroHeadline: "What is City Hall deciding near your block?",
    heroSubtext:
      "Enter any Seattle address to read nearby permits, transit changes, and public comment deadlines in plain language.",
    addressLabel: "Your Seattle address or neighborhood",
    addressPlaceholder: "Try 2205 NW Market St, Ballard, or a ZIP code",
    checkBtn: "Check address",
    checkingBtn: "Checking...",
    quickPickLabel: "Popular areas:",
    menuBtn: "Options",
    textSizeLabel: "Text size",
    textStandard: "Standard",
    textLarge: "Large",
    highContrastLabel: "High-contrast borders",
    allSourcesAction: "View all official sources",
    dataSourceLabel: "Data source (Presenter)",
    savedDemoLabel: "Saved Ballard demo",
    liveSearchLabel: "Live search (Claude + Tavily)",
    showingUpdatesFor: (count, neighborhood) =>
      `${count} local ${count === 1 ? "update" : "updates"} for ${neighborhood}`,
    councilRepLabel: "Council rep",
    allCategories: "All",
    whatsHappening: "What is happening",
    whyItMatters: "Why it matters to your block",
    writeCommentBtn: "Draft public comment",
    moreMenuBtn: "More",
    viewSourcesItem: (n) => `Official sources (${n})`,
    explainTermsItem: (n) => `Explain city terms (${n})`,
    copySummaryItem: "Copy plain-language summary",
    summaryCopied: "Summary copied",
    closeLabel: "Close",
    draftDrawerTitle: "Draft a public comment",
    sourcesDrawerTitle: "Official sources",
    toLabel: "To",
    stanceLabel: "Your message",
    stanceConcern: "Share concern",
    stanceSupport: "Show support",
    stanceQuestion: "Ask a question",
    customizeToneBtn: "Customize length & tone",
    toneLabel: "Tone",
    toneNeighbor: "Neighbor",
    toneConcise: "Short",
    toneDetailed: "Detailed",
    subjectLabel: "Subject line",
    messageLabel: "Editable message",
    updatingDraft: "Updating message...",
    copyEmailBtn: "Copy email",
    copiedEmailBtn: "Copied to clipboard",
    openMailBtn: "Open email app",
    sourcesIntro: "Official municipal portals and local reporting linked to this update.",
    allBriefSources: "All neighborhood sources",
    selectedCardSources: "This update only",
    duePrefix: "Due",
    daysLeft: (n) => `${n} days left`,
    dueToday: "Due today",
    pastDue: "Window closed",
    ongoingLabel: "Active review",
    plainLanguageLabel: "Plain-language guide",
    closeTermsBtn: "Hide guide",
  },
  es: {
    skipToContent: "Ir a las actualizaciones locales",
    heroHeadline: "¿Qué decide el Ayuntamiento cerca de tu cuadra?",
    heroSubtext:
      "Ingresa una dirección en Seattle para ver permisos, cambios de transporte y fechas límite de comentarios en lenguaje claro.",
    addressLabel: "Tu dirección o vecindario en Seattle",
    addressPlaceholder: "Ej. 2205 NW Market St, Ballard, o código postal",
    checkBtn: "Ver avisos",
    checkingBtn: "Buscando...",
    quickPickLabel: "Zonas rápidas:",
    menuBtn: "Opciones",
    textSizeLabel: "Tamaño de texto",
    textStandard: "Normal",
    textLarge: "Grande",
    highContrastLabel: "Bordes de alto contraste",
    allSourcesAction: "Ver todas las fuentes oficiales",
    dataSourceLabel: "Fuente de datos (Presentador)",
    savedDemoLabel: "Demo guardada de Ballard",
    liveSearchLabel: "Búsqueda en vivo (Claude + Tavily)",
    showingUpdatesFor: (count, neighborhood) =>
      `${count} ${count === 1 ? "aviso local" : "avisos locales"} para ${neighborhood}`,
    councilRepLabel: "Representante",
    allCategories: "Todos",
    whatsHappening: "Qué está pasando",
    whyItMatters: "Por qué importa en tu cuadra",
    writeCommentBtn: "Redactar comentario",
    moreMenuBtn: "Más",
    viewSourcesItem: (n) => `Fuentes oficiales (${n})`,
    explainTermsItem: (n) => `Explicar términos (${n})`,
    copySummaryItem: "Copiar resumen",
    summaryCopied: "Resumen copiado",
    closeLabel: "Cerrar",
    draftDrawerTitle: "Redactar comentario público",
    sourcesDrawerTitle: "Fuentes oficiales",
    toLabel: "Para",
    stanceLabel: "Tu postura",
    stanceConcern: "Compartir preocupación",
    stanceSupport: "Mostrar apoyo",
    stanceQuestion: "Hacer una pregunta",
    customizeToneBtn: "Personalizar extensión y tono",
    toneLabel: "Tono",
    toneNeighbor: "Vecino",
    toneConcise: "Breve",
    toneDetailed: "Detallado",
    subjectLabel: "Asunto",
    messageLabel: "Mensaje editable",
    updatingDraft: "Actualizando mensaje...",
    copyEmailBtn: "Copiar correo",
    copiedEmailBtn: "Copiado",
    openMailBtn: "Abrir correo",
    sourcesIntro: "Portales municipales y cobertura local vinculados a este aviso.",
    allBriefSources: "Todas las fuentes",
    selectedCardSources: "Solo este aviso",
    duePrefix: "Cierra",
    daysLeft: (n) => `Faltan ${n} días`,
    dueToday: "Cierra hoy",
    pastDue: "Plazo cerrado",
    ongoingLabel: "En revisión activa",
    plainLanguageLabel: "Guía en lenguaje simple",
    closeTermsBtn: "Ocultar guía",
  },
};

export function getDeadlineMeta(
  deadline: string,
  lang: Language,
  referenceIso = "2026-12-12"
): { formatted: string; badge: string; urgent: boolean } {
  const copy = UI_COPY[lang];
  const parsed = new Date(`${deadline}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { formatted: copy.ongoingLabel, badge: "", urgent: false };
  }

  const ref = new Date(`${referenceIso}T12:00:00`);
  const diffDays = Math.round((parsed.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24));
  const formatted = parsed.toLocaleDateString(lang === "es" ? "es-US" : "en-US", {
    month: "short",
    day: "numeric",
    year: parsed.getFullYear() !== ref.getFullYear() ? "numeric" : undefined,
  });

  if (diffDays < 0) {
    return { formatted, badge: copy.pastDue, urgent: false };
  }
  if (diffDays === 0) {
    return { formatted, badge: copy.dueToday, urgent: true };
  }
  return {
    formatted,
    badge: copy.daysLeft(diffDays),
    urgent: diffDays <= 14,
  };
}
