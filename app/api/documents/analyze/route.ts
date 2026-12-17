import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Next.js Route Segment Configurations for Heavy Multi-Page Document Payloads
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120; // 2 minutes to allow multi-page Gemini OCR and processing
export const fetchCache = "force-no-store";

/**
 * IMPORTANT: this route never invents a result.
 * If Gemini is not configured, or the call fails, it answers 503 with
 * { error: "AI_UNAVAILABLE" } so the app can mark the file "pending manual review"
 * instead of showing a made-up PASS on a legal / tax document.
 */
function unavailable(message: string) {
  return NextResponse.json({ error: "AI_UNAVAILABLE", message }, { status: 503 });
}

export async function POST(req: NextRequest) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    const { fileBase64, fileKey, mimeType, expectedType } = body || {};

    if (!fileBase64 && !fileKey) {
      return NextResponse.json(
        { error: "Either 'fileBase64' or 'fileKey' must be provided for document analysis" },
        { status: 400 }
      );
    }

    if (!mimeType) {
      return NextResponse.json(
        { error: "Missing required 'mimeType' field (e.g. application/pdf)" },
        { status: 400 }
      );
    }

    // Retrieving files by storage key (R2/S3) is not implemented in this build.
    if (!fileBase64) {
      return NextResponse.json(
        { error: "NOT_IMPLEMENTED", message: "Analysis by 'fileKey' needs the R2 storage integration, which is not set up. Send 'fileBase64' instead." },
        { status: 501 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY") {
      return unavailable("GEMINI_API_KEY is not configured on the server.");
    }

    const cleanBase64 = String(fileBase64).replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, "");
    const requestedExpectedType =
      expectedType || "Form W-2 | 1099-MISC | Operating Agreement | Articles of Incorporation";

    const ai = new GoogleGenAI({ apiKey });

    let parsed: any = null;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              { inlineData: { data: cleanBase64, mimeType } },
              {
                text: `You are the lead AI Document Verification Clerk for Lexicore Suite.
                Expected document type: "${requestedExpectedType}".

                Produce strict JSON conforming to this exact schema:
                {
                  "complianceStatus": "PASS" | "WARNING" | "REJECT",
                  "detectedType": "Detected formal document name (e.g. Form W-2, 1099-MISC, Operating Agreement, Articles of Incorporation)",
                  "confidenceScore": 0.98,
                  "mismatches": ["reasons if status is WARNING or REJECT, empty array if PASS"],
                  "extractedMetadata": {
                    "taxYearOrEffectiveDate": "Tax year (e.g. 2025) or effective date string, or null",
                    "issuingEntity": "Employer, Government Agency, or Corporate Entity name, or null",
                    "recipientName": "Client, Employee, or Taxpayer name, or null",
                    "maskedTaxId": "***-**-1234 (mask all but the last 4 digits), or null",
                    "declaredAmounts": [
                      { "label": "string", "amount": 0.00 }
                    ]
                  }
                }

                Only report values you can actually read in the document. Use null when unsure.
                Ensure your response is valid raw JSON only.`,
              },
            ],
          },
        ],
        config: { responseMimeType: "application/json" },
      });

      if (response.text) parsed = JSON.parse(response.text);
    } catch (genAiError: any) {
      console.warn("[Gemini API error]:", genAiError?.message);
      return unavailable("The Gemini request failed. Try again later.");
    }

    if (!parsed || typeof parsed !== "object") {
      return unavailable("Gemini returned no usable result.");
    }

    const meta = parsed.extractedMetadata || {};
    const status = ["PASS", "WARNING", "REJECT"].includes(parsed.complianceStatus)
      ? parsed.complianceStatus
      : "WARNING"; // anything we can't interpret needs a human, never an automatic PASS

    return NextResponse.json({
      complianceStatus: status,
      detectedType: parsed.detectedType || parsed.documentTypeDetected || "Unknown",
      confidenceScore: typeof parsed.confidenceScore === "number" ? parsed.confidenceScore : null,
      mismatches: Array.isArray(parsed.mismatches) ? parsed.mismatches : [],
      extractedMetadata: {
        taxYearOrEffectiveDate: meta.taxYearOrEffectiveDate ?? parsed.taxYearOrDate ?? null,
        issuingEntity: meta.issuingEntity ?? parsed.issuingEntity ?? null,
        recipientName: meta.recipientName ?? parsed.recipientName ?? null,
        maskedTaxId: meta.maskedTaxId ?? parsed.maskedTinOrSsn ?? null,
        declaredAmounts: Array.isArray(meta.declaredAmounts) ? meta.declaredAmounts : [],
      },
    });
  } catch (error: any) {
    console.error("[Lexicore Document Pre-Flight Error]:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to analyze document via Gemini multimodal pipeline" },
      { status: 500 }
    );
  }
}
