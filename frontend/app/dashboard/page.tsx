"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { LayoutList, Columns3 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BugReportSummary, PaginatedResponse } from "@/types";
import { BugReportsTableView } from "./_components/bug-reports-table-view";
import { BugReportsKanbanView } from "./_components/bug-reports-kanban-view";

type ViewMode = "table" | "kanban";

const STORAGE_KEY = "bugoon-view-mode";

function getInitialViewMode(): ViewMode {
  if (typeof window === "undefined") return "table";
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "kanban" ? "kanban" : "table";
}

export default function DashboardPage() {
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
  const [data, setData] = useState<PaginatedResponse<BugReportSummary> | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem(STORAGE_KEY, mode);
  };

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const isKanban = viewMode === "kanban";
      const result = await apiClient.getBugReports({
        page: isKanban ? 1 : page,
        per_page: isKanban ? 100 : 20,
        status: isKanban ? undefined : statusFilter === "all" ? undefined : statusFilter,
        severity: severityFilter === "all" ? undefined : severityFilter,
      });
      setData(result);
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, severityFilter, viewMode]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, severityFilter]);

  const handleStatusChange = async (reportId: number, newStatus: string) => {
    if (!data) return;

    const prev = data.data;
    setData({
      ...data,
      data: data.data.map((r) =>
        r.id === reportId ? { ...r, status: newStatus as BugReportSummary["status"] } : r
      ),
    });

    try {
      await apiClient.updateBugReport(reportId, { status: newStatus as BugReportSummary["status"] });
    } catch {
      setData({ ...data, data: prev });
    }
  };

  const isKanban = viewMode === "kanban";

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">バグレポート</h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchReports}
            disabled={loading}
          >
            更新
          </Button>
          <Link href="/dashboard/settings">
            <Button variant="outline" size="sm">
              設定
            </Button>
          </Link>
          <div className="flex h-8 items-center rounded-md border">
            <Button
              variant={isKanban ? "ghost" : "secondary"}
              size="sm"
              className="h-full rounded-r-none border-0"
              onClick={() => handleViewModeChange("table")}
              title="テーブル表示"
            >
              <LayoutList className="h-4 w-4" />
            </Button>
            <Button
              variant={isKanban ? "secondary" : "ghost"}
              size="sm"
              className="h-full rounded-l-none border-0"
              onClick={() => handleViewModeChange("kanban")}
              title="カンバン表示"
            >
              <Columns3 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex gap-3">
        {!isKanban && (
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="ステータス" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全てのステータス</SelectItem>
              <SelectItem value="triage">トリアージ</SelectItem>
              <SelectItem value="open">オープン</SelectItem>
              <SelectItem value="in_progress">対応中</SelectItem>
              <SelectItem value="resolved">解決済み</SelectItem>
              <SelectItem value="closed">クローズ</SelectItem>
            </SelectContent>
          </Select>
        )}

        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="重要度" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全ての重要度</SelectItem>
            <SelectItem value="critical">重大</SelectItem>
            <SelectItem value="major">重要</SelectItem>
            <SelectItem value="minor">軽微</SelectItem>
            <SelectItem value="trivial">些細</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : !data || data.data.length === 0 ? (
        <div className="rounded-lg border py-12 text-center text-muted-foreground">
          レポートが見つかりません
        </div>
      ) : isKanban ? (
        <BugReportsKanbanView reports={data.data} onStatusChange={handleStatusChange} />
      ) : (
        <>
          <BugReportsTableView reports={data.data} />

          {/* Pagination */}
          {data.meta.total_pages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                全{data.meta.total_count}件 &middot;{" "}
                {data.meta.current_page} / {data.meta.total_pages} ページ
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  前へ
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.meta.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  次へ
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
