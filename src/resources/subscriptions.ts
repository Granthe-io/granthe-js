import type { HttpClient } from "../http";

export class Subscriptions {
  constructor(private http: HttpClient) {}

  async createPlan(params: { name: string; amount: number; description?: string; currency?: string; interval_type?: string; interval_count?: number; trial_days?: number; max_subscribers?: number; webhook_url?: string }): Promise<Record<string, unknown>> {
    return this.http.post("/merchants/me/subscription-plans", params);
  }

  async listPlans(params?: { active?: boolean; limit?: number; offset?: number }): Promise<Record<string, unknown>> {
    const query: Record<string, string | number | undefined> = { limit: params?.limit, offset: params?.offset };
    if (params?.active !== undefined) query.active = String(params.active);
    return this.http.get("/merchants/me/subscription-plans", query);
  }

  async updatePlan(planId: string, params: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.http.patch(`/merchants/me/subscription-plans/${planId}`, params);
  }

  async deletePlan(planId: string): Promise<void> {
    await this.http.delete(`/merchants/me/subscription-plans/${planId}`);
  }

  async listSubscriptions(params?: { plan_id?: string; status?: string; limit?: number; offset?: number }): Promise<Record<string, unknown>> {
    return this.http.get("/merchants/me/subscriptions", params);
  }

  async cancelSubscription(subscriptionId: string): Promise<Record<string, unknown>> {
    return this.http.post(`/merchants/me/subscriptions/${subscriptionId}/cancel`);
  }

  async getStats(): Promise<Record<string, unknown>> {
    return this.http.get("/merchants/me/subscriptions/stats");
  }

  async listPayments(params?: { subscription_id?: string; status?: string; limit?: number; offset?: number }): Promise<Record<string, unknown>> {
    return this.http.get("/merchants/me/subscription-payments", params);
  }
}
