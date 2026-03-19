import type { HttpClient } from "../http";
import type { CreatePayoutParams, ListParams, PaginatedList, Payout } from "../types";

export class Payouts {
  constructor(private http: HttpClient) {}

  /** Request a payout to an external wallet address. */
  async create(params: CreatePayoutParams): Promise<Payout> {
    return this.http.post<Payout>("/vendor/payout", params);
  }

  /** Create multiple payouts in a single request. */
  async createBatch(payouts: CreatePayoutParams[], referenceId?: string): Promise<Payout[]> {
    const data = await this.http.post<{ payouts: Payout[] }>("/vendor/payout/batch", {
      payouts,
      ...(referenceId ? { reference_id: referenceId } : {}),
    });
    return Array.isArray(data) ? data : (data.payouts ?? []);
  }

  /** Get a payout by ID. */
  async get(payoutId: string): Promise<Payout> {
    return this.http.get<Payout>(`/vendor/query/payout/${payoutId}`);
  }

  /** List payouts with optional filters. */
  async list(params?: ListParams): Promise<PaginatedList<Payout>> {
    return this.http.get<PaginatedList<Payout>>("/vendor/query/payouts", {
      page: params?.page,
      limit: params?.limit,
      status: params?.status,
    });
  }
}
