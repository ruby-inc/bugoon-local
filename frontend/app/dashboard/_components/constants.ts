export const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-100 text-red-800",
  major: "bg-orange-100 text-orange-800",
  minor: "bg-yellow-100 text-yellow-800",
  trivial: "bg-gray-100 text-gray-800",
};

export const STATUS_COLORS: Record<string, string> = {
  triage: "bg-amber-100 text-amber-800",
  open: "bg-blue-100 text-blue-800",
  in_progress: "bg-purple-100 text-purple-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

export const STATUS_LABELS: Record<string, string> = {
  triage: "トリアージ",
  open: "オープン",
  in_progress: "対応中",
  resolved: "解決済み",
  closed: "クローズ",
};

export const SEVERITY_LABELS: Record<string, string> = {
  critical: "重大",
  major: "重要",
  minor: "軽微",
  trivial: "些細",
};

export const KANBAN_COLUMNS = ["triage", "open", "in_progress", "resolved", "closed"] as const;

export const KANBAN_COLUMN_BG: Record<string, string> = {
  triage: "bg-amber-50/50",
  open: "bg-blue-50/50",
  in_progress: "bg-purple-50/50",
  resolved: "bg-green-50/50",
  closed: "bg-gray-50/50",
};
