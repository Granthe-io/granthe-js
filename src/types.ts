/** Invoice status. */
export type InvoiceStatus =
  | "created"
  | "pending"
  | "confirming"
  | "completed"
  | "expired"
  | "underpaid"
  | "overpaid"
  | "failed";

/** Payout status. */
export type PayoutStatus = "pending" | "processing" | "completed" | "failed" | "cancelled";

/** Swap status. */
export type SwapStatus = "pending" | "processing" | "completed" | "failed";

/** A payment invoice. */
export interface Invoice {
  id: string;
  merchant_id: string;
  fiat_amount: number;
  fiat_currency: string;
  status: InvoiceStatus;
  network?: string;
  crypto_currency?: string;
  crypto_amount?: number;
  deposit_address?: string;
  customer_email?: string;
  customer_name?: string;
  merchant_order_id?: string;
  callback_url?: string;
  return_url?: string;
  metadata?: Record<string, unknown>;
  payment_url?: string;
  tx_hash?: string;
  received_amount?: number;
  confirmations?: number;
  required_confirmations?: number;
  expires_at?: string;
  created_at?: string;
  updated_at?: string;
}

/** Parameters for creating an invoice.
 *
 * Omit `network` and `crypto_currency` for a flex invoice (customer picks
 * crypto on the payment page). Supply both to lock the rate at creation.
 */
/** Per-request options for create calls. */
export interface RequestOptions {
  /** Sent as the Idempotency-Key header (1-255 chars: letters, digits, . _ : -). Generated if omitted. */
  idempotencyKey?: string;
}

export interface CreateInvoiceParams {
  amount: number;
  currency?: string;
  network?: string;
  crypto_currency?: string;
  merchant_order_id?: string;
  customer_email?: string;
  customer_name?: string;
  callback_url?: string;
  return_url?: string;
  metadata?: Record<string, unknown>;
}

/** A vendor payout. */
export interface Payout {
  id: string;
  network: string;
  currency: string;
  status: PayoutStatus;
  gross_amount: number;
  net_amount: number;
  fee_amount: number;
  nmc_amount?: number;
  recipient_address: string;
  reference_id?: string;
  batch_id?: string;
  tx_hash?: string;
  error_message?: string;
  created_at?: string;
  completed_at?: string;
}

/** Parameters for creating a payout. */
export interface CreatePayoutParams {
  amount: number;
  currency: string;
  network: string;
  recipient_address: string;
  reference_id?: string;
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

/** Decane client configuration. */
export interface DecaneConfig {
  apiKey: string;
  apiSecret?: string;
  webhookSecret?: string;
  baseUrl?: string;
  timeout?: number;
}
