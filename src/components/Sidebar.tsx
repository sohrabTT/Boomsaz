import React, { useRef, useState } from 'react';
import {
  Copy,
  FilePlus2,
  FolderOpen,
  LayoutTemplate,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { FRAMEWORK_LABELS } from '../data/presets';
import { CanvasDocument } from '../types/canvas';

interface SidebarProps {
  documents: CanvasDocument[];
  activeId: string;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelect: (id: string) => void;
  onCreateBlank: () => void;
  onOpenTemplates: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onImportJson: (raw: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  documents,
  activeId,
  isOpenMobile,
  onCloseMobile,
  onSelect,
  onCreateBlank,
  onOpenTemplates,
  onDuplicate,
  onDelete,
  onImportJson,
}) => {
  const [query, setQuery] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const needle = query.trim().toLowerCase();
  const filtered = documents.filter((doc) => {
    if (!needle) return true;
    return (
      doc.title.toLowerCase().includes(needle) ||
      doc.subtitle.toLowerCase().includes(needle)
    );
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const content = (
    <aside className="w-[268px] shrink-0 h-full flex flex-col bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 no-print">
      <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onCreateBlank}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white rounded-lg transition-colors whitespace-nowrap"
        >
          <FilePlus2 className="w-3.5 h-3.5" />
          <span>بوم جدید</span>
        </button>
        <button
          type="button"
          onClick={onOpenTemplates}
          title="شروع از الگوهای آماده"
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <LayoutTemplate className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 border-b border-slate-100 dark:border-slate-800/80">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در ایده‌ها..."
            className="w-full pr-8 pl-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="text-center py-8 px-4 text-xs text-slate-400 dark:text-slate-500 space-y-2">
            <FolderOpen className="w-5 h-5 mx-auto opacity-60" />
            <p>بومی با این عنوان پیدا نشد.</p>
          </div>
        ) : (
          filtered.map((doc) => {
            const isActive = doc.id === activeId;
            const dateStr = new Date(doc.updatedAt).toLocaleDateString('fa-IR');
            return (
              <div
                key={doc.id}
                onClick={() => {
                  onSelect(doc.id);
                  onCloseMobile();
                }}
                className={`group flex items-start justify-between gap-2 p-2.5 rounded-lg cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/35 text-blue-950 dark:text-blue-100'
                    : 'hover:bg-slate-100/80 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate">
                    {doc.title || 'بدون عنوان'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 truncate tabular-nums">
                    <span className="truncate">{FRAMEWORK_LABELS[doc.framework]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{dateStr}</span>
                  </div>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => onDuplicate(doc.id)}
                    title="تکثیر بوم"
                    className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {documents.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDelete(doc.id)}
                      title="حذف بوم"
                      className="p-1 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-white dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>وارد کردن فایل JSON</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block h-full">{content}</div>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/50"
          onClick={onCloseMobile}
        >
          <div onClick={(e) => e.stopPropagation()} className="h-full">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
