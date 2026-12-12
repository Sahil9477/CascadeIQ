import { NextRequest, NextResponse } from "next/server";
import type { CivicCard, CommentStance, CommentTone, DraftedComment, Language } from "@/types/brief";
import { runLiveClaudeDraft } from "@/lib/liveClients";

interface DraftBody {
  card: CivicCard;
  address?: string;
  stance?: CommentStance;
  tone?: CommentTone;
  language?: Language;
  mode?: "cached" | "live";
}

function buildDeterministicDraft({
  card,
  address,
  stance = "concern",
  tone = "neighbor",
  language = "en",
}: DraftBody): DraftedComment {
  const recipientEmail = card.council_email || "dan.strauss@seattle.gov";
  const isSoundTransit = recipientEmail.includes("soundtransit.org");
  const recipientName = isSoundTransit
    ? `Sound Transit Ballard Link Team (cc: ${card.council_member || "District 6"})`
    : card.council_member || "District 6";
  const projectNumber = card.project_number;
  const blockLine = address?.trim() || "Ballard";

  if (language === "es") {
    const titleEs = card.es?.title || card.title;
    const stanceSentenceEs: Record<CommentStance, string> = {
      concern:
        "Comparto mi preocupación sobre el impacto en el tráfico peatonal, la visibilidad en los cruces y la pérdida de estacionamiento o árboles en la cuadra.",
      support:
        "Apoyo el avance de este proyecto siempre que se mantengan aceras seguras, buena iluminación y acceso confiable al transporte público.",
      question:
        "Solicito aclaración pública sobre las medidas de mitigación de ruido, horarios de construcción y acceso seguro para peatones durante la obra.",
    };
    const closingEs =
      tone === "concise"
        ? "Gracias por registrar este comentario antes de la fecha límite."
        : tone === "detailed"
          ? "Le pido que el equipo de SDCI y SDOT publique respuestas específicas sobre seguridad peatonal, carga en el callejón y cobertura arbórea antes de cerrar la revisión."
          : "Agradezco mucho que incluya la perspectiva de quienes caminamos y vivimos en esta cuadra todos los días.";

    return {
      to: recipientEmail,
      subject: `Comentario público — Proyecto #${projectNumber} (${titleEs})`,
      body: [
        `Estimado/a representante (${recipientName}):`,
        "",
        `Le escribo como residente cerca de ${blockLine} respecto al Proyecto #${projectNumber}: ${titleEs} (fecha límite: ${card.deadline}).`,
        "",
        stanceSentenceEs[stance],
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
    tone === "concise"
      ? "Thank you for entering this comment into the official record."
      : tone === "detailed"
        ? "Specifically, please confirm how SDCI and SDOT will audit curb-lane sightlines, loading bay hours, and ADA sidewalk clearances during both construction and operation."
        : "As someone who walks this corridor daily, I appreciate your office making sure nearby residents are heard before the design locks.";

  return {
    to: recipientEmail,
    subject: `Public Comment — Project #${projectNumber} (${card.title})`,
    body: [
      `Dear ${recipientName},`,
      "",
      `I am writing as a resident near ${blockLine} regarding Project #${projectNumber}: ${card.title} (public comment deadline: ${card.deadline}).`,
      "",
      stanceSentenceEn[stance],
      "",
      closingEn,
      "",
      "Sincerely,",
      `Resident near ${blockLine}`,
    ].join("\n"),
  };
}

export async function POST(req: NextRequest) {
  const payload = (await req.json()) as DraftBody;
  if (!payload?.card?.title) {
    return NextResponse.json({ error: "Missing card payload" }, { status: 400 });
  }

  const defaultLive = (process.env.USE_CACHED_DEMO ?? "true").toLowerCase() === "false";
  const shouldTryLive = payload.mode ? payload.mode === "live" : defaultLive;
  const backendUrl = process.env.BACKEND_URL || "http://localhost:8000";

  if (shouldTryLive) {
    try {
      const res = await fetch(`${backendUrl}/api/draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        return NextResponse.json(await res.json());
      }
    } catch {
      // Try direct Claude API fallback if ANTHROPIC_API_KEY is present
    }

    try {
      const directDraft = await runLiveClaudeDraft(payload);
      if (directDraft) {
        return NextResponse.json(directDraft);
      }
    } catch {
      // Fallback to deterministic draft
    }
  }

  return NextResponse.json(buildDeterministicDraft(payload));
}
