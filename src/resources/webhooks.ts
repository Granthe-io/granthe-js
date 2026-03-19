import { InvalidSignatureError } from "../errors";
import type { WebhookEvent } from "../types";

export class Webhooks {
  private secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  /**
   * Verify a webhook signature and return the parsed event.
   * Works in both Node.js (crypto module) and browsers (SubtleCrypto).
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

  private async computeHmac(payload: Uint8Array): Promise<string> {
    // Node.js environment
    if (typeof process !== "undefined" && process.versions?.node) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const nodeCrypto = require("node:crypto") as typeof import("node:crypto");
      return "sha256=" + nodeCrypto.createHmac("sha256", this.secret).update(payload).digest("hex");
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
    return "sha256=" + Array.from(new Uint8Array(sig))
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
