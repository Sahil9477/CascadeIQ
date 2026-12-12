import { promises as fs } from "node:fs";
import path from "node:path";
import type { BlockWatchBrief } from "@/types/brief";
import { BlockWatchApp } from "@/components/BlockWatchApp";

async function getInitialBrief(): Promise<BlockWatchBrief> {
  const fixturePath = path.resolve(process.cwd(), "data", "ballard_demo.json");
  const raw = await fs.readFile(fixturePath, "utf-8");
  const parsed = JSON.parse(raw) as BlockWatchBrief;
  const defaultLive = (process.env.USE_CACHED_DEMO ?? "true").toLowerCase() === "false";
  return { ...parsed, mode: defaultLive ? "live" : "cached" };
}

export default async function HomePage() {
  const initialBrief = await getInitialBrief();
  return <BlockWatchApp initialBrief={initialBrief} />;
}
