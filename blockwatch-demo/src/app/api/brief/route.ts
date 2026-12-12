import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { BlockWatchBrief, SourceLink } from "@/types/brief";
import { resolveDistrictMeta } from "@/lib/districtMap";
import {
  checkRateLimit,
  clampString,
  clientKey,
  readJsonBody,
  sanitizeHttpUrl,
} from "@/lib/safe";

async function loadBallardDemo(): Promise<BlockWatchBrief> {
  const fixturePath = path.resolve(process.cwd(), "data", "ballard_demo.json");
  const raw = await fs.readFile(fixturePath, "utf-8");
  const parsed = JSON.parse(raw) as BlockWatchBrief;
  return { ...parsed, mode: "cached" };
}

function sanitizeSources(sources: SourceLink[] | undefined): SourceLink[] {
  if (!Array.isArray(sources)) return [];
  const out: SourceLink[] = [];
  for (const s of sources.slice(0, 20)) {
    const url = sanitizeHttpUrl(s?.url);
    if (!url) continue;
    out.push({
      title: clampString(s?.title, 160, "Source"),
      url,
    });
  }
  return out;
}

function sanitizeBrief(brief: BlockWatchBrief): BlockWatchBrief {
  return {
    ...brief,
    mode: "cached",
    neighborhood: clampString(brief.neighborhood, 80, "Seattle"),
    address: clampString(brief.address, 200, brief.address),
    cards: (brief.cards || []).slice(0, 12).map((card) => ({
      ...card,
      title: clampString(card.title, 200, "Update"),
      whats_happening: clampString(card.whats_happening, 2000),
      why_it_matters: clampString(card.why_it_matters, 2000),
      how_to_act: clampString(card.how_to_act, 1000),
      project_number: clampString(card.project_number, 64, "N/A"),
      sources: sanitizeSources(card.sources),
    })),
  };
}

function adaptAddressMeta(base: BlockWatchBrief, address: string): BlockWatchBrief {
  const meta = resolveDistrictMeta(address);
  return sanitizeBrief({
    ...base,
    neighborhood: meta.neighborhood,
    address: address.trim() || base.address,
    district: meta.district,
    council_member: meta.council_member,
    council_email: meta.council_email,
  });
}

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`brief:${clientKey(req)}`);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const parsed = await readJsonBody<{ address?: string }>(req, 4_096);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  const address = clampString(
    parsed.data.address,
    200,
    "2205 NW Market St, Seattle, WA 98107"
  );

  // Hosted demo serves only the verified cached fixture — no live paid API calls.
  const demo = await loadBallardDemo();
  return NextResponse.json(adaptAddressMeta(demo, address));
}

export async function GET(req: NextRequest) {
  const rl = checkRateLimit(`brief-get:${clientKey(req)}`, 60);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }
  const demo = await loadBallardDemo();
  return NextResponse.json(sanitizeBrief(demo));
}
