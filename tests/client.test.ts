import { describe, it, expect, vi, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { Decane, DecaneError, InvalidSignatureError } from "../src";

describe("Decane", () => {
  it("requires apiKey", () => {
    expect(() => new Decane({ apiKey: "" })).toThrow("apiKey is required");
  });

  it("creates client with all resources", () => {
    const decane = new Decane({ apiKey: "test_key" });
    expect(decane.invoices).toBeDefined();
    expect(decane.payouts).toBeDefined();
    expect(decane.wallets).toBeDefined();
    expect(decane.swaps).toBeDefined();
    expect(decane.webhooks).toBeDefined();
  });
});

describe("Webhooks", () => {
  const secret = "whsec_test123";

  it("verifies valid signature", async () => {
    const decane = new Decane({ apiKey: "test_key", webhookSecret: secret });
    const payload = JSON.stringify({ id: "evt_1", type: "invoice.paid", data: { id: "inv_1" } });
    const sig = "sha256=" + createHmac("sha256", secret).update(payload).digest("hex");

    const event = await decane.webhooks.verify(payload, sig);
    expect(event.type).toBe("invoice.paid");
    expect(event.data.id).toBe("inv_1");
  });

  it("rejects invalid signature", async () => {
    const decane = new Decane({ apiKey: "test_key", webhookSecret: secret });
    await expect(decane.webhooks.verify('{"test":true}', "badsig")).rejects.toThrow(
      InvalidSignatureError,
    );
  });

  it("isValid returns boolean", async () => {
    const decane = new Decane({ apiKey: "test_key", webhookSecret: secret });
    const payload = '{"id":"evt_1","type":"test"}';
    const sig = "sha256=" + createHmac("sha256", secret).update(payload).digest("hex");

    expect(await decane.webhooks.isValid(payload, sig)).toBe(true);
    expect(await decane.webhooks.isValid(payload, "wrong")).toBe(false);
  });
});

describe("Webhooks (Decane-Signature)", () => {
  const secret = "whsec_test123";
  const body = '{"id":"evt_1","event":"invoice.completed","created":1700000000,"data":{"id":"inv_1"}}';
  const sign = (s: string, b: string, t: number) =>
    `t=${t},v1=` + createHmac("sha256", s).update(`${t}.${b}`).digest("hex");
  const now = () => Math.floor(Date.now() / 1000);
  const decane = new Decane({ apiKey: "test_key", webhookSecret: secret });

  it("accepts a valid signature, with spaces and unknown parts", async () => {
    const h = sign(secret, body, now());
    expect(await decane.webhooks.verifySignature(body, h)).toBe(true);
    expect(await decane.webhooks.verifySignature(new TextEncoder().encode(body), h)).toBe(true);
    expect(await decane.webhooks.verifySignature(body, h.replace(",", ", ") + ", v0=zz")).toBe(true);
  });

  it("matches a fixed vector", async () => {
    const h = sign(secret, body, 1700000000);
    expect(await decane.webhooks.verifySignature(body, h, 1e9)).toBe(true);
  });

  it("rejects wrong secret, tampered body, old timestamp, garbage", async () => {
    const t = now();
    expect(await decane.webhooks.verifySignature(body, sign("other", body, t))).toBe(false);
    expect(await decane.webhooks.verifySignature(body + " ", sign(secret, body, t))).toBe(false);
    const old = sign(secret, body, t - 301);
    expect(await decane.webhooks.verifySignature(body, old)).toBe(false);
    expect(await decane.webhooks.verifySignature(body, old, 600)).toBe(true);
    expect(await decane.webhooks.verifySignature(body, "garbage")).toBe(false);
  });

  it("constructEvent parses or throws", async () => {
    const event = await decane.webhooks.constructEvent(body, sign(secret, body, now()));
    expect(event.type).toBe("invoice.completed");
    await expect(
      decane.webhooks.constructEvent(body, sign(secret, body, now() - 1000)),
    ).rejects.toThrow(InvalidSignatureError);
  });
});

describe("Idempotency-Key", () => {
  afterEach(() => vi.unstubAllGlobals());

  const mockFetch = () => {
    const fn = vi.fn(async () => new Response(JSON.stringify({ id: "x", payouts: [] }), { status: 200 }));
    vi.stubGlobal("fetch", fn);
    return fn;
  };
  const headerOf = (fn: ReturnType<typeof mockFetch>) =>
    ((fn.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>)["Idempotency-Key"];

  it("sends the given key on invoice create", async () => {
    const fn = mockFetch();
    const decane = new Decane({ apiKey: "test_key" });
    await decane.invoices.create({ amount: 1, currency: "USD" } as never, { idempotencyKey: "order-42" });
    expect(headerOf(fn)).toBe("order-42");
  });

  it("sends the given key on payout and batch", async () => {
    const fn = mockFetch();
    const decane = new Decane({ apiKey: "test_key" });
    await decane.payouts.create({ amount: 1 } as never, { idempotencyKey: "p-1" });
    expect(headerOf(fn)).toBe("p-1");
    fn.mockClear();
    await decane.payouts.createBatch([], undefined, { idempotencyKey: "b-1" });
    expect(headerOf(fn)).toBe("b-1");
  });

  it("generates a UUID when none is given", async () => {
    const fn = mockFetch();
    const decane = new Decane({ apiKey: "test_key" });
    await decane.invoices.create({ amount: 1, currency: "USD" } as never);
    expect(headerOf(fn)).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});

describe("Errors", () => {
  it("DecaneError has correct properties", () => {
    const err = new DecaneError("test", "test_code", 400);
    expect(err.message).toBe("test");
    expect(err.code).toBe("test_code");
    expect(err.status).toBe(400);
    expect(err.name).toBe("DecaneError");
  });
});
