import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  HelpCircle,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { uid } from '../data/presets';
import { CanvasBlock, CanvasItem, CanvasSettings, ItemStatus } from '../types/canvas';

interface CanvasCellProps {
  block: CanvasBlock;
  settings: CanvasSettings;
  isArchitectural: boolean;
  onUpdateBlock: (blockId: string, updater: (prev: CanvasBlock) => CanvasBlock) => void;
  onEditBlockMeta: (block: CanvasBlock) => void;
}

const STATUS_CYCLE: ItemStatus[] = ['default', 'validated', 'hypothesis', 'priority'];

const STATUS_META: Record<
  ItemStatus,
  { label: string; colorClass: string }
> = {
  default: {
    label: 'عادی',
    colorClass: 'text-slate-400 dark:text-slate-500',
  },
  validated: {
    label: 'تاییدشده',
    colorClass: 'text-emerald-600 dark:text-emerald-400',
  },
  hypothesis: {
    label: 'فرضیه',
    colorClass: 'text-amber-600 dark:text-amber-400',
  },
  priority: {
    label: 'اولویت',
    colorClass: 'text-blue-600 dark:text-blue-400',
  },
};

function AutoTextarea({
  value,
  onChange,
  onKeyDown,
  onBlur,
  placeholder,
  className,
  inputRef,
}: {
  value: string;
  onChange: (val: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  inputRef?: React.Ref<HTMLTextAreaElement>;
}) {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);

  const syncHeight = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(() => {
    syncHeight(internalRef.current);
  }, [value]);

  return (
    <textarea
      ref={(node) => {
        internalRef.current = node;
        if (typeof inputRef === 'function') inputRef(node);
        else if (inputRef && typeof inputRef === 'object') {
          (inputRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
        }
        syncHeight(node);
      }}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      placeholder={placeholder}
      className={className}
    />
  );
}

export const CanvasCell: React.FC<CanvasCellProps> = ({
  block,
  settings,
  isArchitectural,
  onUpdateBlock,
  onEditBlockMeta,
}) => {
  const [draftText, setDraftText] = useState('');
  const [isCellFocused, setIsCellFocused] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const freeTextRef = useRef<HTMLTextAreaElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  const isCompact = settings.density === 'compact';

  const commitDraft = (keepFocus = false) => {
    const trimmed = draftText.trim();
    if (!trimmed) return;
    const lines = trimmed
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const newItems: CanvasItem[] = lines.map((text) => ({
      id: uid(),
      text,
      status: 'default',
    }));
    onUpdateBlock(block.id, (prev) => ({
      ...prev,
      items: [...prev.items, ...newItems],
    }));
    setDraftText('');
    if (keepFocus) {
      requestAnimationFrame(() => composerRef.current?.focus());
    }
  };

  const handleUpdateItem = (itemId: string, text: string) => {
    onUpdateBlock(block.id, (prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === itemId ? { ...it, text } : it)),
    }));
  };

  const handleCycleItemStatus = (itemId: string) => {
    onUpdateBlock(block.id, (prev) => ({
      ...prev,
      items: prev.items.map((it) => {
        if (it.id !== itemId) return it;
        const nextIdx = (STATUS_CYCLE.indexOf(it.status) + 1) % STATUS_CYCLE.length;
        return { ...it, status: STATUS_CYCLE[nextIdx] };
      }),
    }));
  };

  const handleDeleteItem = (itemId: string, focusIndex?: number) => {
    onUpdateBlock(block.id, (prev) => {
      const filtered = prev.items.filter((it) => it.id !== itemId);
      if (focusIndex !== undefined && filtered.length > 0) {
        const target = filtered[Math.max(0, Math.min(focusIndex, filtered.length - 1))];
        requestAnimationFrame(() => itemRefs.current[target.id]?.focus());
      } else if (focusIndex !== undefined) {
        requestAnimationFrame(() => composerRef.current?.focus());
      }
      return { ...prev, items: filtered };
    });
  };

  const handleInsertAfter = (itemId: string) => {
    const newId = uid();
    onUpdateBlock(block.id, (prev) => {
      const idx = prev.items.findIndex((it) => it.id === itemId);
      const copy = [...prev.items];
      copy.splice(idx + 1, 0, { id: newId, text: '', status: 'default' });
      return { ...prev, items: copy };
    });
    requestAnimationFrame(() => itemRefs.current[newId]?.focus());
  };

  const handleInsertSamples = (e: React.MouseEvent) => {
    e.stopPropagation();
    const samples = block.sampleBullets;
    if (!samples || samples.length === 0) return;
    onUpdateBlock(block.id, (prev) => {
      if (settings.editorMode === 'freetext') {
        return {
          ...prev,
          freeText: prev.freeText.trim()
            ? `${prev.freeText.trim()}\n${samples.join('\n')}`
            : samples.join('\n'),
        };
      }
      return {
        ...prev,
        items: [
          ...prev.items,
          ...samples.map((text) => ({
            id: uid(),
            text,
            status: 'default' as ItemStatus,
          })),
        ],
      };
    });
  };

  const handleClearBlock = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateBlock(block.id, (prev) => ({
      ...prev,
      items: [],
      freeText: '',
    }));
    setDraftText('');
  };

  const handleSurfaceClick = () => {
    if (settings.editorMode === 'freetext') {
      freeTextRef.current?.focus();
    } else {
      composerRef.current?.focus();
    }
  };

  const colSpanClasses: Record<number, string> = {
    2: 'lg:col-span-2',
    3: 'lg:col-span-3',
    4: 'lg:col-span-4',
    5: 'lg:col-span-5',
    10: 'lg:col-span-10',
  };

  const colStartClasses: Record<number, string> = {
    1: 'lg:col-start-1',
    2: 'lg:col-start-2',
    3: 'lg:col-start-3',
    4: 'lg:col-start-4',
    5: 'lg:col-start-5',
    6: 'lg:col-start-6',
    7: 'lg:col-start-7',
    8: 'lg:col-start-8',
    9: 'lg:col-start-9',
    10: 'lg:col-start-10',
  };

  const rowStartClasses: Record<number, string> = {
    1: 'lg:row-start-1',
    2: 'lg:row-start-2',
    3: 'lg:row-start-3',
    4: 'lg:row-start-4',
    5: 'lg:row-start-5',
  };

  const gridStyleClasses = [
    'col-span-1',
    colSpanClasses[block.colSpan] || 'lg:col-span-5',
    block.rowSpan === 2 ? 'lg:row-span-2' : 'lg:row-span-1',
    isArchitectural && block.colStart ? colStartClasses[block.colStart] || '' : '',
    isArchitectural && block.rowStart ? rowStartClasses[block.rowStart] || '' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const isEmpty =
    settings.editorMode === 'freetext'
      ? block.freeText.trim().length === 0
      : block.items.length === 0 && draftText.trim().length === 0;

  return (
    <section
      onClick={handleSurfaceClick}
      className={`${gridStyleClasses} group relative flex flex-col bg-white dark:bg-slate-900 transition-colors cursor-text ${
        isCellFocused
          ? 'ring-2 ring-inset ring-blue-600/80 dark:ring-blue-500/80 bg-blue-50/15 dark:bg-blue-950/10'
          : 'hover:bg-slate-50/60 dark:hover:bg-slate-900/80'
      } ${block.rowSpan === 2 ? 'min-h-[260px] lg:min-h-[420px]' : 'min-h-[190px] lg:min-h-[210px]'}`}
    >
      {/* Cell Header */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/90 bg-slate-50/80 dark:bg-slate-950/40 cursor-default ${
          isCompact ? 'px-3 py-2' : 'px-3.5 py-2.5'
        }`}
      >
        <div className="min-w-0 flex items-baseline gap-1.5">
          {settings.showFillOrder && block.fillOrder !== undefined && (
            <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
              {block.fillOrder}.
            </span>
          )}
          <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate">
            {block.title}
          </h3>
          {settings.showEnglishLabels && block.englishTitle && (
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate hidden xl:inline">
              {block.englishTitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity no-print shrink-0">
          {block.sampleBullets && block.sampleBullets.length > 0 && (
            <button
              type="button"
              onClick={handleInsertSamples}
              title="درج نمونه آماده"
              className="p-1 rounded text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditBlockMeta(block);
            }}
            title="ویرایش عنوان و تنظیمات بخش"
            className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          {!isEmpty && (
            <button
              type="button"
              onClick={handleClearBlock}
              title="پاک کردن محتوای بخش"
              className="p-1 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Cell Body */}
      <div
        className={`flex-1 flex flex-col ${
          isCompact ? 'p-3 gap-1.5' : 'p-3.5 gap-2'
        }`}
      >
        {settings.showPrompts && block.prompt && (
          <p className="text-[11.5px] leading-relaxed text-slate-400 dark:text-slate-500 select-none">
            {block.prompt}
          </p>
        )}

        {settings.editorMode === 'freetext' ? (
          <AutoTextarea
            inputRef={freeTextRef}
            value={block.freeText}
            onChange={(val) =>
              onUpdateBlock(block.id, (prev) => ({ ...prev, freeText: val }))
            }
            onBlur={() => setIsCellFocused(false)}
            placeholder="کلیک کنید و بنویسید..."
            className="w-full flex-1 min-h-[96px] bg-transparent text-[13.5px] leading-relaxed text-slate-800 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none resize-none"
          />
        ) : (
          <div
            className="flex-1 flex flex-col gap-1.5"
            onFocus={() => setIsCellFocused(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setIsCellFocused(false);
                commitDraft(false);
              }
            }}
          >
            {block.items.map((item, idx) => {
              const statusMeta = STATUS_META[item.status] ?? STATUS_META.default;
              return (
                <div
                  key={item.id}
                  onClick={(e) => e.stopPropagation()}
                  className="group/item flex items-start gap-1.5 rounded-md px-1.5 py-1 -mx-1.5 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 focus-within:bg-slate-100/80 dark:focus-within:bg-slate-800/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => handleCycleItemStatus(item.id)}
                    title={`وضعیت: ${statusMeta.label} (برای تغییر کلیک کنید)`}
                    className={`mt-1 shrink-0 w-4 h-4 flex items-center justify-center rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors ${statusMeta.colorClass}`}
                  >
                    {item.status === 'validated' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : item.status === 'hypothesis' ? (
                      <HelpCircle className="w-3.5 h-3.5" />
                    ) : item.status === 'priority' ? (
                      <AlertCircle className="w-3.5 h-3.5" />
                    ) : (
                      <span className="text-xs leading-none">•</span>
                    )}
                  </button>

                  <AutoTextarea
                    inputRef={(el) => {
                      itemRefs.current[item.id] = el;
                    }}
                    value={item.text}
                    onChange={(val) => handleUpdateItem(item.id, val)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (idx === block.items.length - 1) {
                          composerRef.current?.focus();
                        } else {
                          handleInsertAfter(item.id);
                        }
                      } else if (e.key === 'Backspace' && item.text === '') {
                        e.preventDefault();
                        handleDeleteItem(item.id, idx - 1);
                      }
                    }}
                    placeholder="نکته را بنویسید..."
                    className="flex-1 bg-transparent text-[13px] leading-snug text-slate-800 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none resize-none overflow-hidden"
                  />

                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    title="حذف مورد"
                    className="mt-0.5 opacity-0 group-hover/item:opacity-100 focus:opacity-100 p-0.5 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-opacity shrink-0 no-print"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {/* Inline Quick-Add Composer */}
            <div className="flex items-start gap-1.5 pt-0.5 mt-auto">
              <Plus className="w-3.5 h-3.5 mt-1 text-slate-300 dark:text-slate-600 shrink-0 no-print" />
              <AutoTextarea
                inputRef={composerRef}
                value={draftText}
                onChange={setDraftText}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    commitDraft(true);
                  }
                }}
                placeholder={
                  block.items.length === 0
                    ? 'کلیک کنید و شروع به نوشتن کنید (Enter برای ثبت)...'
                    : 'افزودن مورد جدید...'
                }
                className="flex-1 bg-transparent text-[13px] leading-snug text-slate-800 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none resize-none overflow-hidden"
              />
            </div>

            {isEmpty && block.sampleBullets && block.sampleBullets.length > 0 && (
              <div className="pt-1 no-print">
                <button
                  type="button"
                  onClick={handleInsertSamples}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-400 hover:text-blue-600 dark:text-slate-500 dark:hover:text-blue-400 transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>درج مثال آماده</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
