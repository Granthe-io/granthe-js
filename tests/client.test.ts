import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { Granthe, GrantheError, InvalidSignatureError } from "../src";

describe("Granthe", () => {
  it("requires apiKey", () => {
    expect(() => new Granthe({ apiKey: "" })).toThrow("apiKey is required");
  });

  it("creates client with all resources", () => {
    const granthe = new Granthe({ apiKey: "test_key" });
    expect(granthe.invoices).toBeDefined();
    expect(granthe.payouts).toBeDefined();
    expect(granthe.wallets).toBeDefined();
    expect(granthe.swaps).toBeDefined();
    expect(granthe.webhooks).toBeDefined();
  });
});

describe("Webhooks", () => {
  const secret = "whsec_test123";

  it("verifies valid signature", async () => {
    const granthe = new Granthe({ apiKey: "test_key", webhookSecret: secret });
    const payload = JSON.stringify({ id: "evt_1", type: "invoice.paid", data: { id: "inv_1" } });
    const sig = "sha256=" + createHmac("sha256", secret).update(payload).digest("hex");

    const event = await granthe.webhooks.verify(payload, sig);
    expect(event.type).toBe("invoice.paid");
    expect(event.data.id).toBe("inv_1");
  });

  it("rejects invalid signature", async () => {
    const granthe = new Granthe({ apiKey: "test_key", webhookSecret: secret });
    await expect(granthe.webhooks.verify('{"test":true}', "badsig")).rejects.toThrow(
      InvalidSignatureError,
    );
  });

  it("isValid returns boolean", async () => {
    const granthe = new Granthe({ apiKey: "test_key", webhookSecret: secret });
    const payload = '{"id":"evt_1","type":"test"}';
    const sig = "sha256=" + createHmac("sha256", secret).update(payload).digest("hex");

    expect(await granthe.webhooks.isValid(payload, sig)).toBe(true);
    expect(await granthe.webhooks.isValid(payload, "wrong")).toBe(false);
  });
});

describe("Errors", () => {
  it("GrantheError has correct properties", () => {
    const err = new GrantheError("test", "test_code", 400);
    expect(err.message).toBe("test");
    expect(err.code).toBe("test_code");
    expect(err.status).toBe(400);
    expect(err.name).toBe("GrantheError");
  });
});
