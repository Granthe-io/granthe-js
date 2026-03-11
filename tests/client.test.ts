import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { Flow, FlowError, InvalidSignatureError } from "../src";

describe("Flow", () => {
  it("requires apiKey", () => {
    expect(() => new Flow({ apiKey: "" })).toThrow("apiKey is required");
  });

  it("creates client with all resources", () => {
    const flow = new Flow({ apiKey: "test_key" });
    expect(flow.invoices).toBeDefined();
    expect(flow.payouts).toBeDefined();
    expect(flow.wallets).toBeDefined();
    expect(flow.swaps).toBeDefined();
    expect(flow.webhooks).toBeDefined();
  });
});

describe("Webhooks", () => {
  const secret = "whsec_test123";

  it("verifies valid signature", async () => {
    const flow = new Flow({ apiKey: "test_key", webhookSecret: secret });
    const payload = JSON.stringify({ id: "evt_1", type: "invoice.paid", data: { id: "inv_1" } });
    const sig = createHmac("sha256", secret).update(payload).digest("hex");

    const event = await flow.webhooks.verify(payload, sig);
    expect(event.type).toBe("invoice.paid");
    expect(event.data.id).toBe("inv_1");
  });

  it("rejects invalid signature", async () => {
    const flow = new Flow({ apiKey: "test_key", webhookSecret: secret });
    await expect(flow.webhooks.verify('{"test":true}', "badsig")).rejects.toThrow(
      InvalidSignatureError,
    );
  });

  it("isValid returns boolean", async () => {
    const flow = new Flow({ apiKey: "test_key", webhookSecret: secret });
    const payload = '{"id":"evt_1","type":"test"}';
    const sig = createHmac("sha256", secret).update(payload).digest("hex");

    expect(await flow.webhooks.isValid(payload, sig)).toBe(true);
    expect(await flow.webhooks.isValid(payload, "wrong")).toBe(false);
  });
});

describe("Errors", () => {
  it("FlowError has correct properties", () => {
    const err = new FlowError("test", "test_code", 400);
    expect(err.message).toBe("test");
    expect(err.code).toBe("test_code");
    expect(err.status).toBe(400);
    expect(err.name).toBe("FlowError");
  });
});
