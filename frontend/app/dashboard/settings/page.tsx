"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SettingsPage() {
  const [copied, setCopied] = useState<string | null>(null);
  const [widgetPosition, setWidgetPosition] = useState("bottom-right");

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const widgetHost =
    process.env.NEXT_PUBLIC_WIDGET_HOST || "http://localhost:3101";
  const positionAttr = widgetPosition !== "bottom-right" ? ` data-position="${widgetPosition}"` : "";
  const embedCode = `<script src="${widgetHost}/widget/v1/bugoon.js" data-api-key="local" data-api-url="http://localhost:3100"${positionAttr}></script>`;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold">設定</h2>

      {/* Embed Code */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">埋め込みコード</CardTitle>
          <CardDescription>
            このコードをサイトの&lt;body&gt;タグの直前に貼り付けてください
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="mb-2 block text-xs">ウィジェット位置</Label>
            <div className="grid grid-cols-4 gap-2">
              {([
                { value: "top-left", label: "左上" },
                { value: "top-right", label: "右上" },
                { value: "bottom-left", label: "左下" },
                { value: "bottom-right", label: "右下" },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setWidgetPosition(opt.value)}
                  className={`rounded-md border px-2 py-1.5 text-xs transition-colors ${
                    widgetPosition === opt.value
                      ? "border-primary bg-primary/10 font-medium text-primary"
                      : "text-muted-foreground hover:border-foreground/30"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-start gap-2">
            <code className="flex-1 rounded-md bg-muted px-3 py-2 text-xs leading-relaxed">
              {embedCode}
            </code>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(embedCode, "embed")}
            >
              {copied === "embed" ? "コピーしました" : "コピー"}
            </Button>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
