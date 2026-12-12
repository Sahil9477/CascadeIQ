"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CaretDown,
  Check,
  Copy,
  EnvelopeSimple,
  X,
} from "@phosphor-icons/react";
import type {
  CivicCard,
  CommentStance,
  CommentTone,
  DraftedComment,
  Language,
} from "@/types/brief";
import { UI_COPY } from "@/lib/i18n";
import { sanitizeEmail, sanitizeHttpUrl } from "@/lib/safe";

export type DrawerMode = "draft" | "sources" | null;

interface ActionDrawerProps {
  mode: DrawerMode;
  card: CivicCard | null;
  allCards: CivicCard[];
  language: Language;
  largeText: boolean;
  stance: CommentStance;
  tone: CommentTone;
  onStanceChange: (stance: CommentStance) => void;
  onToneChange: (tone: CommentTone) => void;
  draft: DraftedComment;
  onDraftChange: (next: DraftedComment) => void;
  isDraftLoading: boolean;
  onClose: () => void;
  onAnnounce: (msg: string) => void;
}

function getHostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ActionDrawer({
  mode,
  card,
  allCards,
  language,
  largeText,
  stance,
  tone,
  onStanceChange,
  onToneChange,
  draft,
  onDraftChange,
  isDraftLoading,
  onClose,
  onAnnounce,
}: ActionDrawerProps) {
  const t = UI_COPY[language];
  const [copied, setCopied] = useState(false);
  const [showToneOptions, setShowToneOptions] = useState(false);
  const [showAllSources, setShowAllSources] = useState(!card);

  useEffect(() => {
    setShowAllSources(!card);
  }, [card, mode]);

  useEffect(() => {
    if (!mode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mode, onClose]);

  if (!mode) return null;

  const activeTitle = card
    ? language === "es" && card.es?.title
      ? card.es.title
      : card.title
    : "";

  const handleCopy = async () => {
    const fullText = `To: ${draft.to}\nSubject: ${draft.subject}\n\n${draft.body}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      onAnnounce(t.copiedEmailBtn);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const safeTo = sanitizeEmail(draft.to);
  const mailtoHref = `mailto:${encodeURIComponent(safeTo)}?subject=${encodeURIComponent(
    draft.subject
  )}&body=${encodeURIComponent(draft.body)}`;

  const uniqueSources = (showAllSources || !card
    ? Array.from(
        new Map(allCards.flatMap((c) => c.sources).map((s) => [s.url, s])).values()
      )
    : card.sources
  ).flatMap((s) => {
    const url = sanitizeHttpUrl(s.url);
    return url ? [{ ...s, url }] : [];
  });

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#141413]/30 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] h-full bg-white border-l border-[#DFDDD6] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#E5E4DE] flex items-center justify-between gap-3 bg-[#FBFBF9]">
          <div>
            <h2 id="drawer-title" className="text-[17px] font-semibold text-[#141413]">
              {mode === "draft" ? t.draftDrawerTitle : t.sourcesDrawerTitle}
            </h2>
            {card && (
              <p className="text-[13px] text-[#575652] mt-0.5 line-clamp-1">
                #{card.project_number} · {activeTitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-[7px] border border-[#E5E4DE] bg-white text-[#141413] hover:bg-[#F3F2EE] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2558B8]"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {mode === "draft" && card && (
            <>
              {/* Recipient line */}
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[7px] bg-[#F7F6F2] border border-[#E5E4DE] text-[13.5px]">
                <span className="font-mono text-[11.5px] uppercase text-[#5E5C56]">
                  {t.toLabel}
                </span>
                <span className="font-mono text-[13px] text-[#141413] truncate">
                  {draft.to}
                </span>
              </div>

              {/* Simple Stance Picker */}
              <div>
                <span className="block text-[13px] font-medium text-[#3F3E3B] mb-2">
                  {t.stanceLabel}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["concern", t.stanceConcern],
                      ["support", t.stanceSupport],
                      ["question", t.stanceQuestion],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onStanceChange(key)}
                      aria-pressed={stance === key}
                      className={`min-h-[42px] px-2.5 py-2 rounded-[7px] text-[13px] font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2558B8] ${
                        stance === key
                          ? "bg-[#141413] text-white border-[#141413]"
                          : "bg-white text-[#3F3E3B] border-[#DFDDD6] hover:bg-[#F3F2EE]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hidden/Collapsible Tone Customization */}
              <div className="border border-[#E5E4DE] rounded-[8px] bg-[#FBFBF9]">
                <button
                  type="button"
                  onClick={() => setShowToneOptions((v) => !v)}
                  aria-expanded={showToneOptions}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-[13px] font-medium text-[#3F3E3B] hover:text-[#141413] cursor-pointer"
                >
                  <span>
                    {t.customizeToneBtn} ({t.toneLabel}:{" "}
                    {tone === "neighbor"
                      ? t.toneNeighbor
                      : tone === "concise"
                        ? t.toneConcise
                        : t.toneDetailed}
                    )
                  </span>
                  <CaretDown
                    size={15}
                    className={`transition-transform ${showToneOptions ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {showToneOptions && (
                  <div className="px-3.5 pb-3 pt-1 grid grid-cols-3 gap-2">
                    {(
                      [
                        ["neighbor", t.toneNeighbor],
                        ["concise", t.toneConcise],
                        ["detailed", t.toneDetailed],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onToneChange(key)}
                        aria-pressed={tone === key}
                        className={`min-h-[38px] rounded-[6px] text-[13px] font-medium border cursor-pointer ${
                          tone === key
                            ? "bg-[#EEF3FC] text-[#1D4696] border-[#B7CCF4]"
                            : "bg-white text-[#454440] border-[#DFDDD6]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="drawer-subject"
                  className="block text-[13px] font-medium text-[#3F3E3B] mb-1.5"
                >
                  {t.subjectLabel}
                </label>
                <input
                  id="drawer-subject"
                  type="text"
                  value={draft.subject}
                  onChange={(e) => onDraftChange({ ...draft, subject: e.target.value })}
                  className="w-full min-h-[44px] rounded-[7px] border border-[#DFDDD6] bg-white px-3.5 py-2 text-[14.5px] text-[#141413] focus:outline-none focus:border-[#2558B8]"
                />
              </div>

              {/* Body */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="drawer-body"
                    className="text-[13px] font-medium text-[#3F3E3B]"
                  >
                    {t.messageLabel}
                  </label>
                  {isDraftLoading && (
                    <span className="font-mono text-[12px] text-[#2558B8]">
                      {t.updatingDraft}
                    </span>
                  )}
                </div>
                <textarea
                  id="drawer-body"
                  rows={9}
                  value={draft.body}
                  onChange={(e) => onDraftChange({ ...draft, body: e.target.value })}
                  className={`w-full rounded-[7px] border border-[#DFDDD6] bg-white px-3.5 py-3 leading-[1.6] text-[#141413] focus:outline-none focus:border-[#2558B8] resize-y ${
                    largeText ? "text-[16px]" : "text-[14.5px]"
                  }`}
                />
              </div>
            </>
          )}

          {mode === "sources" && (
            <div className="space-y-4">
              <p className="text-[14.5px] text-[#454440] leading-relaxed">
                {t.sourcesIntro}
              </p>

              {card && (
                <div className="inline-flex rounded-[7px] border border-[#DFDDD6] bg-[#F7F6F2] p-0.5">
                  <button
                    type="button"
                    onClick={() => setShowAllSources(false)}
                    className={`min-h-[36px] text-[13px] font-medium px-3 py-1 rounded-[5px] cursor-pointer ${
                      !showAllSources
                        ? "bg-white text-[#141413] border border-[#DFDDD6]"
                        : "text-[#4E4D49]"
                    }`}
                  >
                    {t.selectedCardSources}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAllSources(true)}
                    className={`min-h-[36px] text-[13px] font-medium px-3 py-1 rounded-[5px] cursor-pointer ${
                      showAllSources
                        ? "bg-white text-[#141413] border border-[#DFDDD6]"
                        : "text-[#4E4D49]"
                    }`}
                  >
                    {t.allBriefSources}
                  </button>
                </div>
              )}

              <ul className="divide-y divide-[#ECEBE6] border border-[#DFDDD6] rounded-[8px]">
                {uniqueSources.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start justify-between gap-3 p-4 hover:bg-[#F7F6F2] transition-colors group"
                    >
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-medium text-[#141413] group-hover:text-[#2558B8] leading-snug">
                          {src.title}
                        </p>
                        <p className="font-mono text-[12px] text-[#5E5C56] mt-1 truncate">
                          {getHostLabel(src.url)}
                        </p>
                      </div>
                      <ArrowUpRight
                        size={16}
                        className="shrink-0 text-[#5E5C56] group-hover:text-[#2558B8] mt-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sticky Drawer Footer for Draft */}
        {mode === "draft" && card && (
          <div className="p-4 border-t border-[#E5E4DE] bg-[#FBFBF9] flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#141413] text-white text-[14px] font-medium px-4 py-2.5 rounded-[7px] hover:bg-[#2B2A28] transition-transform active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2558B8]"
            >
              {copied ? (
                <Check size={16} weight="bold" aria-hidden="true" />
              ) : (
                <Copy size={16} weight="regular" aria-hidden="true" />
              )}
              <span>{copied ? t.copiedEmailBtn : t.copyEmailBtn}</span>
            </button>

            <a
              href={mailtoHref}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 border border-[#DFDDD6] bg-white text-[#141413] text-[14px] font-medium px-4 py-2.5 rounded-[7px] hover:bg-[#F3F2EE] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2558B8]"
            >
              <EnvelopeSimple size={16} weight="regular" aria-hidden="true" />
              <span>{t.openMailBtn}</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
