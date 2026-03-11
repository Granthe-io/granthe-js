import type { HttpClient } from "../http";
import type { ListParams, PaginatedList, Wallet } from "../types";

export class Wallets {
  constructor(private http: HttpClient) {}

  /** Generate a new deposit wallet. */
  async generate(network: string, currency: string, label?: string): Promise<Wallet> {
    return this.http.post<Wallet>("/wallets/generate", { network, currency, label });
  }

  /** Get a wallet by ID. */
  async get(walletId: string): Promise<Wallet> {
    return this.http.get<Wallet>(`/wallets/${walletId}`);
  }

  /** List wallets with optional filters. */
  async list(params?: ListParams): Promise<PaginatedList<Wallet>> {
    return this.http.get<PaginatedList<Wallet>>("/wallets", {
      page: params?.page,
      limit: params?.limit,
      network: params?.network,
      currency: params?.currency,
    });
  }

  /** Get wallet with refreshed balance. */
  async balance(walletId: string): Promise<Wallet> {
    return this.http.get<Wallet>(`/wallets/${walletId}/balance`);
  }
}
