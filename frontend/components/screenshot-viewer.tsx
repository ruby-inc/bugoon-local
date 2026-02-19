"use client";

import { useEffect, useState, useCallback, useRef } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3100";

interface Annotation {
  type: string;
  center_x: number;
  center_y: number;
  radius_x: number;
  radius_y: number;
  stroke_color: string;
  stroke_width: number;
  comment?: string;
}

interface AnnotationData {
  image_width: number;
  image_height: number;
  annotations: Annotation[];
}

interface ScreenshotViewerProps {
  screenshotPath: string;
  annotationData?: Record<string, unknown> | null;
  reportId?: number;
  onDownloadReady?: (actions: {
    downloadOriginal: () => void;
    downloadAnnotated: (() => void) | null;
  }) => void;
}

export function ScreenshotViewer({
  screenshotPath,
  annotationData,
  reportId,
  onDownloadReady,
}: ScreenshotViewerProps) {
  const hasPath = Boolean(screenshotPath);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(hasPath);
  const [error, setError] = useState<string | null>(
    hasPath ? null : "スクリーンショットパスがありません"
  );
  const [imageLoaded, setImageLoaded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [tooltip, setTooltip] = useState<{
    text: string;
    x: number;
    y: number;
  } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!screenshotPath) return;
    const url = `${API_BASE_URL}/api/v1/screenshots/${screenshotPath}`;
    setImageUrl(url);
    setLoading(false);
  }, [screenshotPath]);

  const annotations = annotationData
    ? (annotationData as unknown as AnnotationData)
    : null;

  const handleAnnotationHover = useCallback(
    (annotation: Annotation, e: React.MouseEvent) => {
      if (annotation.comment) {
        setTooltip({ text: annotation.comment, x: e.clientX, y: e.clientY });
      }
    },
    []
  );

  const handleAnnotationLeave = useCallback(() => {
    setTooltip(null);
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
  }, []);

  const suffix = reportId ? `_${reportId}` : "";

  const downloadOriginal = useCallback(() => {
    if (!imageUrl) return;
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `screenshot${suffix}.png`;
    a.target = "_blank";
    a.click();
  }, [imageUrl, suffix]);

  const downloadWithAnnotations = useCallback(() => {
    if (!imgRef.current || !annotations) return;
    const img = imgRef.current;
    const w = annotations.image_width;
    const h = annotations.image_height;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, w, h);
    for (const a of annotations.annotations) {
      ctx.beginPath();
      ctx.ellipse(a.center_x, a.center_y, a.radius_x, a.radius_y, 0, 0, Math.PI * 2);
      ctx.strokeStyle = a.stroke_color || "#FF0000";
      ctx.lineWidth = a.stroke_width || 3;
      ctx.stroke();
    }
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `screenshot-annotated${suffix}.png`;
      link.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }, [annotations, suffix]);

  useEffect(() => {
    if (imageLoaded && onDownloadReady) {
      onDownloadReady({
        downloadOriginal,
        downloadAnnotated: annotations?.annotations?.length ? downloadWithAnnotations : null,
      });
    }
  }, [imageLoaded, onDownloadReady, downloadOriginal, downloadWithAnnotations, annotations]);

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-md bg-muted">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !imageUrl) {
    return (
      <div className="flex h-48 items-center justify-center rounded-md bg-muted">
        <div className="text-center text-sm text-muted-foreground">
          <p>{error || "スクリーンショットが利用できません"}</p>
          <p className="mt-1 text-xs">パス: <code>{screenshotPath}</code></p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <button onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))} className="rounded border px-2 py-1 hover:bg-muted">-</button>
        <span>{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom((z) => Math.min(z + 0.25, 4))} className="rounded border px-2 py-1 hover:bg-muted">+</button>
        {zoom !== 1 && (
          <button onClick={resetView} className="rounded border px-2 py-1 hover:bg-muted">リセット</button>
        )}
      </div>
      <div className="relative max-h-[70vh] overflow-auto rounded-md border bg-muted">
        <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left", transition: "transform 0.2s ease" }} className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={imgRef} src={imageUrl} alt="Bug report screenshot" className="block max-w-full" crossOrigin="anonymous"
            onLoad={() => setImageLoaded(true)}
            onError={() => { setImageUrl(null); setError("読み込みに失敗しました"); }}
          />
          {imageLoaded && annotations && annotations.annotations.length > 0 && (
            <svg className="absolute left-0 top-0" width="100%" height="100%"
              viewBox={`0 0 ${annotations.image_width} ${annotations.image_height}`}
              preserveAspectRatio="xMidYMid meet" style={{ pointerEvents: "none" }}>
              {annotations.annotations.map((a, i) => (
                <ellipse key={i} cx={a.center_x} cy={a.center_y} rx={a.radius_x} ry={a.radius_y}
                  stroke={a.stroke_color || "#FF0000"} strokeWidth={a.stroke_width || 3} fill="none"
                  style={{ pointerEvents: "auto", cursor: a.comment ? "pointer" : "default" }}
                  onMouseEnter={(e) => handleAnnotationHover(a, e)} onMouseLeave={handleAnnotationLeave}
                />
              ))}
            </svg>
          )}
        </div>
      </div>
      {tooltip && (
        <div className="pointer-events-none fixed z-50 rounded bg-gray-900 px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: tooltip.x + 12, top: tooltip.y + 12 }}>
          {tooltip.text}
        </div>
      )}
    </div>
  );
}
