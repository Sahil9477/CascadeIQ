"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Buildings,
  LinkSimple,
  MagnifyingGlass,
  MapPin,
  SlidersHorizontal,
  Translate,
} from "@phosphor-icons/react";
import type {
  BlockWatchBrief,
  CivicCard,
  CommentStance,
  CommentTone,
  DraftedComment,
  Language,
} from "@/types/brief";
import { UI_COPY } from "@/lib/i18n";
import { BriefCard } from "@/components/BriefCard";
import { ActionDrawer, type DrawerMode } from "@/components/ActionDrawer";

const NEIGHBORHOOD_PRESETS = [
  { label: "Ballard", address: "2205 NW Market St, Ballard" },
  { label: "Capitol Hill", address: "1420 E Pine St, Capitol Hill" },
  { label: "U District", address: "4512 Brooklyn Ave NE, U District" },
];

function buildInitialDraft(card: CivicCard, address: string, language: Language): DraftedComment {
  const email = card.council_email || "dan.strauss@seattle.gov";
  const blockLine = address.trim() || "Ballard";
  if (language === "es") {
    const titleEs = card.es?.title || card.title;
    return {
      to: email,
      subject: `Comentario público — Proyecto #${card.project_number} (${titleEs})`,
      body: `Estimado/a representante (${card.council_member}):\n\nLe escribo como residente cerca de ${blockLine} respecto al Proyecto #${card.project_number}: ${titleEs} (plazo: ${card.deadline}).\n\nComparto mi preocupación sobre la seguridad peatonal, el acceso al transporte público y la mitigación de impactos en nuestra cuadra.\n\nGracias por considerar la voz de los vecinos.\n\nAtentamente,\nResidente cerca de ${blockLine}`,
    };
  }
  return {
    to: email,
    subject: `Public Comment — Project #${card.project_number} (${card.title})`,
    body: `Dear ${card.council_member},\n\nI am writing as a resident near ${blockLine} regarding Project #${card.project_number}: ${card.title} (timeline: ${card.deadline}).\n\nI am asking the city to prioritize safe pedestrian crossings, clear sidewalk access, and neighborhood mitigation as plans move forward.\n\nThank you for entering this comment into the public record.\n\nSincerely,\nResident near ${blockLine}`,
  };
}

export function BlockWatchApp({ initialBrief }: { initialBrief: BlockWatchBrief }) {
  const reduceMotion = useReducedMotion();
  const [brief, setBrief] = useState<BlockWatchBrief>(initialBrief);
  const [addressInput, setAddressInput] = useState(
    initialBrief.address || "2205 NW Market St, Seattle, WA 98107"
  );
  const [language, setLanguage] = useState<Language>("en");
  const [mode, setMode] = useState<"cached" | "live">(initialBrief.mode ?? "cached");
  const [isLoadingBrief, setIsLoadingBrief] = useState(false);

  // Accessibility & hidden menu preferences
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [activeCardId, setActiveCardId] = useState<string>(initialBrief.cards[0]?.id ?? "");

  const [stance, setStance] = useState<CommentStance>("concern");
  const [tone, setTone] = useState<CommentTone>("neighbor");
  const [isDraftLoading, setIsDraftLoading] = useState(false);
  const [draft, setDraft] = useState<DraftedComment>(() =>
    buildInitialDraft(
      initialBrief.cards[0],
      initialBrief.address || "2205 NW Market St, Ballard",
      "en"
    )
  );

  const optionsMenuRef = useRef<HTMLDivElement>(null);
  const t = UI_COPY[language];

  useEffect(() => {
    if (!optionsOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (optionsMenuRef.current && !optionsMenuRef.current.contains(e.target as Node)) {
        setOptionsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOptionsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [optionsOpen]);

  const activeCard = useMemo(
    () => brief.cards.find((c) => c.id === activeCardId) ?? brief.cards[0] ?? null,
    [brief.cards, activeCardId]
  );

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        brief.cards.map((c) =>
          language === "es" && c.es?.category
            ? c.es.category
            : c.category || "Civic Notice"
        )
      )
    );
  }, [brief.cards, language]);

  const filteredCards = useMemo(() => {
    if (selectedCategory === "ALL") return brief.cards;
    return brief.cards.filter((c) => {
      const cat =
        language === "es" && c.es?.category
          ? c.es.category
          : c.category || "Civic Notice";
      return cat === selectedCategory;
    });
  }, [brief.cards, selectedCategory, language]);

  const refreshDraft = useCallback(
    async (
      card: CivicCard,
      nextStance: CommentStance,
      nextTone: CommentTone,
      nextLanguage: Language,
      nextAddress: string,
      nextMode: "cached" | "live"
    ) => {
      setIsDraftLoading(true);
      try {
        const res = await fetch("/api/draft", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            card,
            address: nextAddress,
            stance: nextStance,
            tone: nextTone,
            language: nextLanguage,
            mode: nextMode,
          }),
        });
        if (res.ok) {
          setDraft((await res.json()) as DraftedComment);
        }
      } finally {
        setIsDraftLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (activeCard && drawerMode === "draft") {
      refreshDraft(activeCard, stance, tone, language, addressInput, mode);
    }
    // Sync draft when drawer opens or user changes stance/tone/language
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCard?.id, drawerMode, stance, tone, language]);

  const handleDecodeAddress = async (targetAddress?: string, overrideMode?: "cached" | "live") => {
    const query = (targetAddress ?? addressInput).trim();
    if (!query) return;
    if (targetAddress) setAddressInput(targetAddress);

    const effectiveMode = overrideMode ?? mode;
    setIsLoadingBrief(true);
    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: query, mode: effectiveMode }),
      });
      if (res.ok) {
        const nextBrief = (await res.json()) as BlockWatchBrief;
        setBrief(nextBrief);
        setSelectedCategory("ALL");
        if (nextBrief.cards[0]) {
          setActiveCardId(nextBrief.cards[0].id);
        }
        setAnnouncement(t.showingUpdatesFor(nextBrief.cards.length, nextBrief.neighborhood));
      }
    } finally {
      setIsLoadingBrief(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F7] text-[#141413]">
      {/* Keyboard Skip Link */}
      <a
        href="#updates-feed"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-[#141413] focus:text-white focus:px-4 focus:py-2 focus:rounded-[6px] focus:text-[14px]"
      >
        {t.skipToContent}
      </a>

      {/* Screen-reader live status region */}
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {/* Minimal Top Navigation (56px) */}
      <header className="h-14 border-b border-[#E5E4DE] bg-white sticky top-0 z-30">
        <div className="max-w-[820px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[6px] bg-[#141413] flex items-center justify-center shrink-0">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <rect x="1.5" y="1.5" width="4.5" height="4.5" fill="#FFFFFF" />
                <rect x="8" y="1.5" width="4.5" height="4.5" fill="#9CB8EC" />
                <rect x="1.5" y="8" width="4.5" height="4.5" fill="#FFFFFF" opacity="0.55" />
                <rect x="8" y="8" width="4.5" height="4.5" fill="#FFFFFF" />
              </svg>
            </div>
            <span className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#141413]">
              BlockWatch
            </span>
            <span className="text-[12.5px] text-[#5E5C56] font-mono hidden xs:inline">
              · Seattle
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Accessible Language Switcher */}
            <div
              className="inline-flex items-center rounded-[7px] border border-[#DFDDD6] bg-[#F3F2EE] p-0.5"
              role="group"
              aria-label="Language"
            >
              <Translate size={14} className="text-[#5E5C56] ml-1.5 mr-1" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  setLanguage("en");
                  setSelectedCategory("ALL");
                }}
                aria-pressed={language === "en"}
                className={`text-[12.5px] font-medium px-2.5 py-1 rounded-[5px] transition-colors cursor-pointer ${
                  language === "en"
                    ? "bg-white text-[#141413] border border-[#DFDDD6]"
                    : "text-[#4E4D49] hover:text-[#141413]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => {
                  setLanguage("es");
                  setSelectedCategory("ALL");
                }}
                aria-pressed={language === "es"}
                className={`text-[12.5px] font-medium px-2.5 py-1 rounded-[5px] transition-colors cursor-pointer ${
                  language === "es"
                    ? "bg-white text-[#141413] border border-[#DFDDD6]"
                    : "text-[#4E4D49] hover:text-[#141413]"
                }`}
              >
                Español
              </button>
            </div>

            {/* Secondary Options & Accessibility Menu (hides technical & display controls) */}
            <div className="relative" ref={optionsMenuRef}>
              <button
                type="button"
                onClick={() => setOptionsOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={optionsOpen}
                className="min-h-[36px] inline-flex items-center gap-1.5 text-[13px] font-medium text-[#141413] border border-[#DFDDD6] bg-white hover:bg-[#F3F2EE] px-3 py-1.5 rounded-[7px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2558B8]"
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                <span className="hidden sm:inline">{t.menuBtn}</span>
              </button>

              {optionsOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-11 z-30 w-72 rounded-[10px] border border-[#DFDDD6] bg-white p-3.5 space-y-4 shadow-[0_12px_32px_rgba(20,20,19,0.1)]"
                >
                  {/* Text size */}
                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#5E5C56] mb-1.5">
                      {t.textSizeLabel}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setLargeText(false)}
                        aria-pressed={!largeText}
                        className={`min-h-[36px] text-[13px] font-medium rounded-[6px] border cursor-pointer ${
                          !largeText
                            ? "bg-[#141413] text-white border-[#141413]"
                            : "bg-[#F9F9F7] text-[#3F3E3B] border-[#DFDDD6]"
                        }`}
                      >
                        {t.textStandard}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLargeText(true)}
                        aria-pressed={largeText}
                        className={`min-h-[36px] text-[13px] font-medium rounded-[6px] border cursor-pointer ${
                          largeText
                            ? "bg-[#141413] text-white border-[#141413]"
                            : "bg-[#F9F9F7] text-[#3F3E3B] border-[#DFDDD6]"
                        }`}
                      >
                        {t.textLarge}
                      </button>
                    </div>
                  </div>

                  {/* High contrast toggle */}
                  <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                    <span className="text-[13.5px] font-medium text-[#141413]">
                      {t.highContrastLabel}
                    </span>
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={(e) => setHighContrast(e.target.checked)}
                      className="w-4 h-4 accent-[#141413] cursor-pointer"
                    />
                  </label>

                  {/* View all official sources */}
                  <button
                    type="button"
                    onClick={() => {
                      setOptionsOpen(false);
                      setActiveCardId("");
                      setDrawerMode("sources");
                    }}
                    className="w-full min-h-[38px] inline-flex items-center gap-2 px-3 py-2 rounded-[6px] border border-[#DFDDD6] bg-[#F9F9F7] hover:bg-[#EFECE5] text-[13px] font-medium text-[#141413] cursor-pointer"
                  >
                    <LinkSimple size={15} aria-hidden="true" />
                    <span>{t.allSourcesAction}</span>
                  </button>

                  {/* Presenter / Data source switcher tucked neatly away */}
                  <div className="pt-3 border-t border-[#ECEBE6]">
                    <span className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#5E5C56] mb-1.5">
                      {t.dataSourceLabel}
                    </span>
                    <div className="space-y-1.5">
                      {(
                        [
                          ["cached", t.savedDemoLabel],
                          ["live", t.liveSearchLabel],
                        ] as const
                      ).map(([mKey, mLabel]) => (
                        <button
                          key={mKey}
                          type="button"
                          onClick={() => {
                            setMode(mKey);
                            setOptionsOpen(false);
                            handleDecodeAddress(addressInput, mKey);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-[6px] text-[12.5px] font-medium border flex items-center gap-2 cursor-pointer ${
                            mode === mKey
                              ? "bg-[#EEF3FC] text-[#1D4696] border-[#B7CCF4]"
                              : "bg-white text-[#4E4D49] border-[#DFDDD6] hover:bg-[#F9F9F7]"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              mKey === "live" ? "bg-[#2558B8]" : "bg-[#2E7D32]"
                            }`}
                          />
                          <span>{mLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Calm, Centered Single-Column Content */}
      <main className="flex-1 max-w-[820px] w-full mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-7">
        {/* Clean Hero & Address Finder */}
        <section className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.18] text-[#141413]">
              {t.heroHeadline}
            </h1>
            <p
              className={`text-[#4E4D49] leading-[1.55] max-w-[60ch] ${
                largeText ? "text-[17px]" : "text-[15.5px]"
              }`}
            >
              {t.heroSubtext}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleDecodeAddress();
            }}
            className={`rounded-[10px] bg-white p-4 sm:p-5 space-y-3 ${
              highContrast ? "border-2 border-[#141413]" : "border border-[#DFDDD6]"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label
                  htmlFor="address-input"
                  className="block text-[13.5px] font-medium text-[#2C2B29] mb-1.5"
                >
                  {t.addressLabel}
                </label>
                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5E5C56] pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="address-input"
                    type="text"
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    placeholder={t.addressPlaceholder}
                    className="w-full min-h-[48px] pl-10 pr-4 rounded-[8px] border border-[#DFDDD6] bg-[#F9F9F7] text-[16px] text-[#141413] placeholder:text-[#66645E] focus:bg-white focus:outline-none focus:border-[#2558B8] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoadingBrief}
                className="min-h-[48px] px-5 rounded-[8px] bg-[#141413] text-white text-[15px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#2B2A28] disabled:opacity-60 transition-transform active:scale-[0.98] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2558B8]"
              >
                <MagnifyingGlass size={16} weight="bold" aria-hidden="true" />
                <span>{isLoadingBrief ? t.checkingBtn : t.checkBtn}</span>
              </button>
            </div>

            {/* Friendly Neighborhood Quick Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-[13px] text-[#5E5C56]">{t.quickPickLabel}</span>
              {NEIGHBORHOOD_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleDecodeAddress(preset.address)}
                  className="min-h-[34px] text-[13px] font-medium text-[#2C2B29] bg-[#F3F2EE] hover:bg-[#E7E5DE] px-3 py-1 rounded-[6px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2558B8]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </form>
        </section>

        {/* Updates Feed Header + Category Filter */}
        <section id="updates-feed" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#141413]">
                <Buildings size={16} className="text-[#2558B8]" aria-hidden="true" />
                <span>{t.showingUpdatesFor(filteredCards.length, brief.neighborhood)}</span>
              </span>
              {brief.council_member && (
                <span className="text-[#4E4D49]">
                  · {t.councilRepLabel}: {brief.council_member}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter updates">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                aria-pressed={selectedCategory === "ALL"}
                className={`min-h-[36px] text-[13px] font-medium px-3 py-1 rounded-[6px] border transition-colors cursor-pointer ${
                  selectedCategory === "ALL"
                    ? "bg-[#141413] text-white border-[#141413]"
                    : "bg-white text-[#3F3E3B] border-[#DFDDD6] hover:bg-[#F3F2EE]"
                }`}
              >
                {t.allCategories} ({brief.cards.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={selectedCategory === cat}
                  className={`min-h-[36px] text-[13px] font-medium px-3 py-1 rounded-[6px] border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#141413] text-white border-[#141413]"
                      : "bg-white text-[#3F3E3B] border-[#DFDDD6] hover:bg-[#F3F2EE]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Single-Column Card List */}
          <div className="space-y-4">
            {filteredCards.map((card, index) => (
              <motion.div
                key={card.id}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: reduceMotion ? 0 : index * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <BriefCard
                  card={card}
                  language={language}
                  largeText={largeText}
                  highContrast={highContrast}
                  onDraftComment={(c) => {
                    setActiveCardId(c.id);
                    setDrawerMode("draft");
                  }}
                  onOpenSources={(c) => {
                    setActiveCardId(c.id);
                    setDrawerMode("sources");
                  }}
                  onAnnounce={setAnnouncement}
                />
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      {/* Slide-Over Action Drawer (only opens when user drafts or inspects sources) */}
      <ActionDrawer
        mode={drawerMode}
        card={drawerMode === "sources" && !activeCardId ? null : activeCard}
        allCards={brief.cards}
        language={language}
        largeText={largeText}
        stance={stance}
        tone={tone}
        onStanceChange={setStance}
        onToneChange={setTone}
        draft={draft}
        onDraftChange={setDraft}
        isDraftLoading={isDraftLoading}
        onClose={() => setDrawerMode(null)}
        onAnnounce={setAnnouncement}
      />
    </div>
  );
}
