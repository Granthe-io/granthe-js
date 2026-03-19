/** Invoice status. */
export type InvoiceStatus = "created" | "pending" | "paid" | "expired" | "cancelled" | "underpaid" | "overpaid";

/** Payout status. */
export type PayoutStatus = "pending" | "processing" | "completed" | "failed" | "cancelled";

/** Swap status. */
export type SwapStatus = "pending" | "processing" | "completed" | "failed";

/** A payment invoice. */
export interface Invoice {
  id: string;
  merchant_id: string;
  amount: number;
  currency: string;
  network: string;
  status: InvoiceStatus;
  wallet_address?: string;
  description?: string;
  customer_email?: string;
  callback_url?: string;
  metadata?: Record<string, unknown>;
  payment_url?: string;
  tx_hash?: string;
  paid_amount?: number;
  expires_at?: string;
  created_at?: string;
  updated_at?: string;
}

/** Parameters for creating an invoice. */
export interface CreateInvoiceParams {
  amount: number;
  currency: string;
  network: string;
  description?: string;
  customer_email?: string;
  callback_url?: string;
  metadata?: Record<string, unknown>;
  expiry_minutes?: number;
}

/** A vendor payout. */
export interface Payout {
  id: string;
  amount: number;
  currency: string;
  network: string;
  destination: string;
  status: PayoutStatus;
  tx_hash?: string;
  fee?: number;
  metadata?: Record<string, unknown>;
  created_at?: string;
  completed_at?: string;
}

/** Parameters for creating a payout. */
export interface CreatePayoutParams {
  amount: number;
  currency: string;
  network: string;
  destination: string;
  metadata?: Record<string, unknown>;
  callback_url?: string;
}

/** A deposit wallet. */
export interface Wallet {
  id: string;
  address: string;
  network: string;
  currency: string;
  balance: number;
  label?: string;
  created_at?: string;
}

/** A swap price quote. */
export interface SwapQuote {
  from_currency: string;
  to_currency: string;
  from_amount: number;
  to_amount: number;
  rate: number;
  expires_at?: string;
}

/** A swap. */
export interface Swap {
  id: string;
  from_currency: string;
  to_currency: string;
  from_amount: number;
  to_amount: number;
  rate: number;
  status: SwapStatus;
  tx_hash?: string;
  created_at?: string;
}

/** A verified webhook event. */
export interface WebhookEvent {
  id: string;
  type: string;
  data: Record<string, unknown>;
  created_at?: string;
}

/** Paginated list response. */
export interface PaginatedList<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

/** List query parameters. */
export interface ListParams {
  page?: number;
  limit?: number;
  status?: string;
  currency?: string;
  network?: string;
}

/** Flow client configuration. */
export interface FlowConfig {
  apiKey: string;
  apiSecret?: string;
  webhookSecret?: string;
  baseUrl?: string;
  timeout?: number;
}
