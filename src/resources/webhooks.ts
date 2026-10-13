import { InvalidSignatureError } from "../errors";
import type { WebhookEvent } from "../types";

export class Webhooks {
  private secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  /**
   * Verify a legacy `X-Decane-Signature` header and return the parsed event.
   * Works in both Node.js (crypto module) and browsers (SubtleCrypto).
   *
   * @deprecated The legacy signature has no timestamp, so it allows replays.
   * Use `constructEvent` or `verifySignature` with the `Decane-Signature` header.
   */
  async verify(payload: string | Uint8Array, signature: string): Promise<WebhookEvent> {
    const payloadBytes =
      typeof payload === "string" ? new TextEncoder().encode(payload) : payload;

    const expected = await this.computeHmac(payloadBytes);

    if (!timingSafeEqual(expected, signature)) {
      throw new InvalidSignatureError();
    }

    const data = JSON.parse(
      typeof payload === "string" ? payload : new TextDecoder().decode(payload),
    );

    return {
      id: data.id ?? "",
      type: data.event ?? data.type ?? "",
      data: data.data ?? {},
      created_at: data.timestamp ?? data.created_at,
    };
  }

  /** Check if a webhook signature is valid without throwing. */
  async isValid(payload: string | Uint8Array, signature: string): Promise<boolean> {
    try {
      await this.verify(payload, signature);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Verify a `Decane-Signature` header (`t=<unix seconds>,v1=<hex>`).
   * The signed message is `"<t>."` followed by the raw body.
   * Resolves false if the header is malformed, the timestamp is more than
   * `toleranceSeconds` (default 300) from now, or no `v1` value matches.
   */
  async verifySignature(
    payload: string | Uint8Array,
    header: string,
    toleranceSeconds = 300,
  ): Promise<boolean> {
    if (!header) return false;
    let timestamp: number | undefined;
    const candidates: string[] = [];
    for (const part of header.split(",")) {
      const idx = part.indexOf("=");
      if (idx < 0) continue;
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      if (key === "t") {
        if (!/^-?\d+$/.test(value)) return false;
        timestamp = parseInt(value, 10);
      } else if (key === "v1") {
        candidates.push(value);
      }
    }
    if (timestamp === undefined || candidates.length === 0) return false;
    if (Math.abs(Date.now() / 1000 - timestamp) > toleranceSeconds) return false;

    const enc = new TextEncoder();
    const body = typeof payload === "string" ? enc.encode(payload) : payload;
    const prefix = enc.encode(`${timestamp}.`);
    const message = new Uint8Array(prefix.length + body.length);
    message.set(prefix, 0);
    message.set(body, prefix.length);

    const expected = await this.hmacHex(message);
    let ok = false;
    for (const c of candidates) {
      if (timingSafeEqual(expected, c)) ok = true;
    }
    return ok;
  }

  /**
   * Verify a `Decane-Signature` header and return the parsed event.
   * Throws InvalidSignatureError if verification fails.
   */
  async constructEvent(
    payload: string | Uint8Array,
    header: string,
    toleranceSeconds = 300,
  ): Promise<WebhookEvent> {
    if (!(await this.verifySignature(payload, header, toleranceSeconds))) {
      throw new InvalidSignatureError();
    }
    const data = JSON.parse(
      typeof payload === "string" ? payload : new TextDecoder().decode(payload),
    );
    return {
      id: data.id ?? "",
      type: data.event ?? data.type ?? "",
      data: data.data ?? {},
      created_at: data.timestamp ?? data.created_at,
    };
  }

  private async computeHmac(payload: Uint8Array): Promise<string> {
    return "sha256=" + (await this.hmacHex(payload));
  }

  private async hmacHex(payload: Uint8Array): Promise<string> {
    // Node.js environment
    if (typeof process !== "undefined" && process.versions?.node) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const nodeCrypto = require("node:crypto") as typeof import("node:crypto");
      return nodeCrypto.createHmac("sha256", this.secret).update(payload).digest("hex");
    }

    // Browser / Edge runtime (SubtleCrypto)
    const keyData = new TextEncoder().encode(this.secret);
    const key = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const sig = await crypto.subtle.sign("HMAC", key, payload.buffer as ArrayBuffer);
    return Array.from(new Uint8Array(sig))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
}

/** Constant-time string comparison. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}
