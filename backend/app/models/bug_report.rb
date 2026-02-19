class BugReport < ApplicationRecord
  enum :severity, { critical: "critical", major: "major", minor: "minor", trivial: "trivial" }
  enum :status, { triage: "triage", open: "open", in_progress: "in_progress", resolved: "resolved", closed: "closed" }

  validates :severity, presence: true
  validates :page_url, presence: true
  validates :actual_behavior, presence: true
end
