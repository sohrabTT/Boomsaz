import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { uid } from '../data/presets';
import { CanvasBlock, CanvasFramework } from '../types/canvas';

interface CustomizeModalProps {
  open: boolean;
  onClose: () => void;
  blocks: CanvasBlock[];
  framework: CanvasFramework;
  initialFocusBlockId?: string | null;
  onUpdateBlocks: (blocks: CanvasBlock[]) => void;
  onResetLayout: () => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  open,
  onClose,
  blocks,
  framework,
  initialFocusBlockId,
  onUpdateBlocks,
  onResetLayout,
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [newColSpan, setNewColSpan] = useState<number>(5);

  if (!open) return null;

  const updateBlock = (id: string, patch: Partial<CanvasBlock>) => {
    onUpdateBlocks(
      blocks.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    // Clear architectural fixed coordinates when manually reordered so flow works cleanly
    onUpdateBlocks(
      copy.map((b, i) => ({
        ...b,
        colStart: undefined,
        rowStart: undefined,
        fillOrder: i + 1,
      }))
    );
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const added: CanvasBlock = {
      id: uid(),
      key: `custom_${uid()}`,
      title,
      englishTitle: '',
      prompt: newPrompt.trim(),
      fillOrder: blocks.length + 1,
      colSpan: newColSpan,
      rowSpan: 1,
      visible: true,
      items: [],
      freeText: '',
    };
    onUpdateBlocks([
      ...blocks.map((b) => ({ ...b, colStart: undefined, rowStart: undefined })),
      added,
    ]);
    setNewTitle('');
    setNewPrompt('');
  };

  const handleDeleteBlock = (id: string) => {
    // Keep the remaining fill-order numbers as they are; renumbering them by
    // array position would scramble the recommended order of framework blocks.
    onUpdateBlocks(blocks.filter((b) => b.id !== id));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[1px] p-4 no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="سفارشی‌سازی فیلدها و ساختار جدول"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              سفارشی‌سازی فیلدها و ساختار جدول
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              عنوان‌ها، سوالات راهنما، عرض ستون‌ها و ترتیب بخش‌ها را مطابق نیاز خود تغییر دهید.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Existing Blocks List */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
            {blocks.map((block, index) => {
              const isHighlighted = initialFocusBlockId === block.id;
              return (
                <div
                  key={block.id}
                  className={`p-3.5 space-y-2.5 transition-colors ${
                    isHighlighted
                      ? 'bg-blue-50/60 dark:bg-blue-950/20'
                      : 'bg-white dark:bg-slate-900'
                  } ${!block.visible ? 'opacity-60' : ''}`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-slate-400 w-5 text-center tabular-nums">
                      {index + 1}
                    </span>
                    <input
                      type="text"
                      value={block.title}
                      onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                      placeholder="عنوان فارسی بخش"
                      className="flex-1 min-w-[160px] px-2.5 py-1.5 text-sm font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      value={block.englishTitle ?? ''}
                      onChange={(e) =>
                        updateBlock(block.id, { englishTitle: e.target.value })
                      }
                      placeholder="عنوان انگلیسی (اختیاری)"
                      dir="ltr"
                      className="w-40 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:border-blue-500"
                    />
                    <select
                      value={block.colSpan}
                      onChange={(e) =>
                        updateBlock(block.id, {
                          colSpan: Number(e.target.value),
                          colStart: undefined,
                          rowStart: undefined,
                        })
                      }
                      title="عرض ستون در جدول"
                      className="px-2 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md focus:outline-none focus:border-blue-500"
                    >
                      <option value={2}>عرض ۲۰٪ (۱/۵)</option>
                      <option value={3}>عرض ۳۰٪</option>
                      <option value={5}>عرض ۵۰٪ (۱/۲)</option>
                      <option value={10}>عرض ۱۰۰٪ (تمام عرض)</option>
                    </select>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        title="انتقال به بالا"
                        className="p-1.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === blocks.length - 1}
                        title="انتقال به پایین"
                        className="p-1.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(block.id, { visible: !block.visible })
                        }
                        title={block.visible ? 'مخفی کردن بخش' : 'نمایش بخش'}
                        className="p-1.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        {block.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBlock(block.id)}
                        disabled={blocks.length <= 1}
                        title="حذف بخش"
                        className="p-1.5 rounded text-slate-400 hover:text-red-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="pr-7">
                    <input
                      type="text"
                      value={block.prompt}
                      onChange={(e) => updateBlock(block.id, { prompt: e.target.value })}
                      placeholder="سوال راهنما یا توضیح کوتاه زیر عنوان..."
                      className="w-full px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-md focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add New Custom Block */}
          <form
            onSubmit={handleAddBlock}
            className="p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40 space-y-3"
          >
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              افزودن بخش جدید به جدول
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="مثلاً: تحلیل رقبا، ریسک‌های قانونی، نقشه راه ۳ ماهه..."
                className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
              <select
                value={newColSpan}
                onChange={(e) => setNewColSpan(Number(e.target.value))}
                className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500"
              >
                <option value={2}>عرض ۲۰٪</option>
                <option value={5}>عرض ۵۰٪</option>
                <option value={10}>تمام عرض (۱۰۰٪)</option>
              </select>
              <button
                type="submit"
                disabled={!newTitle.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>افزودن بخش</span>
              </button>
            </div>
            <input
              type="text"
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="سوال راهنما برای این بخش (اختیاری)"
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </form>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
          {framework !== 'custom' ? (
            <button
              type="button"
              onClick={onResetLayout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>بازگردانی چیدمان استاندارد (با حفظ نوشته‌ها)</span>
            </button>
          ) : (
            <div />
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white rounded-lg transition-colors"
          >
            تایید و بستن
          </button>
        </div>
      </div>
    </div>
  );
};
