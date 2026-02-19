import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { BugReportSummary } from "@/types";
import {
  KANBAN_COLUMNS,
  KANBAN_COLUMN_BG,
  STATUS_COLORS,
  STATUS_LABELS,
} from "./constants";
import { KanbanCard } from "./kanban-card";

interface BugReportsKanbanViewProps {
  reports: BugReportSummary[];
  onStatusChange?: (reportId: number, newStatus: string) => void;
}

export function BugReportsKanbanView({
  reports,
  onStatusChange,
}: BugReportsKanbanViewProps) {
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map: Record<string, BugReportSummary[]> = {
      triage: [],
      open: [],
      in_progress: [],
      resolved: [],
      closed: [],
    };
    for (const report of reports) {
      if (map[report.status]) {
        map[report.status].push(report);
      }
    }
    return map;
  }, [reports]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDragEnter = (status: string) => {
    setDragOverColumn(status);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    const relatedTarget = e.relatedTarget as Node | null;
    if (
      relatedTarget &&
      e.currentTarget.contains(relatedTarget)
    ) {
      return;
    }
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStatus: string) => {
    e.preventDefault();
    setDragOverColumn(null);

    const reportId = Number(e.dataTransfer.getData("text/plain"));
    const sourceStatus = e.dataTransfer.getData("application/x-status");

    if (!reportId || sourceStatus === targetStatus) return;

    onStatusChange?.(reportId, targetStatus);
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {KANBAN_COLUMNS.map((status) => (
        <div
          key={status}
          onDragOver={handleDragOver}
          onDragEnter={() => handleDragEnter(status)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, status)}
          className={`rounded-lg border p-3 transition-all ${KANBAN_COLUMN_BG[status]} ${
            dragOverColumn === status ? "ring-2 ring-primary" : ""
          }`}
        >
          <div className="mb-3 flex items-center gap-2">
            <Badge
              variant="secondary"
              className={STATUS_COLORS[status]}
            >
              {STATUS_LABELS[status]}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {grouped[status].length}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {grouped[status].length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                レポートなし
              </p>
            ) : (
              grouped[status].map((report) => (
                <KanbanCard
                  key={report.id}
                  report={report}
                />
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
