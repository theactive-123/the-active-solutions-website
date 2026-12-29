import "server-only";
import { visitorHeaders } from "./client-ip";

type FormKind = "newsletter" | "contact" | "partner" | "schedule";

/** Reads the CRM settings at request time. Values are trimmed: a pasted trailing space or newline breaks the key check. */
export function crmConfig() {
  const baseUrl = process.env.CRM_BASE_URL?.trim() ?? "";
  const apiKey = process.env.CRM_SITE_API_KEY?.trim() ?? "";
  let baseUrlValid = false;
  try {
    baseUrlValid = /^https?:$/.test(new URL(baseUrl).protocol);
  } catch {}
  const apiKeyValid = /^[a-f0-9]{64}$/i.test(apiKey);
  return { baseUrl, apiKey, baseUrlValid, apiKeyValid, configured: !!baseUrl && !!apiKey };
}

export async function sendCrmLead(
  form: FormKind,
  fields: Record<string, unknown>,
  request?: Request,
  submittedUrl?: unknown
): Promise<boolean> {
  let pageUrl: string | undefined;
  if (request) {
    // A reverse proxy may expose an internal origin in request.url.
    const origin = request.headers.get("origin") || new URL(request.url).origin;
    for (const candidate of [submittedUrl, request.headers.get("referer")]) {
      if (typeof candidate !== "string") continue;
      try {
        const url = new URL(candidate);
        if (!["https:", "http:"].includes(url.protocol) || url.origin !== origin || url.username || url.password) continue;
        url.hash = "";
        pageUrl = url.href;
        break;
      } catch {
        // Try the browser referrer if the submitted URL was malformed.
      }
    }
  }
  const { baseUrl, apiKey, baseUrlValid, apiKeyValid } = crmConfig();
  if (!baseUrlValid || !apiKeyValid) {
    console.error(`CRM delivery skipped: ${!baseUrlValid ? "CRM_BASE_URL is not a valid URL" : "CRM_SITE_API_KEY must be 64 hex characters"}.`);
    return false;
  }

  try {
    const response = await fetch(
      new URL("/api/custom-lead", baseUrl),
      {
        method: "POST",
        headers: {
          // The visitor's real IP, browser and known location (Cloudflare/Vercel/Hostinger aware),
          // so the CRM records the visitor and not this website's server.
          ...(request ? visitorHeaders(request) : {}),
          "Content-Type": "application/json",
          "x-crm-api-key": apiKey,
        },
        body: JSON.stringify({
          type: "form",
          source: `nextjs-${form}-form`,
          data: {
            form_type: form,
            fields: pageUrl ? { ...fields, page_url: pageUrl } : fields,
            ...(pageUrl ? { url: pageUrl } : {}),
          },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );
    if (!response.ok) {
      console.error("CRM lead delivery failed:", form, response.status);
      return false;
    }
    const result = await response.json();
    if (result.success !== true || typeof result.lead_id !== "string") {
      console.error("CRM returned an unexpected response:", form);
      return false;
    }
    return true;
  } catch {
    console.error("CRM lead delivery failed:", form, "network or response error");
    return false;
  }
}