import type { HttpClient } from "../http";

export class Subscriptions {
  constructor(private http: HttpClient) {}

  async createPlan(params: {
    name: string;
    amount: number;
    currency: string;
    interval: string;
    interval_count?: number;
    description?: string;
    trial_days?: number;
    metadata?: Record<string, unknown>;
  }): Promise<Record<string, unknown>> {
    return this.http.post("/merchants/me/subscription-plans", params);
  }

  async listPlans(params?: { page?: number; limit?: number }): Promise<Record<string, unknown>[]> {
    return this.http.get("/merchants/me/subscription-plans", {
      page: params?.page,
      limit: params?.limit,
    });
  }

  async updatePlan(planId: string, fields: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.http.patch(`/merchants/me/subscription-plans/${planId}`, fields);
  }

  async deletePlan(planId: string): Promise<void> {
    await this.http.delete(`/merchants/me/subscription-plans/${planId}`);
  }

  async list(params?: { status?: string; page?: number; limit?: number }): Promise<Record<string, unknown>[]> {
    return this.http.get("/merchants/me/subscriptions", {
      status: params?.status,
      page: params?.page,
      limit: params?.limit,
    });
  }

  async cancel(subscriptionId: string): Promise<Record<string, unknown>> {
    return this.http.post(`/merchants/me/subscriptions/${subscriptionId}/cancel`);
  }

  async stats(): Promise<Record<string, unknown>> {
    return this.http.get("/merchants/me/subscriptions/stats");
  }

  async listPayments(params?: { page?: number; limit?: number }): Promise<Record<string, unknown>[]> {
    return this.http.get("/merchants/me/subscription-payments", {
      page: params?.page,
      limit: params?.limit,
    });
  }
}
