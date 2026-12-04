import React, { useState } from 'react';
import { FilePlus2, Replace, X } from 'lucide-react';
import { CANVAS_TEMPLATES, FRAMEWORK_LABELS } from '../data/presets';
import { CanvasTemplate } from '../types/canvas';

interface TemplatesModalProps {
  open: boolean;
  onClose: () => void;
  onCreateFromTemplate: (template: CanvasTemplate) => void;
  onApplyToCurrent: (template: CanvasTemplate) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  open,
  onClose,
  onCreateFromTemplate,
  onApplyToCurrent,
}) => {
  const [filter, setFilter] = useState<'all' | 'blank' | 'prefilled'>('all');

  if (!open) return null;

  const filtered = CANVAS_TEMPLATES.filter((t) => {
    if (filter === 'blank') return !t.prefilled;
    if (filter === 'prefilled') return t.prefilled;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[1px] p-4 no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="الگوها و تمپلیت‌های آماده"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[86vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              الگوها و تمپلیت‌های آماده
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              به جای شروع از صفر، یک ساختار یا نمونه آماده انتخاب کنید و بخش‌ها را ویرایش کنید.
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

        <div className="px-5 pt-3.5 flex items-center gap-1">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {[
              { id: 'all', label: 'همه الگوها' },
              { id: 'prefilled', label: 'نمونه‌های پرشده' },
              { id: 'blank', label: 'ساختار خالی' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as 'all' | 'blank' | 'prefilled')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="text-[11.5px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <span>{FRAMEWORK_LABELS[tpl.framework]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{tpl.prefilled ? 'دارای متن نمونه' : 'جدول خام'}</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {tpl.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    onCreateFromTemplate(tpl);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>ساخت بوم جدید</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApplyToCurrent(tpl);
                    onClose();
                  }}
                  title="جایگزینی در بوم فعلی"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Replace className="w-3.5 h-3.5" />
                  <span>اعمال روی فعلی</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
