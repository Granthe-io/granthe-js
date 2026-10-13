# decane

Official TypeScript SDK for Decane — institutional liquidity rail for crypto settlement.

> **Renamed from granthe.** The old npm package name was `granthe`. The API and webhook formats are unchanged, and the server still sends `Granthe-Signature` (and `X-Granthe-Signature`) for older integrations alongside the new `Decane-*` headers.

[![npm](https://img.shields.io/npm/v/decane-sdk)](https://www.npmjs.com/package/decane-sdk)

## Install

```bash
npm install decane-sdk
```

## Quick Start

```typescript
import { Decane } from "decane-sdk";

const decane = new Decane({ apiKey: "gr_..." });

// Create a payment invoice
const invoice = await decane.invoices.create({
  amount: 100,
  crypto_currency: "USDT",
  network: "tron",
  description: "Premium Plan",
}, { idempotencyKey: "order-1042" }); // optional, safe to retry
console.log(`Pay to: ${invoice.wallet_address}`);

// Request a payout
const payout = await decane.payouts.create({
  amount: 50,
  currency: "USDT",
  network: "tron",
  recipient_address: "TXyz...recipientAddress",
}, { idempotencyKey: "payout-1042" }); // optional, safe to retry
```

## Resources

### Invoices

```typescript
await decane.invoices.create({ amount: 100, crypto_currency: "USDT", network: "tron" }, { idempotencyKey: "order-1042" });
await decane.invoices.get("inv_abc123");
await decane.invoices.list({ status: "paid", page: 1, limit: 20 });
await decane.invoices.cancel("inv_abc123");
```

### Payouts

```typescript
await decane.payouts.create({ amount: 50, currency: "USDT", network: "tron", recipient_address: "TXyz..." }, { idempotencyKey: "payout-1042" });
await decane.payouts.createBatch([...], undefined, { idempotencyKey: "batch-1042" });
await decane.payouts.get("pout_abc123");
await decane.payouts.list({ status: "completed" });
```

### Wallets

```typescript
await decane.wallets.generate("ethereum", "USDT");
await decane.wallets.list({ network: "tron" });
await decane.wallets.balance("wal_abc123");
```

### Swaps

```typescript
const quote = await decane.swaps.quote("BTC", "USDT", 0.01);
const swap = await decane.swaps.create("BTC", "USDT", 0.01);
```

### Webhooks

```typescript
const decane = new Decane({ apiKey: "gr_...", webhookSecret: "gr_whsec_..." });

// In your webhook handler. Use the raw body, not re-serialized JSON.
const header = req.headers["decane-signature"] ?? req.headers["granthe-signature"]; // t=<unix>,v1=<hex>
const event = await decane.webhooks.constructEvent(rawBody, header, 300);
if (event.type === "invoice.completed") {
  console.log("Invoice completed!", event.data);
}
```

`constructEvent` throws `InvalidSignatureError` on a bad signature or a timestamp older than the tolerance (seconds). `verifySignature(rawBody, header)` returns a boolean instead. `X-Decane-Delivery` is the same on every retry, so use it to drop duplicates. The old `verify(rawBody, signature)` for `X-Decane-Signature` (older integrations: `X-Granthe-Signature`) still works but is deprecated.

## Error Handling

```typescript
import { Decane, AuthenticationError, RateLimitError, DecaneError } from "decane-sdk";

try {
  await decane.invoices.create({ amount: 100, crypto_currency: "USDT", network: "tron" });
} catch (err) {
  if (err instanceof AuthenticationError) console.log("Bad API key");
  else if (err instanceof RateLimitError) console.log(`Retry after ${err.retryAfter}s`);
  else if (err instanceof DecaneError) console.log(`Error: ${err.message}`);
}
```

## License

MIT
