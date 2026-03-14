import type { HttpClient } from "../http";

export class PaymentLinks {
  constructor(private http: HttpClient) {}

  async create(params: { title: string; description?: string; amount?: number; currency?: string; crypto_currency?: string; network?: string; redirect_url?: string }): Promise<Record<string, unknown>> {
    return this.http.post("/merchants/me/payment-links", params);
  }

  async list(params?: { active?: boolean; limit?: number; offset?: number }): Promise<Record<string, unknown>> {
    return this.http.get("/merchants/me/payment-links", params);
  }

  async update(linkId: string, params: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.http.patch(`/merchants/me/payment-links/${linkId}`, params);
  }

  async delete(linkId: string): Promise<void> {
    await this.http.delete(`/merchants/me/payment-links/${linkId}`);
  }
}
