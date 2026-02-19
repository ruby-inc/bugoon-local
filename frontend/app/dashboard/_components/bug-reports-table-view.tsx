import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BugReportSummary } from "@/types";
import {
  SEVERITY_COLORS,
  STATUS_COLORS,
  STATUS_LABELS,
  SEVERITY_LABELS,
} from "./constants";

interface BugReportsTableViewProps {
  reports: BugReportSummary[];
}

export function BugReportsTableView({
  reports,
}: BugReportsTableViewProps) {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>タイトル</TableHead>
            <TableHead className="w-28">ステータス</TableHead>
            <TableHead className="w-28">重要度</TableHead>
            <TableHead className="hidden w-32 md:table-cell">
              報告者
            </TableHead>
            <TableHead className="w-32">日時</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reports.map((report) => (
            <TableRow key={report.id}>
              <TableCell>
                <Link
                  href={`/dashboard/reports/${report.id}`}
                  className="font-medium hover:underline"
                >
                  {report.title || `#${report.id}`}
                </Link>
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={STATUS_COLORS[report.status]}
                >
                  {STATUS_LABELS[report.status] || report.status}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={SEVERITY_COLORS[report.severity]}
                >
                  {SEVERITY_LABELS[report.severity] || report.severity}
                </Badge>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                {report.reporter_name || "-"}
              </TableCell>
              <TableCell
                className="text-sm text-muted-foreground"
                title={new Date(report.created_at).toLocaleString("ja")}
              >
                {(() => {
                  const d = new Date(report.created_at);
                  const now = new Date();
                  const isToday =
                    d.getFullYear() === now.getFullYear() &&
                    d.getMonth() === now.getMonth() &&
                    d.getDate() === now.getDate();
                  return isToday
                    ? d.toLocaleTimeString("ja", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : d.toLocaleDateString("ja");
                })()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
