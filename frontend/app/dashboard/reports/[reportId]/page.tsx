"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiClient } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { ScreenshotViewer } from "@/components/screenshot-viewer";
import type { BugReport } from "@/types";

const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-100 text-red-800",
  major: "bg-orange-100 text-orange-800",
  minor: "bg-yellow-100 text-yellow-800",
  trivial: "bg-gray-100 text-gray-800",
};

const STATUS_COLORS: Record<string, string> = {
  triage: "bg-amber-100 text-amber-800",
  open: "bg-blue-100 text-blue-800",
  in_progress: "bg-purple-100 text-purple-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

const STATUSES = ["triage", "open", "in_progress", "resolved", "closed"] as const;

const STATUS_LABELS: Record<string, string> = {
  triage: "トリアージ",
  open: "オープン",
  in_progress: "対応中",
  resolved: "解決済み",
  closed: "クローズ",
};

const SEVERITY_LABELS: Record<string, string> = {
  critical: "重大",
  major: "重要",
  minor: "軽微",
  trivial: "些細",
};

export default function BugReportDetailPage() {
  const params = useParams();
  const reportId = Number(params.reportId);

  const [report, setReport] = useState<BugReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadReport = useCallback(async () => {
    try {
      const data = await apiClient.getBugReport(reportId);
      setReport(data);
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const interactionSteps = report?.interaction_steps as
    | Array<{
        step?: number;
        description?: string;
        url?: string;
        timestamp?: string;
      }>
    | undefined;

  const aiPromptText = useMemo(() => {
    if (!report) return "";
    const lines: string[] = [];
    lines.push(`## Bug Report #${report.id}`);
    if (report.title) lines.push(`Title: ${report.title}`);
    lines.push(`Severity: ${report.severity}`);
    lines.push(`Page URL: ${report.page_url}`);
    lines.push("");
    if (report.description) {
      lines.push("### Description");
      lines.push(report.description);
      lines.push("");
    }
    if (report.expected_behavior) {
      lines.push("### Expected Behavior");
      lines.push(report.expected_behavior);
      lines.push("");
    }
    lines.push("### Actual Behavior");
    lines.push(report.actual_behavior);
    lines.push("");
    if (report.console_errors) {
      lines.push("### Console Errors");
      lines.push(typeof report.console_errors === "string" ? report.console_errors : JSON.stringify(report.console_errors, null, 2));
      lines.push("");
    }
    if (report.steps_to_reproduce) {
      lines.push("### Steps to Reproduce");
      lines.push(report.steps_to_reproduce);
      lines.push("");
    }
    if (report.network_errors) {
      lines.push("### Network Errors");
      lines.push(typeof report.network_errors === "string" ? report.network_errors : JSON.stringify(report.network_errors, null, 2));
      lines.push("");
    }
    const envParts: string[] = [];
    if (report.browser) envParts.push(`Browser: ${report.browser} ${report.browser_version || ""}`);
    if (report.os) envParts.push(`OS: ${report.os} ${report.os_version || ""}`);
    if (report.viewport_width && report.viewport_height) envParts.push(`Viewport: ${report.viewport_width}x${report.viewport_height}`);
    if (report.device) envParts.push(`Device: ${report.device}`);
    if (envParts.length > 0) {
      lines.push("### Environment");
      lines.push(envParts.join(" | "));
      lines.push("");
    }
    if (interactionSteps && interactionSteps.length > 0) {
      lines.push("### User Interaction Steps");
      interactionSteps.forEach((s, i) => {
        lines.push(`${s.step ?? i + 1}. ${s.description || "step"}`);
      });
      lines.push("");
    }
    return lines.join("\n").trim();
  }, [report, interactionSteps]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(aiPromptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!report || updating) return;
    setUpdating(true);
    try {
      const updated = await apiClient.updateBugReport(report.id, {
        status: newStatus as BugReport["status"],
      });
      setReport(updated);
    } catch {
      // handled silently
    } finally {
      setUpdating(false);
    }
  };

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [savingTitle, setSavingTitle] = useState(false);
  const [editForm, setEditForm] = useState({
    actual_behavior: "",
    expected_behavior: "",
    steps_to_reproduce: "",
  });

  const startEditing = () => {
    if (!report) return;
    setEditForm({
      actual_behavior: report.actual_behavior || "",
      expected_behavior: report.expected_behavior || "",
      steps_to_reproduce: report.steps_to_reproduce || "",
    });
    setEditing(true);
  };

  const startEditingTitle = () => {
    if (!report) return;
    setTitleDraft(report.title || "");
    setEditingTitle(true);
  };

  const saveTitle = async () => {
    if (!report || savingTitle) return;
    setSavingTitle(true);
    try {
      const updated = await apiClient.updateBugReport(report.id, { title: titleDraft });
      setReport(updated);
      setEditingTitle(false);
    } catch {
      // handled silently
    } finally {
      setSavingTitle(false);
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveTitle();
    } else if (e.key === "Escape") {
      setEditingTitle(false);
    }
  };

  const cancelEditing = () => {
    setEditing(false);
  };

  const handleSave = async () => {
    if (!report || saving) return;
    setSaving(true);
    try {
      const updated = await apiClient.updateBugReport(report.id, editForm);
      setReport(updated);
      setEditing(false);
    } catch {
      // handled silently
    } finally {
      setSaving(false);
    }
  };

  const [downloadActions, setDownloadActions] = useState<{
    downloadOriginal: () => void;
    downloadAnnotated: (() => void) | null;
  } | null>(null);

  const handleDownloadReady = useCallback(
    (actions: { downloadOriginal: () => void; downloadAnnotated: (() => void) | null }) => {
      setDownloadActions(actions);
    },
    []
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!report) {
    return <p className="text-muted-foreground">レポートが見つかりません</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back link */}
      <Link
        href="/dashboard"
        className="inline-block text-sm text-muted-foreground hover:text-foreground"
      >
        &larr; レポート一覧に戻る
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            {editingTitle ? (
              <div className="flex flex-1 items-center gap-2">
                <input
                  className="flex-1 rounded-md border px-3 py-1 text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onKeyDown={handleTitleKeyDown}
                  autoFocus
                />
                <Button size="sm" onClick={saveTitle} disabled={savingTitle}>
                  {savingTitle ? "保存中..." : "保存"}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setEditingTitle(false)} disabled={savingTitle}>
                  キャンセル
                </Button>
              </div>
            ) : (
              <>
                <h2 className="truncate text-2xl font-bold">{report.title || `#${report.id}`}</h2>
                <button
                  onClick={startEditingTitle}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  title="編集"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                    <path d="m15 5 4 4" />
                  </svg>
                </button>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className={SEVERITY_COLORS[report.severity]}
            >
              {SEVERITY_LABELS[report.severity] || report.severity}
            </Badge>
            <Badge
              variant="secondary"
              className={STATUS_COLORS[report.status]}
            >
              {STATUS_LABELS[report.status] || report.status}
            </Badge>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Select
            value={report.status}
            onValueChange={handleStatusChange}
            disabled={updating}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9" onClick={handleCopy}>
            {copied ? "コピーしました" : "Markdownコピー"}
          </Button>
        </div>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">詳細情報</CardTitle>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={startEditing}>
              編集
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={cancelEditing} disabled={saving}>
                キャンセル
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? "保存中..." : "保存"}
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {editing ? (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium">実際の動作</label>
                <textarea
                  className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-h-[80px] resize-y"
                  value={editForm.actual_behavior}
                  onChange={(e) => setEditForm((f) => ({ ...f, actual_behavior: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">期待される動作</label>
                <textarea
                  className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-h-[80px] resize-y"
                  value={editForm.expected_behavior}
                  onChange={(e) => setEditForm((f) => ({ ...f, expected_behavior: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">再現手順</label>
                <textarea
                  className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-h-[80px] resize-y"
                  value={editForm.steps_to_reproduce}
                  onChange={(e) => setEditForm((f) => ({ ...f, steps_to_reproduce: e.target.value }))}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <h4 className="mb-1 text-sm font-medium">実際の動作</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {report.actual_behavior}
                </p>
              </div>
              {report.expected_behavior && (
                <div>
                  <h4 className="mb-1 text-sm font-medium">
                    期待される動作
                  </h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {report.expected_behavior}
                  </p>
                </div>
              )}
              {report.steps_to_reproduce && (
                <div>
                  <h4 className="mb-1 text-sm font-medium">
                    再現手順
                  </h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {report.steps_to_reproduce}
                  </p>
                </div>
              )}
              <div className="flex gap-6 text-sm">
                {report.reporter_name && (
                  <div>
                    <span className="text-muted-foreground">報告者: </span>
                    {report.reporter_name}
                  </div>
                )}
                {report.reporter_email && (
                  <div>
                    <span className="text-muted-foreground">メール: </span>
                    {report.reporter_email}
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Screenshot with annotation overlay */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">スクリーンショット</CardTitle>
          {downloadActions && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={downloadActions.downloadOriginal}>
                オリジナルをダウンロード
              </Button>
              {downloadActions.downloadAnnotated && (
                <Button variant="outline" size="sm" onClick={downloadActions.downloadAnnotated}>
                  注釈付きをダウンロード
                </Button>
              )}
            </div>
          )}
        </CardHeader>
        <CardContent>
          <ScreenshotViewer
            screenshotPath={report.screenshot_path}
            annotationData={report.annotation_data}
            reportId={report.id}
            onDownloadReady={handleDownloadReady}
          />
        </CardContent>
      </Card>

      {/* Environment Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">環境情報</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableBody>
              <EnvRow label="ページURL">
                <a
                  href={report.page_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {report.page_url}
                </a>
              </EnvRow>
              {report.browser && (
                <EnvRow label="ブラウザ">
                  {report.browser} {report.browser_version}
                </EnvRow>
              )}
              {report.os && (
                <EnvRow label="OS">
                  {report.os} {report.os_version}
                </EnvRow>
              )}
              {report.device && (
                <EnvRow label="デバイス">{report.device}</EnvRow>
              )}
              {report.viewport_width && report.viewport_height && (
                <EnvRow label="ビューポート">
                  {report.viewport_width} x {report.viewport_height}
                </EnvRow>
              )}
              {report.screen_width && report.screen_height && (
                <EnvRow label="画面解像度">
                  {report.screen_width} x {report.screen_height}
                </EnvRow>
              )}
              {report.device_pixel_ratio && (
                <EnvRow label="デバイスピクセル比">
                  {report.device_pixel_ratio}x
                </EnvRow>
              )}
              {report.timezone && (
                <EnvRow label="タイムゾーン">{report.timezone}</EnvRow>
              )}
              {report.language && (
                <EnvRow label="言語">{report.language}</EnvRow>
              )}
              {report.color_scheme && (
                <EnvRow label="カラースキーム">{report.color_scheme}</EnvRow>
              )}
              {(report.scroll_x !== undefined ||
                report.scroll_y !== undefined) && (
                <EnvRow label="スクロール位置">
                  ({report.scroll_x ?? 0}, {report.scroll_y ?? 0})
                </EnvRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Console Errors */}
      {report.console_errors && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">コンソールエラー</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-md bg-muted p-4 text-xs">
              {typeof report.console_errors === "string"
                ? report.console_errors
                : JSON.stringify(report.console_errors, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Network Errors */}
      {report.network_errors && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">ネットワークエラー</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-md bg-muted p-4 text-xs">
              {typeof report.network_errors === "string"
                ? report.network_errors
                : JSON.stringify(report.network_errors, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Interaction Steps */}
      {interactionSteps && interactionSteps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              操作手順
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {interactionSteps.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                    {step.step ?? i + 1}
                  </span>
                  <div>
                    <p>{step.description || "ステップ"}</p>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      {step.url && <span>{step.url}</span>}
                      {step.timestamp && (
                        <span>
                          {new Date(step.timestamp).toLocaleString("ja")}
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Metadata (Extended Environment) */}
      {report.metadata && Object.keys(report.metadata).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              拡張環境データ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MetadataView metadata={report.metadata as Record<string, unknown>} />
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        報告日時: {new Date(report.created_at).toLocaleString("ja")}
      </p>
    </div>
  );
}

function EnvRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <TableRow>
      <TableCell className="w-48 font-medium text-muted-foreground">
        {label}
      </TableCell>
      <TableCell className="text-sm">{children}</TableCell>
    </TableRow>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatMs(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

function MetadataSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{title}</h4>
      <Table>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}

function MetadataView({
  metadata,
}: {
  metadata: Record<string, unknown>;
}) {
  const m = metadata;
  const hasNetwork = m.effective_type != null || m.downlink != null || m.rtt != null || m.online != null;
  const hasPerf = m.page_load_time != null || m.dom_content_loaded != null || m.ttfb != null;
  const hasMem = m.js_heap_used != null;
  const hasPage = m.referrer != null || m.active_element != null || m.cookie_count != null || m.service_worker != null;
  const hasStorage = m.local_storage_keys != null || m.session_storage_keys != null;

  const boolLabel = (v: unknown) => (v ? "有効" : "無効");
  const storageKeys = (keys: unknown) => {
    if (!Array.isArray(keys) || keys.length === 0) return "なし";
    return keys.join(", ");
  };

  return (
    <div className="space-y-4">
      {hasNetwork && (
        <MetadataSection title="ネットワーク">
          {m.effective_type != null && (
            <EnvRow label="接続タイプ">{String(m.effective_type)}</EnvRow>
          )}
          {m.downlink != null && (
            <EnvRow label="ダウンリンク">{m.downlink as number} Mbps</EnvRow>
          )}
          {m.rtt != null && (
            <EnvRow label="RTT">{m.rtt as number} ms</EnvRow>
          )}
          {m.online != null && (
            <EnvRow label="オンライン">{boolLabel(m.online)}</EnvRow>
          )}
        </MetadataSection>
      )}

      {hasPerf && (
        <MetadataSection title="パフォーマンス">
          {m.page_load_time != null && (
            <EnvRow label="ページ読込時間">{formatMs(m.page_load_time as number)}</EnvRow>
          )}
          {m.dom_content_loaded != null && (
            <EnvRow label="DOM Content Loaded">{formatMs(m.dom_content_loaded as number)}</EnvRow>
          )}
          {m.ttfb != null && (
            <EnvRow label="TTFB">{formatMs(m.ttfb as number)}</EnvRow>
          )}
        </MetadataSection>
      )}

      {hasMem && (
        <MetadataSection title="メモリ">
          {m.js_heap_used != null && (
            <EnvRow label="JS Heap使用量">{formatBytes(m.js_heap_used as number)}</EnvRow>
          )}
          {m.js_heap_total != null && (
            <EnvRow label="JS Heap合計">{formatBytes(m.js_heap_total as number)}</EnvRow>
          )}
          {m.js_heap_limit != null && (
            <EnvRow label="JS Heap上限">{formatBytes(m.js_heap_limit as number)}</EnvRow>
          )}
        </MetadataSection>
      )}

      {hasPage && (
        <MetadataSection title="ページ">
          {m.referrer != null && (
            <EnvRow label="リファラー">{String(m.referrer) || "なし"}</EnvRow>
          )}
          {m.active_element != null && (
            <EnvRow label="アクティブ要素">
              <code className="rounded bg-muted px-1 text-xs">{`<${String(m.active_element)}>`}</code>
            </EnvRow>
          )}
          {m.cookie_count != null && (
            <EnvRow label="Cookie数">{m.cookie_count as number}</EnvRow>
          )}
          {m.service_worker != null && (
            <EnvRow label="Service Worker">{boolLabel(m.service_worker)}</EnvRow>
          )}
        </MetadataSection>
      )}

      {hasStorage && (
        <MetadataSection title="ストレージ">
          {m.local_storage_keys != null && (
            <EnvRow label="LocalStorageキー">
              <span className="text-xs">{storageKeys(m.local_storage_keys)}</span>
            </EnvRow>
          )}
          {m.session_storage_keys != null && (
            <EnvRow label="SessionStorageキー">
              <span className="text-xs">{storageKeys(m.session_storage_keys)}</span>
            </EnvRow>
          )}
        </MetadataSection>
      )}
    </div>
  );
}
