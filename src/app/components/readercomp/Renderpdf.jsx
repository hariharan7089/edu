"use client"
import { Viewer, Worker, SpecialZoomLevel, RotateDirection } from "@react-pdf-viewer/core";
import { fullScreenPlugin } from '@react-pdf-viewer/full-screen';
import { getFilePlugin } from '@react-pdf-viewer/get-file';
import { zoomPlugin } from '@react-pdf-viewer/zoom';
import { rotatePlugin } from '@react-pdf-viewer/rotate';
import "@react-pdf-viewer/core/lib/styles/index.css";
import '@react-pdf-viewer/full-screen/lib/styles/index.css';
import '@react-pdf-viewer/zoom/lib/styles/index.css';
import { useEffect, useState } from "react";
import axios from "axios";
import { HiOutlineMagnifyingGlassMinus, HiOutlineMagnifyingGlassPlus, HiOutlineArrowUturnRight, HiOutlineArrowsPointingOut, HiOutlineArrowDownTray, HiOutlineExclamationTriangle } from "react-icons/hi2";
import { Bone } from "@/app/components/Skeletons";

const ToolButton = ({ label, onClick, children }) => (
  <button type="button" onClick={onClick} aria-label={label} title={label}
    className="grid h-10 w-10 place-items-center rounded-full text-xl text-ink-soft transition hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500">
    {children}
  </button>
);

// The PDF itself, with a floating toolbar for zoom, rotate, full screen and download.
const PdfViewer = ({ fileId }) => {
  const [buffer, setBuffer] = useState(null);
  const [failed, setFailed] = useState(false);

  const zoomPluginInstance = zoomPlugin();
  const { CurrentScale, ZoomIn, ZoomOut } = zoomPluginInstance;
  const fullScreenPluginInstance = fullScreenPlugin();
  const { EnterFullScreen } = fullScreenPluginInstance;
  const getFilePluginInstance = getFilePlugin();
  const { Download } = getFilePluginInstance;
  const rotatePluginInstance = rotatePlugin();
  const { Rotate } = rotatePluginInstance;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Through the app's server: it checks access and avoids the storage CORS block
        const { data } = await axios.get(`/api/files/content`, { params: { id: fileId, kind: 'pdf' }, responseType: "arraybuffer" });
        if (!cancelled) setBuffer(new Uint8Array(data));
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true };
  }, [fileId]);

  if (failed) {
    return (
      <div className="mx-auto mt-16 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-soft">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-2xl text-amber-600"><HiOutlineExclamationTriangle /></span>
        <p className="font-semibold text-ink">We couldn't open this file</p>
        <p className="text-sm text-ink-muted">It may have been removed, or your connection dropped. Go back to the library and try again.</p>
      </div>
    );
  }

  if (!buffer) {
    // Page-shaped skeleton while the PDF downloads
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8" aria-busy="true" aria-label="Loading document">
        {[0, 1].map((p) => (
          <div key={p} className="flex aspect-[1/1.3] w-full flex-col gap-3 rounded-xl bg-white p-8 shadow-soft">
            <Bone className="h-6 w-2/3" />
            <Bone className="mt-3 h-3 w-full" /><Bone className="h-3 w-11/12" /><Bone className="h-3 w-full" /><Bone className="h-3 w-4/5" />
            <Bone className="mt-4 h-40 w-full" />
            <Bone className="h-3 w-full" /><Bone className="h-3 w-10/12" /><Bone className="h-3 w-3/5" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="reader-pdf relative h-full w-full">
      <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
        <Viewer
          fileUrl={buffer}
          plugins={[fullScreenPluginInstance, zoomPluginInstance, getFilePluginInstance, rotatePluginInstance]}
          enableSmoothScroll
          defaultScale={SpecialZoomLevel.PageWidth}
        />
      </Worker>

      <div role="toolbar" aria-label="Document tools"
        className="fixed bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-zinc-200 bg-white/95 p-1 shadow-lift backdrop-blur">
        <ZoomOut>{(p) => <ToolButton label="Zoom out" onClick={p.onClick}><HiOutlineMagnifyingGlassMinus /></ToolButton>}</ZoomOut>
        <span className="min-w-[3.5rem] text-center text-sm font-semibold tabular-nums text-ink">
          <CurrentScale>{(p) => `${Math.round(p.scale * 100)}%`}</CurrentScale>
        </span>
        <ZoomIn>{(p) => <ToolButton label="Zoom in" onClick={p.onClick}><HiOutlineMagnifyingGlassPlus /></ToolButton>}</ZoomIn>
        <span className="mx-1 h-6 w-px bg-zinc-200" aria-hidden />
        <Rotate direction={RotateDirection.Forward}>{(p) => <ToolButton label="Rotate pages" onClick={p.onClick}><HiOutlineArrowUturnRight /></ToolButton>}</Rotate>
        <EnterFullScreen>{(p) => <ToolButton label="Full screen" onClick={p.onClick}><HiOutlineArrowsPointingOut /></ToolButton>}</EnterFullScreen>
        <Download>{(p) => <ToolButton label="Download" onClick={p.onClick}><HiOutlineArrowDownTray /></ToolButton>}</Download>
      </div>
    </div>
  );
};

export default PdfViewer;
