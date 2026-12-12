"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpenText,
  CalendarBlank,
  Check,
  Copy,
  DotsThree,
  LinkSimple,
  PaperPlaneTilt,
  X,
} from "@phosphor-icons/react";
import type { CivicCard, GlossaryItem, Language } from "@/types/brief";
import { getDeadlineMeta, UI_COPY } from "@/lib/i18n";

interface BriefCardProps {
  card: CivicCard;
  language: Language;
  largeText: boolean;
  highContrast: boolean;
  onDraftComment: (card: CivicCard) => void;
  onOpenSources: (card: CivicCard) => void;
  onAnnounce: (msg: string) => void;
}

function renderWithGlossaryHighlights(
  text: string,
  glossary: GlossaryItem[] | undefined,
  activeTerm: string | null,
  onTermClick: (term: string) => void
): React.ReactNode {
  if (!glossary || glossary.length === 0) return text;

  const escaped = glossary
    .map((g) => g.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length);
  if (escaped.length === 0) return text;

  const regex = new RegExp(`\\b(${escaped.join("|")})\\b`, "g");
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const match = glossary.find((g) => g.term.toLowerCase() === part.toLowerCase());
    if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
    const isActive = activeTerm?.toLowerCase() === match.term.toLowerCase();
    return (
      <button
        key={idx}
        type="button"
        onClick={() => onTermClick(match.term)}
        aria-expanded={isActive}
        className={`inline border-b-2 border-dashed border-[#2558B8] font-medium rounded-[2px] px-0.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2558B8] ${
          isActive
            ? "bg-[#EEF3FC] text-[#1D4696]"
            : "text-[#141413] hover:bg-[#EEF3FC] hover:text-[#1D4696]"
        }`}
      >
        {part}
      </button>
    );
  });
}

export function BriefCard({
  card,
  language,
  largeText,
  highContrast,
  onDraftComment,
  onOpenSources,
  onAnnounce,
}: BriefCardProps) {
  const t = UI_COPY[language];
  const [menuOpen, setMenuOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [activeTerm, setActiveTerm] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const title = language === "es" && card.es?.title ? card.es.title : card.title;
  const category =
    language === "es" && card.es?.category ? card.es.category : card.category || "Civic Notice";
  const whatsHappening =
    language === "es" && card.es?.whats_happening
      ? card.es.whats_happening
      : card.whats_happening;
  const whyItMatters =
    language === "es" && card.es?.why_it_matters
      ? card.es.why_it_matters
      : card.why_it_matters;

  const deadlineMeta = getDeadlineMeta(card.deadline, language);

  const handleToggleTerm = (term: string) => {
    if (glossaryOpen && activeTerm === term) {
      setGlossaryOpen(false);
      setActiveTerm(null);
    } else {
      setGlossaryOpen(true);
      setActiveTerm(term);
    }
  };

  const handleCopySummary = async () => {
    const summary = `${title} (${card.project_number})\n${whatsHappening}\n\n${whyItMatters}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedSummary(true);
      onAnnounce(t.summaryCopied);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
    setMenuOpen(false);
  };

  return (
    <article
      className={`rounded-[10px] bg-white p-5 sm:p-6 transition-colors ${
        highContrast
          ? "border-2 border-[#141413]"
          : "border border-[#DFDDD6] hover:border-[#C8C5BC]"
      }`}
    >
      {/* Top metadata row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12.5px] font-medium text-[#3F3E3B] bg-[#F2F1EC] px-2.5 py-1 rounded-[5px]">
            {category}
          </span>
          <span className="font-mono text-[12px] text-[#5E5C56]">
            #{card.project_number}
          </span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 text-[12.5px] font-medium px-2.5 py-1 rounded-[5px] border ${
            deadlineMeta.urgent
              ? "bg-[#FDF3E7] text-[#854500] border-[#EECFA8]"
              : "bg-[#F4F3EF] text-[#3F3E3B] border-[#DFDDD6]"
          }`}
        >
          <CalendarBlank size={14} weight="regular" aria-hidden="true" />
          <span>
            {deadlineMeta.badge
              ? `${t.duePrefix} ${deadlineMeta.formatted} · ${deadlineMeta.badge}`
              : deadlineMeta.formatted}
          </span>
        </div>
      </div>

      {/* Title */}
      <h2
        className={`font-semibold tracking-[-0.015em] text-[#141413] mb-3.5 leading-[1.3] ${
          largeText ? "text-[21px] sm:text-[22px]" : "text-[18px] sm:text-[19px]"
        }`}
      >
        {title}
      </h2>

      {/* Plain-language Content */}
      <div
        className={`space-y-3.5 text-[#2C2B29] leading-[1.65] ${
          largeText ? "text-[17px]" : "text-[15px] sm:text-[15.5px]"
        }`}
      >
        <div>
          <span className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#5E5C56] mb-1">
            {t.whatsHappening}
          </span>
          <p>
            {language === "en"
              ? renderWithGlossaryHighlights(
                  whatsHappening,
                  card.glossary,
                  activeTerm,
                  handleToggleTerm
                )
              : whatsHappening}
          </p>
        </div>

        <div className="border-l-2 border-[#C8C5BC] pl-3.5 py-0.5">
          <span className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#5E5C56] mb-1">
            {t.whyItMatters}
          </span>
          <p className="text-[#454440]">{whyItMatters}</p>
        </div>
      </div>

      {/* Inline Plain-Language Glossary (revealed on demand) */}
      {glossaryOpen && card.glossary && card.glossary.length > 0 && (
        <div
          className="mt-4 rounded-[8px] border border-[#D0DEF8] bg-[#F6F9FE] p-4 space-y-2.5"
          role="region"
          aria-label={t.plainLanguageLabel}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1D4696]">
              <BookOpenText size={15} weight="regular" aria-hidden="true" />
              <span>{t.plainLanguageLabel}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setGlossaryOpen(false);
                setActiveTerm(null);
              }}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#454440] hover:text-[#141413] px-2 py-1 rounded-[4px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2558B8]"
            >
              <X size={13} aria-hidden="true" />
              <span>{t.closeTermsBtn}</span>
            </button>
          </div>

          <dl className="space-y-2">
            {card.glossary.map((item) => {
              const highlighted = activeTerm?.toLowerCase() === item.term.toLowerCase();
              const definition =
                language === "es" && item.plain_spanish
                  ? item.plain_spanish
                  : item.plain_english;
              return (
                <div
                  key={item.term}
                  className={`rounded-[6px] p-2.5 ${
                    highlighted ? "bg-white border border-[#B7CCF4]" : ""
                  }`}
                >
                  <dt className="font-mono text-[12.5px] font-semibold text-[#141413]">
                    {item.term}
                  </dt>
                  <dd className="text-[14px] leading-[1.55] text-[#353431] mt-0.5">
                    {definition}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      )}

      {/* Simple Footer: 1 Primary CTA + 1 "More" Menu */}
      <div className="mt-5 pt-4 border-t border-[#ECEBE6] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onDraftComment(card)}
          className="min-h-[42px] inline-flex items-center gap-2 bg-[#141413] text-white text-[14px] font-medium px-4 py-2 rounded-[7px] hover:bg-[#2B2A28] transition-transform active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2558B8]"
        >
          <PaperPlaneTilt size={15} weight="bold" aria-hidden="true" />
          <span>{t.writeCommentBtn}</span>
        </button>

        {/* Secondary Actions tucked cleanly into a Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="min-h-[42px] inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#3F3E3B] hover:text-[#141413] border border-[#DFDDD6] bg-[#F9F9F7] hover:bg-[#EFECE5] px-3.5 py-2 rounded-[7px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2558B8]"
          >
            <DotsThree size={18} weight="bold" aria-hidden="true" />
            <span>{t.moreMenuBtn}</span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 bottom-12 z-20 w-60 rounded-[8px] border border-[#DFDDD6] bg-white py-1.5 shadow-[0_8px_24px_rgba(20,20,19,0.08)]"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSources(card);
                }}
                className="w-full text-left px-3.5 py-2.5 text-[13.5px] text-[#141413] hover:bg-[#F3F2EE] flex items-center gap-2.5 cursor-pointer"
              >
                <LinkSimple size={15} className="text-[#5E5C56]" aria-hidden="true" />
                <span>{t.viewSourcesItem(card.sources.length)}</span>
              </button>

              {card.glossary && card.glossary.length > 0 && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setGlossaryOpen((v) => !v);
                  }}
                  className="w-full text-left px-3.5 py-2.5 text-[13.5px] text-[#141413] hover:bg-[#F3F2EE] flex items-center gap-2.5 cursor-pointer"
                >
                  <BookOpenText size={15} className="text-[#2558B8]" aria-hidden="true" />
                  <span>{t.explainTermsItem(card.glossary.length)}</span>
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={handleCopySummary}
                className="w-full text-left px-3.5 py-2.5 text-[13.5px] text-[#141413] hover:bg-[#F3F2EE] flex items-center gap-2.5 cursor-pointer"
              >
                {copiedSummary ? (
                  <Check size={15} className="text-[#2E7D32]" aria-hidden="true" />
                ) : (
                  <Copy size={15} className="text-[#5E5C56]" aria-hidden="true" />
                )}
                <span>{copiedSummary ? t.summaryCopied : t.copySummaryItem}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
