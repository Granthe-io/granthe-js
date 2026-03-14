import type { HttpClient } from "../http";

export class Teams {
  constructor(private http: HttpClient) {}

  async getTeam(): Promise<Record<string, unknown>> {
    return this.http.get("/merchants/me/team");
  }

  async getMyRole(): Promise<Record<string, unknown>> {
    return this.http.get("/merchants/me/team/my-role");
  }

  async invite(email: string, role: string = "view_only"): Promise<Record<string, unknown>> {
    return this.http.post("/merchants/me/team/invite", { email, role });
  }

  async revokeInvite(inviteId: string): Promise<Record<string, unknown>> {
    return this.http.post(`/merchants/me/team/invite/${inviteId}/revoke`);
  }

  async updateRole(memberId: string, role: string): Promise<Record<string, unknown>> {
    return this.http.patch(`/merchants/me/team/${memberId}/role`, { role });
  }

  async remove(memberId: string): Promise<void> {
    await this.http.delete(`/merchants/me/team/${memberId}`);
  }
}
