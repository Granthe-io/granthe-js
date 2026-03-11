import type { HttpClient } from "../http";
import type { ListParams, PaginatedList, Swap, SwapQuote } from "../types";

export class Swaps {
  constructor(private http: HttpClient) {}

  /** Get a swap price quote. */
  async quote(fromCurrency: string, toCurrency: string, amount: number): Promise<SwapQuote> {
    return this.http.post<SwapQuote>("/vendor/swap/quote", {
      from_currency: fromCurrency,
      to_currency: toCurrency,
      amount,
    });
  }

  /** Execute a swap. */
  async create(fromCurrency: string, toCurrency: string, amount: number): Promise<Swap> {
    return this.http.post<Swap>("/vendor/swap", {
      from_currency: fromCurrency,
      to_currency: toCurrency,
      amount,
    });
  }

  /** Get a swap by ID. */
  async get(swapId: string): Promise<Swap> {
    return this.http.get<Swap>(`/vendor/swap/${swapId}`);
  }

  /** List swaps. */
  async list(params?: ListParams): Promise<PaginatedList<Swap>> {
    return this.http.get<PaginatedList<Swap>>("/vendor/swaps", {
      page: params?.page,
      limit: params?.limit,
    });
  }
}
