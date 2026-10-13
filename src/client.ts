import { HttpClient } from "./http";
import { Invoices } from "./resources/invoices";
import { Payouts } from "./resources/payouts";
import { Swaps } from "./resources/swaps";
import { Wallets } from "./resources/wallets";
import { Webhooks } from "./resources/webhooks";
import { PaymentLinks } from "./resources/payment-links";
import { Subscriptions } from "./resources/subscriptions";
import type { DecaneConfig } from "./types";

const DEFAULT_BASE_URL = "https://api.decane.io/api/v1";
const DEFAULT_TIMEOUT = 30_000;

/**
 * Decane client.
 *
 * @example
 * ```ts
 * import { Decane } from "decane-sdk";
 *
 * const decane = new Decane({ apiKey: "gr_..." });
 *
 * const invoice = await decane.invoices.create({
 *   amount: 100, currency: "USDT", network: "tron",
 * });
 * console.log(invoice.wallet_address);
 * ```
 */
export class Decane {
  readonly invoices: Invoices;
  readonly payouts: Payouts;
  readonly wallets: Wallets;
  readonly swaps: Swaps;
  readonly webhooks: Webhooks;
  readonly paymentLinks: PaymentLinks;
  readonly subscriptions: Subscriptions;

  constructor(config: DecaneConfig) {
    if (!config.apiKey) {
      throw new Error("apiKey is required");
    }

    const http = new HttpClient(
      config.apiKey,
      config.baseUrl ?? DEFAULT_BASE_URL,
      config.timeout ?? DEFAULT_TIMEOUT,
      config.apiSecret,
    );

    this.invoices = new Invoices(http);
    this.payouts = new Payouts(http);
    this.wallets = new Wallets(http);
    this.swaps = new Swaps(http);
    this.webhooks = new Webhooks(config.webhookSecret ?? "");
    this.paymentLinks = new PaymentLinks(http);
    this.subscriptions = new Subscriptions(http);
  }
}
