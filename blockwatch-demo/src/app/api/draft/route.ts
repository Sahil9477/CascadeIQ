import { NextRequest, NextResponse } from "next/server";
import type { CivicCard, CommentStance, CommentTone, DraftedComment, Language } from "@/types/brief";
import {
  checkRateLimit,
  clampString,
  clientKey,
  readJsonBody,
  sanitizeEmail,
} from "@/lib/safe";

interface DraftBody {
  card: CivicCard;
  address?: string;
  stance?: CommentStance;
  tone?: CommentTone;
  language?: Language;
}

function buildDeterministicDraft({
  card,
  address,
  stance = "concern",
  tone = "neighbor",
  language = "en",
}: DraftBody): DraftedComment {
  const recipientEmail = sanitizeEmail(card.council_email, "dan.strauss@seattle.gov");
  const isSoundTransit = recipientEmail.toLowerCase().includes("soundtransit.org");
  const recipientName = isSoundTransit
    ? `Sound Transit Ballard Link Team (cc: ${clampString(card.council_member, 80, "District 6")})`
    : clampString(card.council_member, 80, "District 6");
  const projectNumber = clampString(card.project_number, 64, "N/A");
  const blockLine = clampString(address, 200, "Ballard");
  const title = clampString(card.title, 200, "Project update");
  const deadline = clampString(card.deadline, 32, "");

  const safeStance: CommentStance =
    stance === "support" || stance === "question" || stance === "concern" ? stance : "concern";
  const safeTone: CommentTone =
    tone === "concise" || tone === "detailed" || tone === "neighbor" ? tone : "neighbor";

  if (language === "es") {
    const titleEs = clampString(card.es?.title, 200, title);
    const stanceSentenceEs: Record<CommentStance, string> = {
      concern:
        "Comparto mi preocupación sobre el impacto en el tráfico peatonal, la visibilidad en los cruces y la pérdida de estacionamiento o árboles en la cuadra.",
      support:
        "Apoyo el avance de este proyecto siempre que se mantengan aceras seguras, buena iluminación y acceso confiable al transporte público.",
      question:
        "Solicito aclaración pública sobre las medidas de mitigación de ruido, horarios de construcción y acceso seguro para peatones durante la obra.",
    };
    const closingEs =
      safeTone === "concise"
        ? "Gracias por registrar este comentario antes de la fecha límite."
        : safeTone === "detailed"
          ? "Le pido que el equipo de SDCI y SDOT publique respuestas específicas sobre seguridad peatonal, carga en el callejón y cobertura arbórea antes de cerrar la revisión."
          : "Agradezco mucho que incluya la perspectiva de quienes caminamos y vivimos en esta cuadra todos los días.";

    return {
      to: recipientEmail,
      subject: `Comentario público — Proyecto #${projectNumber} (${titleEs})`,
      body: [
        `Estimado/a representante (${recipientName}):`,
        "",
        `Le escribo como residente cerca de ${blockLine} respecto al Proyecto #${projectNumber}: ${titleEs} (fecha límite: ${deadline}).`,
        "",
        stanceSentenceEs[safeStance],
        "",
        closingEs,
        "",
        "Atentamente,",
        `Residente de ${blockLine}`,
      ].join("\n"),
    };
  }

  const stanceSentenceEn: Record<CommentStance, string> = {
    concern:
      "I am asking the city to require clear mitigation for sidewalk safety, alley loading noise, and street-tree preservation before approving final plans.",
    support:
      "I support moving this project forward with strong street-level activation, protected pedestrian crossings, and reliable transit access.",
    question:
      "Before the comment window closes, could your office clarify how construction staging, pedestrian detours, and neighborhood feedback will be incorporated?",
  };

  const closingEn =
    safeTone === "concise"
      ? "Thank you for entering this comment into the official record."
      : safeTone === "detailed"
        ? "Specifically, please confirm how SDCI and SDOT will audit curb-lane sightlines, loading bay hours, and ADA sidewalk clearances during both construction and operation."
        : "As someone who walks this corridor daily, I appreciate your office making sure nearby residents are heard before the design locks.";

  return {
    to: recipientEmail,
    subject: `Public Comment — Project #${projectNumber} (${title})`,
    body: [
      `Dear ${recipientName},`,
      "",
      `I am writing as a resident near ${blockLine} regarding Project #${projectNumber}: ${title} (public comment deadline: ${deadline}).`,
      "",
      stanceSentenceEn[safeStance],
      "",
      closingEn,
      "",
      "Sincerely,",
      `Resident near ${blockLine}`,
    ].join("\n"),
  };
}

export async function POST(req: NextRequest) {
  const rl = checkRateLimit(`draft:${clientKey(req)}`, 20);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const parsed = await readJsonBody<DraftBody>(req, 16_384);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  const payload = parsed.data;
  if (!payload?.card?.title) {
    return NextResponse.json({ error: "Missing card payload" }, { status: 400 });
  }

  // Deterministic draft only — no live Anthropic / backend calls from this host.
  return NextResponse.json(buildDeterministicDraft(payload));
}
