import { useEffect, useRef, useState } from 'react';
import {
  Columns3,
  LayoutGrid,
  LayoutTemplate,
  List,
  Menu,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  SlidersHorizontal,
  Sun,
  TableProperties,
} from 'lucide-react';
import { CanvasCell } from './components/CanvasCell';
import { CustomizeModal } from './components/CustomizeModal';
import { ExportMenu } from './components/ExportMenu';
import { Sidebar } from './components/Sidebar';
import { TableView } from './components/TableView';
import { TemplatesModal } from './components/TemplatesModal';
import {
  CANVAS_TEMPLATES,
  createBMCBlocks,
  createBusinessPlanBlocks,
  createDocumentFromTemplate,
  createLeanBlocks,
  FRAMEWORK_LABELS,
  switchDocumentFramework,
  uid,
} from './data/presets';
import {
  CanvasBlock,
  CanvasDocument,
  CanvasFramework,
  CanvasSettings,
  CanvasTemplate,
  ViewMode,
} from './types/canvas';
import { coerceDocument, parseImportedDocument } from './utils/exporters';

const STORAGE_DOCS_KEY = 'boomsaz_documents_v1';
const STORAGE_ACTIVE_KEY = 'boomsaz_active_id_v1';
const STORAGE_THEME_KEY = 'boomsaz_theme_v1';

function loadDocuments(): CanvasDocument[] {
  try {
    const saved = localStorage.getItem(STORAGE_DOCS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        const docs = parsed
          .map((doc) => coerceDocument(doc))
          .filter((doc): doc is CanvasDocument => doc !== null);
        if (docs.length > 0) return docs;
      }
    }
  } catch {
    // Corrupted or unavailable storage falls back to a fresh canvas.
  }
  return createInitialDocuments();
}

function documentHasContent(doc: CanvasDocument): boolean {
  return doc.blocks.some(
    (block) =>
      block.freeText.trim().length > 0 ||
      block.items.some((item) => item.text.trim().length > 0)
  );
}

function createInitialDocuments(): CanvasDocument[] {
  const blankLean = createDocumentFromTemplate(CANVAS_TEMPLATES[0]);
  blankLean.title = 'ایده جدید من';
  blankLean.subtitle = 'روی هر خانه جدول کلیک کنید و مستقیم بنویسید';

  const saasSample = createDocumentFromTemplate(CANVAS_TEMPLATES[3]);
  return [blankLean, saasSample];
}

export default function App() {
  const [documents, setDocuments] = useState<CanvasDocument[]>(loadDocuments);

  const [activeId, setActiveId] = useState<string>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_ACTIVE_KEY);
      if (savedId) return savedId;
    } catch {
      // Ignore
    }
    return '';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_THEME_KEY);
      if (stored === 'dark') return true;
      if (stored === 'light') return false;
    } catch {
      // Ignore and fall back to the OS preference.
    }
    return (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
    );
  });

  const [viewMode, setViewMode] = useState<ViewMode>('canvas');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [focusBlockId, setFocusBlockId] = useState<string | null>(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<number | null>(null);

  const activeDoc =
    documents.find((d) => d.id === activeId) ?? documents[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(documents));
    } catch {
      // Storage quota fallback
    }
  }, [documents]);

  useEffect(() => {
    if (activeDoc) {
      try {
        localStorage.setItem(STORAGE_ACTIVE_KEY, activeDoc.id);
      } catch {
        // Ignore
      }
    }
  }, [activeDoc]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [isDark]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(e.target as Node)) {
        setOptionsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOptionsMenuOpen(false);
      setMobileSidebarOpen(false);
      setTemplatesOpen(false);
      setCustomizeOpen(false);
      setFocusBlockId(null);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current);
    }
    setToastMessage(msg);
    toastTimer.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimer.current = null;
    }, 2600);
  };

  const updateActiveDoc = (updater: (doc: CanvasDocument) => CanvasDocument) => {
    if (!activeDoc) return;
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === activeDoc.id
          ? { ...updater(d), updatedAt: new Date().toISOString() }
          : d
      )
    );
  };

  const handleUpdateBlock = (
    blockId: string,
    updater: (prev: CanvasBlock) => CanvasBlock
  ) => {
    updateActiveDoc((doc) => ({
      ...doc,
      blocks: doc.blocks.map((b) => (b.id === blockId ? updater(b) : b)),
    }));
  };

  const handleUpdateSettings = (patch: Partial<CanvasSettings>) => {
    updateActiveDoc((doc) => {
      let nextBlocks = doc.blocks;
      if (patch.editorMode && patch.editorMode !== doc.settings.editorMode) {
        if (patch.editorMode === 'freetext') {
          nextBlocks = doc.blocks.map((b) => ({
            ...b,
            freeText: b.items.map((it) => it.text).filter(Boolean).join('\n'),
          }));
        } else {
          nextBlocks = doc.blocks.map((b) => {
            const lines = b.freeText
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean);
            return {
              ...b,
              items: lines.map((text, idx) => ({
                id: b.items[idx]?.id ?? uid(),
                text,
                status: b.items[idx]?.status ?? 'default',
              })),
            };
          });
        }
      }
      return {
        ...doc,
        blocks: nextBlocks,
        settings: { ...doc.settings, ...patch },
      };
    });
  };

  const handleSwitchFramework = (framework: CanvasFramework) => {
    if (!activeDoc || activeDoc.framework === framework) return;
    if (
      documentHasContent(activeDoc) &&
      !window.confirm(
        'با تغییر چارچوب، نوشته‌هایی که در ساختار جدید جایی ندارند پاک می‌شوند. ادامه می‌دهید؟'
      )
    ) {
      return;
    }
    updateActiveDoc((doc) => switchDocumentFramework(doc, framework));
  };

  const handleCreateBlank = () => {
    const fresh = createDocumentFromTemplate(CANVAS_TEMPLATES[0]);
    fresh.title = `بوم جدید ${documents.length + 1}`;
    setDocuments((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
  };

  const handleCreateFromTemplate = (template: CanvasTemplate) => {
    const created = createDocumentFromTemplate(template);
    setDocuments((prev) => [created, ...prev]);
    setActiveId(created.id);
    showToast(`«${template.name}» ساخته شد`);
  };

  const handleApplyTemplateToCurrent = (template: CanvasTemplate) => {
    if (!activeDoc) return;
    if (
      documentHasContent(activeDoc) &&
      !window.confirm(
        'محتوای فعلی این بوم با ساختار الگو جایگزین می‌شود. ادامه می‌دهید؟'
      )
    ) {
      return;
    }
    updateActiveDoc((doc) => ({
      ...doc,
      framework: template.framework,
      blocks: template.createBlocks(),
      subtitle: template.defaultSubtitle,
    }));
    showToast(`الگوی «${template.name}» اعمال شد`);
  };

  const handleDuplicate = (id: string) => {
    const target = documents.find((d) => d.id === id);
    if (!target) return;
    const now = new Date().toISOString();
    const copy: CanvasDocument = {
      ...target,
      id: uid(),
      title: `${target.title} (کپی)`,
      blocks: target.blocks.map((b) => ({
        ...b,
        id: uid(),
        items: b.items.map((it) => ({ ...it, id: uid() })),
      })),
      createdAt: now,
      updatedAt: now,
    };
    setDocuments((prev) => [copy, ...prev]);
    setActiveId(copy.id);
    showToast('بوم تکثیر شد');
  };

  const handleDelete = (id: string) => {
    if (documents.length <= 1) {
      showToast('حداقل یک بوم باید باقی بماند');
      return;
    }
    const target = documents.find((d) => d.id === id);
    if (!target) return;
    const label = target.title.trim() || 'بوم بدون عنوان';
    if (!window.confirm(`«${label}» حذف شود؟ این کار قابل بازگشت نیست.`)) return;
    const remaining = documents.filter((d) => d.id !== id);
    setDocuments(remaining);
    if (activeDoc.id === id) {
      setActiveId(remaining[0].id);
    }
    showToast('بوم حذف شد');
  };

  const handleImportJson = (raw: string) => {
    const imported = parseImportedDocument(raw);
    if (!imported) {
      showToast('فرمت فایل JSON معتبر نیست');
      return;
    }
    setDocuments((prev) => [imported, ...prev]);
    setActiveId(imported.id);
    showToast('فایل با موفقیت وارد شد');
  };

  const handleResetLayout = () => {
    if (!activeDoc || activeDoc.framework === 'custom') return;
    let defaults: CanvasBlock[] = [];
    if (activeDoc.framework === 'lean') defaults = createLeanBlocks();
    else if (activeDoc.framework === 'bmc') defaults = createBMCBlocks();
    else if (activeDoc.framework === 'business_plan') defaults = createBusinessPlanBlocks();

    const byKey = new Map(activeDoc.blocks.map((b) => [b.key, b]));
    const merged = defaults.map((def) => {
      const existing = byKey.get(def.key);
      if (!existing) return def;
      return {
        ...def,
        items: existing.items,
        freeText: existing.freeText,
      };
    });
    updateActiveDoc((doc) => ({ ...doc, blocks: merged }));
    showToast('چیدمان استاندارد بازیابی شد');
  };

  if (!activeDoc) return null;

  const visibleBlocks = activeDoc.blocks.filter((b) => b.visible);
  const completedCount = visibleBlocks.filter((b) =>
    activeDoc.settings.editorMode === 'freetext'
      ? b.freeText.trim().length > 0
      : b.items.some((it) => it.text.trim().length > 0)
  ).length;

  const isArchitectural =
    (activeDoc.framework === 'lean' || activeDoc.framework === 'bmc') &&
    visibleBlocks.every((b) => b.colStart && b.rowStart);

  return (
    <div className="min-h-screen h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Top Bar: Clean 3-Zone Header */}
      <header className="h-14 px-4 lg:px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-8 shrink-0 no-print">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="باز کردن فهرست بوم‌ها"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={sidebarCollapsed ? 'نمایش نوار کناری' : 'بستن نوار کناری'}
          >
            {sidebarCollapsed ? (
              <PanelRightOpen className="w-4 h-4" />
            ) : (
              <PanelRightClose className="w-4 h-4" />
            )}
          </button>
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            بوم‌ساز
          </span>
        </div>

        {/* Zone 2: Clean single-line navigation links / quick framework jumps */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
          <button
            type="button"
            onClick={() => handleSwitchFramework('lean')}
            className={`hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              activeDoc.framework === 'lean'
                ? 'text-slate-900 dark:text-slate-100 border-b border-slate-900 dark:border-slate-100'
                : ''
            }`}
          >
            بوم ناب
          </button>
          <button
            type="button"
            onClick={() => handleSwitchFramework('bmc')}
            className={`hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              activeDoc.framework === 'bmc'
                ? 'text-slate-900 dark:text-slate-100 border-b border-slate-900 dark:border-slate-100'
                : ''
            }`}
          >
            مدل کسب‌وکار
          </button>
          <button
            type="button"
            onClick={() => handleSwitchFramework('business_plan')}
            className={`hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              activeDoc.framework === 'business_plan'
                ? 'text-slate-900 dark:text-slate-100 border-b border-slate-900 dark:border-slate-100'
                : ''
            }`}
          >
            طرح کسب‌وکار
          </button>
          <button
            type="button"
            onClick={() => setTemplatesOpen(true)}
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 pb-0.5"
          >
            الگوهای آماده
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <ExportMenu documentData={activeDoc} isDark={isDark} onNotify={showToast} />
      </header>

      {/* Main Workspace Area */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {!sidebarCollapsed && (
          <Sidebar
            documents={documents}
            activeId={activeDoc.id}
            isOpenMobile={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onSelect={setActiveId}
            onCreateBlank={handleCreateBlank}
            onOpenTemplates={() => setTemplatesOpen(true)}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onImportJson={handleImportJson}
          />
        )}

        {/* Mobile drawer when sidebarCollapsed on desktop isn't relevant */}
        {sidebarCollapsed && mobileSidebarOpen && (
          <Sidebar
            documents={documents}
            activeId={activeDoc.id}
            isOpenMobile={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onSelect={setActiveId}
            onCreateBlank={handleCreateBlank}
            onOpenTemplates={() => setTemplatesOpen(true)}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onImportJson={handleImportJson}
          />
        )}

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-[1400px] mx-auto space-y-4">
            {/* Workspace Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800 no-print">
              <div className="flex flex-wrap items-center gap-2">
                {/* View Mode Segmented Control */}
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setViewMode('canvas')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      viewMode === 'canvas'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>نمای بوم جدولی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      viewMode === 'table'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <TableProperties className="w-3.5 h-3.5" />
                    <span>نمای سطری</span>
                  </button>
                </div>

                {/* Editor Mode Segmented Control */}
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg">
                  <button
                    type="button"
                    onClick={() => handleUpdateSettings({ editorMode: 'bullets' })}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeDoc.settings.editorMode === 'bullets'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>نکته به نکته</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateSettings({ editorMode: 'freetext' })}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeDoc.settings.editorMode === 'freetext'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <span>متن آزاد</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTemplatesOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <LayoutTemplate className="w-3.5 h-3.5 text-slate-500" />
                  <span>الگوهای آماده</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFocusBlockId(null);
                    setCustomizeOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Columns3 className="w-3.5 h-3.5 text-slate-500" />
                  <span>سفارشی‌سازی فیلدها</span>
                </button>

                {/* Options Popover */}
                <div ref={optionsRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setOptionsMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                    <span>تنظیمات</span>
                  </button>

                  {optionsMenuOpen && (
                    <div className="absolute left-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-3 z-40 space-y-2.5">
                      <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 px-1">
                        گزینه‌های نمایش جدول
                      </div>

                      <label className="flex items-center justify-between gap-2 px-1 py-1 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                        <span>نمایش سوالات راهنما</span>
                        <input
                          type="checkbox"
                          checked={activeDoc.settings.showPrompts}
                          onChange={(e) =>
                            handleUpdateSettings({ showPrompts: e.target.checked })
                          }
                          className="accent-blue-600 rounded"
                        />
                      </label>

                      <label className="flex items-center justify-between gap-2 px-1 py-1 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                        <span>نمایش شماره ترتیب پر کردن</span>
                        <input
                          type="checkbox"
                          checked={activeDoc.settings.showFillOrder}
                          onChange={(e) =>
                            handleUpdateSettings({ showFillOrder: e.target.checked })
                          }
                          className="accent-blue-600 rounded"
                        />
                      </label>

                      <label className="flex items-center justify-between gap-2 px-1 py-1 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                        <span>نمایش معادل انگلیسی</span>
                        <input
                          type="checkbox"
                          checked={activeDoc.settings.showEnglishLabels}
                          onChange={(e) =>
                            handleUpdateSettings({
                              showEnglishLabels: e.target.checked,
                            })
                          }
                          className="accent-blue-600 rounded"
                        />
                      </label>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between px-1">
                        <span className="text-xs text-slate-700 dark:text-slate-200">
                          تراکم جدول
                        </span>
                        <div className="inline-flex bg-slate-100 dark:bg-slate-800 rounded-md p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateSettings({ density: 'comfortable' })
                            }
                            className={`px-2 py-0.5 text-[11px] rounded ${
                              activeDoc.settings.density === 'comfortable'
                                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                                : 'text-slate-500'
                            }`}
                          >
                            معمولی
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateSettings({ density: 'compact' })
                            }
                            className={`px-2 py-0.5 text-[11px] rounded ${
                              activeDoc.settings.density === 'compact'
                                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                                : 'text-slate-500'
                            }`}
                          >
                            فشرده
                          </button>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between px-1">
                        <span className="text-xs text-slate-700 dark:text-slate-200">
                          تغییر چارچوب فعلی
                        </span>
                        <select
                          value={activeDoc.framework}
                          onChange={(e) =>
                            handleSwitchFramework(e.target.value as CanvasFramework)
                          }
                          className="text-[11px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1 focus:outline-none"
                        >
                          <option value="lean">بوم ناب</option>
                          <option value="bmc">مدل کسب‌وکار</option>
                          <option value="business_plan">طرح کسب‌وکار</option>
                          <option value="custom">سفارشی</option>
                        </select>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => setIsDark((d) => !d)}
                          className="w-full flex items-center justify-between px-2 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        >
                          <span>{isDark ? 'تم روشن' : 'تم تیره'}</span>
                          {isDark ? (
                            <Sun className="w-3.5 h-3.5 text-amber-400" />
                          ) : (
                            <Moon className="w-3.5 h-3.5 text-slate-500" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Canvas Document Title & Clean Unboxed Metadata */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-0.5">
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={activeDoc.title}
                  onChange={(e) =>
                    updateActiveDoc((doc) => ({ ...doc, title: e.target.value }))
                  }
                  placeholder="نام پروژه یا ایده..."
                  className="w-full bg-transparent text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 focus:outline-none placeholder:text-slate-300 dark:placeholder:text-slate-700"
                />
                <input
                  type="text"
                  value={activeDoc.subtitle}
                  onChange={(e) =>
                    updateActiveDoc((doc) => ({ ...doc, subtitle: e.target.value }))
                  }
                  placeholder="توضیح کوتاه یا نسخه بوم (اختیاری)..."
                  className="w-full bg-transparent text-xs text-slate-500 dark:text-slate-400 mt-1 focus:outline-none placeholder:text-slate-300 dark:placeholder:text-slate-700"
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                <span>{FRAMEWORK_LABELS[activeDoc.framework]}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {completedCount} از {visibleBlocks.length} بخش تکمیل‌شده
                </span>
              </div>
            </div>

            {/* Main Table / Grid Surface */}
            {viewMode === 'table' ? (
              <TableView
                blocks={activeDoc.blocks}
                settings={activeDoc.settings}
                onUpdateBlock={handleUpdateBlock}
                onEditBlockMeta={(block) => {
                  setFocusBlockId(block.id);
                  setCustomizeOpen(true);
                }}
              />
            ) : (
              <div className="print-canvas-wrapper grid grid-cols-1 md:grid-cols-2 lg:grid-cols-10 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {visibleBlocks.map((block) => (
                  <CanvasCell
                    key={block.id}
                    block={block}
                    settings={activeDoc.settings}
                    isArchitectural={isArchitectural}
                    onUpdateBlock={handleUpdateBlock}
                    onEditBlockMeta={(b) => {
                      setFocusBlockId(b.id);
                      setCustomizeOpen(true);
                    }}
                  />
                ))}
              </div>
            )}

            {/* Quiet Action Hint Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11.5px] text-slate-400 dark:text-slate-500 no-print">
              <span>
                برای نوشتن روی هر خانه کلیک کنید · با Enter نکته جدید اضافه می‌شود · تغییرات خودکار ذخیره می‌شوند
              </span>
              <span className="tabular-nums">
                بروزرسانی: {new Date(activeDoc.updatedAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <CustomizeModal
        open={customizeOpen}
        onClose={() => {
          setCustomizeOpen(false);
          setFocusBlockId(null);
        }}
        blocks={activeDoc.blocks}
        framework={activeDoc.framework}
        initialFocusBlockId={focusBlockId}
        onUpdateBlocks={(newBlocks) =>
          updateActiveDoc((doc) => ({ ...doc, blocks: newBlocks }))
        }
        onResetLayout={handleResetLayout}
      />

      <TemplatesModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onCreateFromTemplate={handleCreateFromTemplate}
        onApplyToCurrent={handleApplyTemplateToCurrent}
      />

      {/* Lightweight Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg no-print">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
