"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import type { BugReportSummary } from "@/types";
import { SEVERITY_COLORS, SEVERITY_LABELS } from "./constants";

interface KanbanCardProps {
  report: BugReportSummary;
}

export function KanbanCard({ report }: KanbanCardProps) {
  const router = useRouter();
  const dragRef = useRef(false);

  const d = new Date(report.created_at);
  const now = new Date();
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const dateStr = isToday
    ? d.toLocaleTimeString("ja", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("ja");

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    dragRef.current = true;
    e.dataTransfer.setData("text/plain", String(report.id));
    e.dataTransfer.setData("application/x-status", report.status);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setTimeout(() => {
      dragRef.current = false;
    }, 0);
  };

  const handleClick = () => {
    if (dragRef.current) return;
    router.push(`/dashboard/reports/${report.id}`);
  };

  return (
    <div
      draggable="true"
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      className="block cursor-pointer rounded-lg border bg-background p-3 transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <p className="mb-2 truncate text-sm font-medium leading-snug">
        {report.title || `#${report.id}`}
      </p>
      <div className="flex items-center justify-between gap-2">
        <Badge
          variant="secondary"
          className={`text-xs ${SEVERITY_COLORS[report.severity]}`}
        >
          {SEVERITY_LABELS[report.severity] || report.severity}
        </Badge>
        <span className="truncate text-xs text-muted-foreground">
          {report.reporter_name || dateStr}
        </span>
      </div>
    </div>
  );
}
