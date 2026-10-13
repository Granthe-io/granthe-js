import type { HttpClient } from "../http";
import type { CreateInvoiceParams, RequestOptions, Invoice, ListParams, PaginatedList } from "../types";

export class Invoices {
  constructor(private http: HttpClient) {}

  /** Create a payment invoice.
   *
   * Omit `network` and `crypto_currency` for a flex invoice (customer picks
   * crypto on the payment page). Supply both to lock the rate at creation.
   *
   * `options.idempotencyKey` is sent as the `Idempotency-Key` header. If you
   * omit it, a random key is generated so automatic retries are safe.
   */
  async create(params: CreateInvoiceParams, options?: RequestOptions): Promise<Invoice> {
    return this.http.postIdempotent<Invoice>("/invoices", params, options?.idempotencyKey);
  }

  /** Get an invoice by ID. */
  async get(invoiceId: string): Promise<Invoice> {
    return this.http.get<Invoice>(`/invoices/${invoiceId}`);
  }

  /** List invoices with optional filters. */
  async list(params?: ListParams): Promise<PaginatedList<Invoice>> {
    return this.http.get<PaginatedList<Invoice>>("/invoices", {
      page: params?.page,
      limit: params?.limit,
      status: params?.status,
      currency: params?.currency,
    });
  }

  /** Cancel a pending invoice. */
  async cancel(invoiceId: string): Promise<Invoice> {
    return this.http.post<Invoice>(`/invoices/${invoiceId}/cancel`);
  }
}
