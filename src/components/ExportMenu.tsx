import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Printer,
} from 'lucide-react';
import { CanvasDocument } from '../types/canvas';
import {
  downloadFile,
  exportToCSV,
  exportToMarkdown,
  exportToPng,
  sanitizeFilename,
} from '../utils/exporters';

interface ExportMenuProps {
  documentData: CanvasDocument;
  isDark: boolean;
  onNotify?: (message: string) => void;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path below.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export const ExportMenu: React.FC<ExportMenuProps> = ({
  documentData,
  isDark,
  onNotify,
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const baseName = sanitizeFilename(documentData.title);

  const handlePrint = () => {
    setOpen(false);
    setTimeout(() => window.print(), 120);
  };

  const handlePng = async () => {
    setExportingPng(true);
    try {
      await exportToPng(documentData, isDark);
      onNotify?.('تصویر PNG ساخته شد');
    } catch {
      onNotify?.('ساخت تصویر ناموفق بود، دوباره تلاش کنید');
    } finally {
      setExportingPng(false);
      setOpen(false);
    }
  };

  const handleMarkdown = () => {
    const md = exportToMarkdown(documentData);
    downloadFile(md, `${baseName}.md`, 'text/markdown;charset=utf-8');
    setOpen(false);
  };

  const handleCsv = () => {
    const csv = exportToCSV(documentData);
    downloadFile(csv, `${baseName}.csv`, 'text/csv;charset=utf-8');
    setOpen(false);
  };

  const handleJson = () => {
    const json = JSON.stringify(documentData, null, 2);
    downloadFile(json, `${baseName}.json`, 'application/json;charset=utf-8');
    setOpen(false);
  };

  const handleCopyMarkdown = async () => {
    const md = exportToMarkdown(documentData);
    const ok = await copyText(md);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } else {
      onNotify?.('کپی نشد؛ دسترسی کلیپ‌بورد را بررسی کنید');
    }
  };

  return (
    <div ref={containerRef} className="relative no-print shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>خروجی گرفتن</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-80" />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg py-1.5 z-40">
          <button
            type="button"
            onClick={handlePrint}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-right text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-400" />
            <span>چاپ یا ذخیره PDF (افقی)</span>
          </button>

          <button
            type="button"
            onClick={handlePng}
            disabled={exportingPng}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-right text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            <ImageIcon className="w-4 h-4 text-slate-400" />
            <span>{exportingPng ? 'در حال ساخت تصویر...' : 'دانلود تصویر باکیفیت (PNG)'}</span>
          </button>

          <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

          <button
            type="button"
            onClick={handleMarkdown}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-right text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <FileText className="w-4 h-4 text-slate-400" />
            <span>دانلود فایل Markdown (.md)</span>
          </button>

          <button
            type="button"
            onClick={handleCsv}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-right text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-400" />
            <span>دانلود جدول اکسل (.csv)</span>
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-right text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Copy className="w-4 h-4 text-slate-400" />
            )}
            <span>{copied ? 'متن کپی شد' : 'کپی متن کامل در کلیپ‌بورد'}</span>
          </button>

          <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

          <button
            type="button"
            onClick={handleJson}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-right text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <FileCode2 className="w-4 h-4 text-slate-400" />
            <span>خروجی پشتیبان (JSON)</span>
          </button>
        </div>
      )}
    </div>
  );
};
