import { useEffect, useRef, useState } from "react";

/**
 * Renders a PDF blob to canvases with pdf.js.
 * Native <embed>/<iframe> PDF viewers are blocked inside sandboxed preview
 * frames, so we rasterise the pages ourselves.
 */
export function PdfPreview({ url }: { url: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = "";
    setStatus("loading");

    (async () => {
      const pdfjs = await import("pdfjs-dist");
      const workerSrc = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

      const data = await (await fetch(url)).arrayBuffer();
      const doc = await pdfjs.getDocument({ data }).promise;
      if (cancelled) return;
      setPageCount(doc.numPages);

      const max = Math.min(doc.numPages, 40);
      for (let i = 1; i <= max; i++) {
        const page = await doc.getPage(i);
        if (cancelled) return;
        const viewport = page.getViewport({ scale: 1.4 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.className = "mx-auto mb-3 w-full max-w-full rounded shadow";
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        container.appendChild(canvas);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        if (i === 1) setStatus("ready");
      }
      setStatus("ready");
    })().catch(() => {
      if (!cancelled) setStatus("error");
    });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="max-h-[70vh] overflow-auto bg-white/95 p-3">
      {status === "loading" && (
        <p className="py-10 text-center text-sm text-black/50">Rendering PDF preview…</p>
      )}
      {status === "error" && (
        <p className="py-10 text-center text-sm text-black/60">
          Couldn&apos;t render the preview here —{" "}
          <a href={url} target="_blank" rel="noreferrer" className="underline">
            open the PDF in a new tab
          </a>
          .
        </p>
      )}
      <div ref={containerRef} />
      {pageCount > 40 && status === "ready" && (
        <p className="py-3 text-center text-xs text-black/50">
          Showing first 40 of {pageCount} pages — download for the full report.
        </p>
      )}
    </div>
  );
}
