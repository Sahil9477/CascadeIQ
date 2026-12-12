import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  BlockWatchBrief,
  CivicCard,
  CommentStance,
  CommentTone,
  DraftedComment,
  Language,
} from "@/types/brief";

interface TavilyResult {
  title: string;
  url: string;
  content: string;
}

const SEATTLE_DISTRICTS: Array<{
  keys: string[];
  neighborhood: string;
  district: string;
  council_member: string;
  council_email: string;
}> = [
  {
    keys: ["west seattle", "alki", "admiral", "delridge", "sodo", "98116", "98126", "98136"],
    neighborhood: "West Seattle",
    district: "District 1",
    council_member: "District 1 — Rob Saka",
    council_email: "rob.saka@seattle.gov",
  },
  {
    keys: ["rainier", "columbia city", "beacon hill", "chinatown", "othello", "98118", "98144"],
    neighborhood: "Southeast Seattle",
    district: "District 2",
    council_member: "District 2 — Eddie Lin",
    council_email: "eddie.lin@seattle.gov",
  },
  {
    keys: ["capitol hill", "central district", "montlake", "pine", "pike", "98122", "98112"],
    neighborhood: "Capitol Hill",
    district: "District 3",
    council_member: "District 3 — Joy Hollingsworth",
    council_email: "joy.hollingsworth@seattle.gov",
  },
  {
    keys: ["u district", "university", "brooklyn", "wallingford", "ravenna", "98105"],
    neighborhood: "University District",
    district: "District 4",
    council_member: "District 4 — Maritza Rivera",
    council_email: "maritza.rivera@seattle.gov",
  },
  {
    keys: ["northgate", "lake city", "greenwood", "maple leaf", "98125", "98133"],
    neighborhood: "North Seattle",
    district: "District 5",
    council_member: "District 5 — Nilu Jenks",
    council_email: "nilu.jenks@seattle.gov",
  },
  {
    keys: ["ballard", "market", "leary", "98107", "98117", "fremont", "98103"],
    neighborhood: "Ballard",
    district: "District 6",
    council_member: "District 6 — Dan Strauss",
    council_email: "dan.strauss@seattle.gov",
  },
  {
    keys: ["downtown", "belltown", "queen anne", "magnolia", "south lake union", "98101", "98109", "98119"],
    neighborhood: "Queen Anne & Downtown",
    district: "District 7",
    council_member: "District 7 — Bob Kettle",
    council_email: "bob.kettle@seattle.gov",
  },
];

export function resolveDistrictMeta(address: string) {
  const lower = address.toLowerCase();
  return (
    SEATTLE_DISTRICTS.find((d) => d.keys.some((k) => lower.includes(k))) ??
    SEATTLE_DISTRICTS[0]
  );
}

function stripJsonFences(raw: string): string {
  const match = raw.trim().match(/```(?:json)?\s*([\s\S]*?)```/);
  return match ? match[1].trim() : raw.trim();
}

async function callAnthropic(system: string, userMessage: string, maxTokens: number) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: userMessage }],
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };
  return data.content?.[0]?.text ?? null;
}

export async function runLiveTavilyAndClaudeBrief(
  address: string
): Promise<BlockWatchBrief | null> {
  const tavilyKey = process.env.TAVILY_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!tavilyKey || !anthropicKey) return null;

  const meta = resolveDistrictMeta(address);
  const tavilyRes = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: tavilyKey,
      query: `${meta.neighborhood} Seattle ${address} SDCI SDOT public comment City Council`,
      search_depth: "advanced",
      max_results: 8,
      include_domains: [
        "seattle.gov",
        "cosaccela.seattle.gov",
        "kingcounty.gov",
        "myballard.com",
        "theurbanist.org",
        "capitolhillseattle.com",
      ],
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!tavilyRes.ok) return null;

  const tavilyJson = (await tavilyRes.json()) as { results?: TavilyResult[] };
  const results = tavilyJson.results ?? [];
  if (results.length === 0) return null;

  const rootDir = path.resolve(process.cwd(), "..");
  const [promptText, schemaText] = await Promise.all([
    fs.readFile(path.join(rootDir, "ai", "prompts", "extract_brief.md"), "utf-8"),
    fs.readFile(path.join(rootDir, "ai", "schemas", "card.json"), "utf-8"),
  ]);

  const rawText = await callAnthropic(
    promptText,
    `Address: ${address}\nNeighborhood: ${meta.neighborhood}\nDistrict: ${meta.district}\nCouncil Member: ${meta.council_member}\nCouncil Email: ${meta.council_email}\n\nSchema:\n${schemaText}\n\nTavily Results:\n${JSON.stringify(results, null, 2)}\n\nReturn ONLY valid JSON.`,
    3000
  );
  if (!rawText) return null;

  const parsed = JSON.parse(stripJsonFences(rawText)) as BlockWatchBrief;
  if (!parsed?.cards?.length) return null;

  return {
    ...parsed,
    neighborhood: parsed.neighborhood || meta.neighborhood,
    address,
    district: parsed.district || meta.district,
    council_member: parsed.council_member || meta.council_member,
    council_email: parsed.council_email || meta.council_email,
    mode: "live",
  };
}

export async function runLiveClaudeDraft(params: {
  card: CivicCard;
  address?: string;
  stance?: CommentStance;
  tone?: CommentTone;
  language?: Language;
}): Promise<DraftedComment | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;

  const promptPath = path.resolve(
    process.cwd(),
    "..",
    "ai",
    "prompts",
    "draft_comment.md"
  );
  const systemPrompt = await fs.readFile(promptPath, "utf-8");

  const rawText = await callAnthropic(
    systemPrompt,
    `Card:\n${JSON.stringify(params.card, null, 2)}\n\nResident Address: ${
      params.address || "Seattle"
    }\nStance: ${params.stance || "concern"}\nTone: ${
      params.tone || "neighbor"
    }\nLanguage: ${params.language || "en"}\n\nReturn ONLY JSON with keys: to, subject, body.`,
    900
  );
  if (!rawText) return null;

  const parsed = JSON.parse(stripJsonFences(rawText)) as DraftedComment;
  if (!parsed.to || !parsed.subject || !parsed.body) return null;
  return parsed;
}
