import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { BlockWatchBrief } from "@/types/brief";
import {
  resolveDistrictMeta,
  runLiveTavilyAndClaudeBrief,
} from "@/lib/liveClients";

async function loadBallardDemo(): Promise<BlockWatchBrief> {
  const fixturePath = path.resolve(process.cwd(), "data", "ballard_demo.json");
  const raw = await fs.readFile(fixturePath, "utf-8");
  const parsed = JSON.parse(raw) as BlockWatchBrief;
  return { ...parsed, mode: "cached" };
}

function adaptAddressMeta(base: BlockWatchBrief, address: string): BlockWatchBrief {
  const meta = resolveDistrictMeta(address);
  return {
    ...base,
    neighborhood: meta.neighborhood,
    address: address.trim() || base.address,
    district: meta.district,
    council_member: meta.council_member,
    council_email: meta.council_email,
  };
}

export async function POST(req: NextRequest) {
  let address = "2205 NW Market St, Seattle, WA 98107";
  let requestedMode: "cached" | "live" | undefined;

  try {
    const body = (await req.json()) as { address?: string; mode?: "cached" | "live" };
    if (body.address) address = body.address;
    requestedMode = body.mode;
  } catch {
    // Allow empty POST body to fall back cleanly to Ballard demo
  }

  const defaultLive = (process.env.USE_CACHED_DEMO ?? "true").toLowerCase() === "false";
  const shouldTryLive = requestedMode ? requestedMode === "live" : defaultLive;
  const backendUrl = process.env.BACKEND_URL || "http://localhost:8000";

  if (shouldTryLive) {
    // 1. Primary path: FastAPI backend (Tavily + Claude SDK)
    try {
      const res = await fetch(`${backendUrl}/api/brief`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, use_cache: false }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const liveData = (await res.json()) as BlockWatchBrief;
        if (liveData?.cards?.length) {
          return NextResponse.json(liveData);
        }
      }
    } catch {
      // FastAPI not running; try direct Tavily + Claude if keys are present in Next.js env
    }

    // 2. Direct Next.js fallback if TAVILY_API_KEY + ANTHROPIC_API_KEY are set
    try {
      const directLive = await runLiveTavilyAndClaudeBrief(address);
      if (directLive) {
        return NextResponse.json(directLive);
      }
    } catch {
      // Fall back to deterministic cached fixture
    }
  }

  const demo = await loadBallardDemo();
  return NextResponse.json(adaptAddressMeta(demo, address));
}

export async function GET() {
  const demo = await loadBallardDemo();
  return NextResponse.json(demo);
}
