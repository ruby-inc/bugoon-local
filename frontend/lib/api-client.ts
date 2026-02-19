import type {
  BugReport,
  BugReportSummary,
  PaginatedResponse,
} from "@/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3100";

class ApiClient {
  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>),
      },
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ error: "Request failed" }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    if (response.status === 204) return undefined as T;
    return response.json();
  }

  async getBugReports(
    params?: {
      page?: number;
      per_page?: number;
      status?: string;
      severity?: string;
    }
  ): Promise<PaginatedResponse<BugReportSummary>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.per_page) searchParams.set("per_page", String(params.per_page));
    if (params?.status) searchParams.set("status", params.status);
    if (params?.severity) searchParams.set("severity", params.severity);
    const query = searchParams.toString();
    return this.request<PaginatedResponse<BugReportSummary>>(
      `/api/v1/bug_reports${query ? `?${query}` : ""}`
    );
  }

  async getBugReport(id: number): Promise<BugReport> {
    return this.request<BugReport>(`/api/v1/bug_reports/${id}`);
  }

  async updateBugReport(
    id: number,
    data: Partial<Pick<BugReport, "status" | "title" | "description" | "actual_behavior" | "expected_behavior" | "steps_to_reproduce" | "severity">>
  ): Promise<BugReport> {
    return this.request<BugReport>(`/api/v1/bug_reports/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient();
