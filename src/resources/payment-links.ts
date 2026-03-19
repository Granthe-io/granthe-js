import type { HttpClient } from "../http";

export class PaymentLinks {
  constructor(private http: HttpClient) {}

  async create(params: {
    amount: number;
    currency: string;
    title?: string;
    description?: string;
    redirect_url?: string;
    metadata?: Record<string, unknown>;
  }): Promise<Record<string, unknown>> {
    return this.http.post("/merchants/me/payment-links", params);
  }

  async list(params?: { page?: number; limit?: number }): Promise<Record<string, unknown>[]> {
    return this.http.get("/merchants/me/payment-links", {
      page: params?.page,
      limit: params?.limit,
    });
  }

  async update(linkId: string, fields: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.http.patch(`/merchants/me/payment-links/${linkId}`, fields);
  }

  async delete(linkId: string): Promise<void> {
    await this.http.delete(`/merchants/me/payment-links/${linkId}`);
  }
}
