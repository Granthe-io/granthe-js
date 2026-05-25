# granthe

Official TypeScript SDK for Granthe — institutional liquidity rail for crypto settlement.

[![npm](https://img.shields.io/npm/v/granthe)](https://www.npmjs.com/package/granthe)

## Install

```bash
npm install granthe
```

## Quick Start

```typescript
import { Granthe } from "granthe";

const granthe = new Granthe({ apiKey: "vf_live_..." });

// Create a payment invoice
const invoice = await granthe.invoices.create({
  amount: 100,
  currency: "USDT",
  network: "tron",
  description: "Premium Plan",
});
console.log(`Pay to: ${invoice.wallet_address}`);

// Request a payout
const payout = await granthe.payouts.create({
  amount: 50,
  currency: "USDT",
  network: "tron",
  destination: "TXyz...recipientAddress",
});
```

## Resources

### Invoices

```typescript
await granthe.invoices.create({ amount: 100, currency: "USDT", network: "tron" });
await granthe.invoices.get("inv_abc123");
await granthe.invoices.list({ status: "paid", page: 1, limit: 20 });
await granthe.invoices.cancel("inv_abc123");
```

### Payouts

```typescript
await granthe.payouts.create({ amount: 50, currency: "USDT", network: "tron", destination: "TXyz..." });
await granthe.payouts.createBatch([...]);
await granthe.payouts.get("pout_abc123");
await granthe.payouts.list({ status: "completed" });
```

### Wallets

```typescript
await granthe.wallets.generate("ethereum", "USDT");
await granthe.wallets.list({ network: "tron" });
await granthe.wallets.balance("wal_abc123");
```

### Swaps

```typescript
const quote = await granthe.swaps.quote("BTC", "USDT", 0.01);
const swap = await granthe.swaps.create("BTC", "USDT", 0.01);
```

### Webhooks

```typescript
const granthe = new Granthe({ apiKey: "vf_live_...", webhookSecret: "whsec_..." });

// In your webhook handler:
const event = await granthe.webhooks.verify(rawBody, signature);
if (event.type === "invoice.paid") {
  console.log("Invoice paid!", event.data);
}
```

## Error Handling

```typescript
import { Granthe, AuthenticationError, RateLimitError, GrantheError } from "granthe";

try {
  await granthe.invoices.create({ amount: 100, currency: "USDT", network: "tron" });
} catch (err) {
  if (err instanceof AuthenticationError) console.log("Bad API key");
  else if (err instanceof RateLimitError) console.log(`Retry after ${err.retryAfter}s`);
  else if (err instanceof FlowError) console.log(`Error: ${err.message}`);
}
```

## License

MIT
