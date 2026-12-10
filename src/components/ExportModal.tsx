import { useMemo, useState } from 'react';
import { Check, Copy, Download, Printer, X } from 'lucide-react';
import { OXFORD_SCHEDULE_DAYS, OXFORD_SHOWS } from '../data/oxfordCourseData';
import type { SavedItineraryItem } from '../types/theatre';
import { exportItineraryToMarkdown } from '../utils/scheduleEngine';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  itinerary: SavedItineraryItem[];
  favoriteVenueIds: string[];
  visitedVenueIds: string[];
}

export function ExportModal({
  isOpen,
  onClose,
  itinerary,
  favoriteVenueIds,
  visitedVenueIds,
}: ExportModalProps) {
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(
    () => exportItineraryToMarkdown(itinerary, OXFORD_SHOWS, OXFORD_SCHEDULE_DAYS),
    [itinerary]
  );

  if (!isOpen) return null;

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      itinerary,
      favoriteVenueIds,
      visitedVenueIds,
    };
    triggerDownload(
      JSON.stringify(payload, null, 2),
      'theatre-atlas-itinerary-2027.json',
      'application/json'
    );
  };

  const handleDownloadMarkdown = () => {
    triggerDownload(
      markdown,
      'oxford-2027-theatre-itinerary.md',
      'text/markdown;charset=utf-8'
    );
  };

  const handlePrint = () => {
    onClose();
    window.setTimeout(() => window.print(), 150);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="导出或打印看戏行程"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-[#E6E0D6] bg-[#FBF9F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E6E0D6] px-6 py-4">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
              导出与离线备份行程
            </h2>
            <p className="text-xs text-[#78716C]">
              支持打印 PDF、下载 Markdown 看戏指南（可直接存入 GitHub 仓库）或导出 JSON 备份。
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭导出窗口"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#78716C] hover:bg-[#EAE4D9] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center justify-center gap-2 rounded-md bg-[#881337] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#6F0F2D]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              打印 / 导出 PDF
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="flex items-center justify-center gap-2 rounded-md border border-[#D6CEBE] bg-white px-4 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              下载 Markdown (.md)
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="flex items-center justify-center gap-2 rounded-md border border-[#D6CEBE] bg-white px-4 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#F2EFE9]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              下载 JSON 备份
            </button>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#57534E]">
                Markdown 预览（已选 {itinerary.length} 场演出）
              </span>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="flex items-center gap-1 font-medium text-[#881337] hover:underline"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    已复制到剪贴板
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    复制文本
                  </>
                )}
              </button>
            </div>
            <pre className="font-tabular max-h-64 overflow-auto rounded-lg border border-[#E6E0D6] bg-white p-4 text-xs leading-relaxed text-[#292524]">
              {markdown}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
