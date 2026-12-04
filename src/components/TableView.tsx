import React, { useRef, useState } from 'react';
import { Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { uid } from '../data/presets';
import { CanvasBlock, CanvasSettings } from '../types/canvas';

interface TableViewProps {
  blocks: CanvasBlock[];
  settings: CanvasSettings;
  onUpdateBlock: (blockId: string, updater: (prev: CanvasBlock) => CanvasBlock) => void;
  onEditBlockMeta: (block: CanvasBlock) => void;
}

export const TableView: React.FC<TableViewProps> = ({
  blocks,
  settings,
  onUpdateBlock,
  onEditBlockMeta,
}) => {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const visibleBlocks = blocks.filter((b) => b.visible);

  const commitDraft = (blockId: string) => {
    const val = (drafts[blockId] ?? '').trim();
    if (!val) return;
    onUpdateBlock(blockId, (prev) => ({
      ...prev,
      items: [...prev.items, { id: uid(), text: val, status: 'default' }],
    }));
    setDrafts((prev) => ({ ...prev, [blockId]: '' }));
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <th className="py-3 px-4 w-14 text-center">ترتیب</th>
              <th className="py-3 px-4 w-64">بخش</th>
              <th className="py-3 px-4">محتوا (کلیک کنید و بنویسید)</th>
              <th className="py-3 px-4 w-28 text-center no-print">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleBlocks.map((block, index) => {
              const draft = drafts[block.id] ?? '';
              const itemCount =
                settings.editorMode === 'freetext'
                  ? block.freeText.trim()
                    ? block.freeText.trim().split('\n').length
                    : 0
                  : block.items.length;

              return (
                <tr
                  key={block.id}
                  onClick={() => inputRefs.current[block.id]?.focus()}
                  className="group align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors cursor-text"
                >
                  <td className="py-3.5 px-4 text-center font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {block.fillOrder ?? index + 1}
                  </td>
                  <td
                    onClick={(e) => e.stopPropagation()}
                    className="py-3.5 px-4 cursor-default"
                  >
                    <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                      {block.title}
                    </div>
                    {settings.showEnglishLabels && block.englishTitle && (
                      <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        {block.englishTitle}
                      </div>
                    )}
                    {settings.showPrompts && block.prompt && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {block.prompt}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    {settings.editorMode === 'freetext' ? (
                      <textarea
                        rows={Math.max(2, block.freeText.split('\n').length)}
                        value={block.freeText}
                        onChange={(e) =>
                          onUpdateBlock(block.id, (prev) => ({
                            ...prev,
                            freeText: e.target.value,
                          }))
                        }
                        placeholder="کلیک کنید و بنویسید..."
                        className="w-full bg-transparent text-sm leading-relaxed text-slate-800 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none resize-y"
                      />
                    ) : (
                      <div className="space-y-1.5">
                        {block.items.map((item) => (
                          <div
                            key={item.id}
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-2 group/row"
                          >
                            <span className="text-slate-400 text-xs">•</span>
                            <input
                              type="text"
                              value={item.text}
                              onChange={(e) =>
                                onUpdateBlock(block.id, (prev) => ({
                                  ...prev,
                                  items: prev.items.map((it) =>
                                    it.id === item.id ? { ...it, text: e.target.value } : it
                                  ),
                                }))
                              }
                              className="flex-1 bg-transparent text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-slate-950 rounded px-1.5 py-0.5"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBlock(block.id, (prev) => ({
                                  ...prev,
                                  items: prev.items.filter((it) => it.id !== item.id),
                                }))
                              }
                              className="opacity-0 group-hover/row:opacity-100 text-slate-400 hover:text-red-500 p-0.5 no-print"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}

                        <div className="flex items-center gap-2 pt-0.5">
                          <Plus className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 no-print" />
                          <input
                            ref={(el) => {
                              inputRefs.current[block.id] = el;
                            }}
                            type="text"
                            value={draft}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [block.id]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                commitDraft(block.id);
                              }
                            }}
                            onBlur={() => commitDraft(block.id)}
                            placeholder="مورد جدید را بنویسید و Enter بزنید..."
                            className="flex-1 bg-transparent text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </td>
                  <td
                    onClick={(e) => e.stopPropagation()}
                    className="py-3.5 px-4 text-center no-print cursor-default"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span className="text-xs font-mono text-slate-400 tabular-nums ml-1">
                        {itemCount}
                      </span>
                      {block.sampleBullets && block.sampleBullets.length > 0 && itemCount === 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBlock(block.id, (prev) => ({
                              ...prev,
                              items: prev.sampleBullets!.map((t) => ({
                                id: uid(),
                                text: t,
                                status: 'default',
                              })),
                              freeText: prev.sampleBullets!.join('\n'),
                            }))
                          }
                          title="درج مثال آماده"
                          className="p-1.5 rounded text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onEditBlockMeta(block)}
                        title="ویرایش بخش"
                        className="p-1.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {itemCount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBlock(block.id, (prev) => ({
                              ...prev,
                              items: [],
                              freeText: '',
                            }))
                          }
                          title="پاک کردن محتوا"
                          className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
