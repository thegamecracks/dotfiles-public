/**
 * HTTP headers logger
 *
 * Appends one JSON line per provider request to `$AGENT_DIR/http-headers.jsonl`,
 * where AGENT_DIR is the agent config directory (getAgentDir(): PI_CODING_AGENT_DIR
 * / --agent-dir, else ~/.pi/agent).
 *
 * Why two hooks?
 * `before_provider_request` carries only the request *payload*; the assembled HTTP
 * headers are exposed by `before_provider_headers`, which fires just before it.
 * So headers are snapshotted in that hook and written by the `before_provider_request`
 * handler, keeping one record per request aligned with the payload stage.
 * Transports that do not expose the headers stage log `"headers": null` rather
 * than reusing the previous request's headers.
 *
 * Secrets: header values whose name matches SENSITIVE are written as
 * "[redacted]" so `authorization` / `x-api-key` never land on disk. Set
 * PI_HTTP_HEADERS_REDACT=0 to log raw values when debugging auth.
 *
 * Record shape:
 *   { ts, sessionId, provider, model, headers }
 * Header values of `null` mean an extension deleted that header (the
 * before_provider_headers contract), not that it was sent as JSON null.
 */

import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  getAgentDir,
  type ExtensionAPI,
} from "@earendil-works/pi-coding-agent";
import type { ProviderHeaders } from "@earendil-works/pi-ai";

const LOG_FILE = "http-headers.jsonl";

const REDACT = process.env.PI_HTTP_HEADERS_REDACT !== "0";
/**
 * Substring match, not an allow-list: gateways invent names like
 * `cf-aig-authorization`, `x-goog-api-key`, `anthropic-auth-token`.
 */
const SENSITIVE = /authorization|api[-_]?key|token|secret|password|cookie/i;

/** Headers captured by `before_provider_headers` for the request about to be sent. */
let pendingHeaders: ProviderHeaders | undefined;

/** Only complain about an unwritable log once per process, not once per request. */
let reportedWriteError = false;

function redact(headers: ProviderHeaders): ProviderHeaders {
  if (!REDACT) return headers;

  const redacted: ProviderHeaders = {};
  for (const [name, value] of Object.entries(headers)) {
    redacted[name] =
      value !== null && SENSITIVE.test(name) ? "[redacted]" : value;
  }
  return redacted;
}

export default function (pi: ExtensionAPI) {
  pi.on("before_provider_headers", (event) => {
    pendingHeaders = { ...event.headers };
  });

  pi.on("before_provider_request", (_event, ctx) => {
    const headers = pendingHeaders ? redact(pendingHeaders) : null;
    pendingHeaders = undefined;

    const record = {
      ts: new Date().toISOString(),
      sessionId: ctx.sessionManager.getSessionId(),
      provider: ctx.model?.provider,
      model: ctx.model?.id,
      headers,
    };

    const logFile = join(getAgentDir(), LOG_FILE);
    try {
      mkdirSync(getAgentDir(), { recursive: true });
      appendFileSync(logFile, `${JSON.stringify(record)}\n`, "utf8");
    } catch (error) {
      // Logging must never fail a provider request.
      if (!reportedWriteError) {
        reportedWriteError = true;
        console.error(`http-headers: cannot write ${logFile}:`, error);
      }
    }

    return undefined;
  });
}
