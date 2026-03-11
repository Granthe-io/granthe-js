import type { HttpClient } from "../http";
import type { CreateInvoiceParams, Invoice, ListParams, PaginatedList } from "../types";

export class Invoices {
  constructor(private http: HttpClient) {}

  /** Create a payment invoice. Returns an Invoice with wallet address and QR code URL. */
  async create(params: CreateInvoiceParams): Promise<Invoice> {
    return this.http.post<Invoice>("/invoices", params);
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
