export interface BugReport {
  id: number;
  title: string;
  description?: string;
  actual_behavior: string;
  expected_behavior?: string;
  steps_to_reproduce?: string;
  severity: "critical" | "major" | "minor" | "trivial";
  status: "triage" | "open" | "in_progress" | "resolved" | "closed";
  page_url: string;
  screenshot_path: string;
  recording_path?: string;
  dom_selector?: string;
  reporter_name?: string;
  reporter_email?: string;
  browser?: string;
  browser_version?: string;
  os?: string;
  os_version?: string;
  device?: string;
  viewport_width?: number;
  viewport_height?: number;
  screen_width?: number;
  screen_height?: number;
  device_pixel_ratio?: number;
  color_scheme?: string;
  language?: string;
  timezone?: string;
  scroll_x?: number;
  scroll_y?: number;
  console_errors?: string;
  network_errors?: string;
  annotation_data?: Record<string, unknown>;
  interaction_steps?: Record<string, unknown>[];
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface BugReportSummary {
  id: number;
  title: string;
  severity: BugReport["severity"];
  status: BugReport["status"];
  page_url: string;
  reporter_name?: string;
  reporter_email?: string;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    per_page: number;
    total_count: number;
    total_pages: number;
  };
}
