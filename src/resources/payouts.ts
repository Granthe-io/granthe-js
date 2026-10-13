import type { HttpClient } from "../http";
import type { CreatePayoutParams, ListParams, PaginatedList, Payout, RequestOptions } from "../types";

export class Payouts {
  constructor(private http: HttpClient) {}

  /**
   * Request a payout to an external wallet address.
   *
   * `options.idempotencyKey` is sent as the `Idempotency-Key` header. If you
   * omit it, a random key is generated so automatic retries are safe.
   */
  async create(params: CreatePayoutParams, options?: RequestOptions): Promise<Payout> {
    return this.http.postIdempotent<Payout>("/vendor/payout", params, options?.idempotencyKey);
  }

  /** Create multiple payouts in a single request. Idempotency works as in `create`. */
  async createBatch(
    payouts: CreatePayoutParams[],
    referenceId?: string,
    options?: RequestOptions,
  ): Promise<Payout[]> {
    const data = await this.http.postIdempotent<{ payouts: Payout[] }>(
      "/vendor/payout/batch",
      {
        payouts,
        ...(referenceId ? { reference_id: referenceId } : {}),
      },
      options?.idempotencyKey,
    );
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
