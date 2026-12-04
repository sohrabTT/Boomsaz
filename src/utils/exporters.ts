import { DEFAULT_SETTINGS, FRAMEWORK_LABELS, uid } from '../data/presets';
import {
  CanvasBlock,
  CanvasDocument,
  CanvasFramework,
  CanvasItem,
  CanvasSettings,
  EditorMode,
  ItemStatus,
} from '../types/canvas';

const STATUS_PREFIX: Record<ItemStatus, string> = {
  default: '-',
  validated: '- [تاییدشده]',
  hypothesis: '- [فرضیه]',
  priority: '- [اولویت]',
};

const FRAMEWORKS: CanvasFramework[] = ['lean', 'bmc', 'business_plan', 'custom'];
const STATUSES: ItemStatus[] = ['default', 'validated', 'hypothesis', 'priority'];
const COL_SPANS = [2, 3, 4, 5, 10];

function getBlockLines(block: CanvasBlock, mode: 'bullets' | 'freetext'): string[] {
  if (mode === 'freetext') {
    return block.freeText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  }
  return block.items.map((item) => item.text.trim()).filter(Boolean);
}

export function exportToMarkdown(doc: CanvasDocument): string {
  const lines: string[] = [];
  lines.push(`# ${doc.title}`);
  if (doc.subtitle.trim()) {
    lines.push(`> ${doc.subtitle}`);
  }
  lines.push(`- چارچوب: ${FRAMEWORK_LABELS[doc.framework]}`);
  lines.push(`- آخرین بروزرسانی: ${new Date(doc.updatedAt).toLocaleDateString('fa-IR')}`);
  lines.push('');

  const visibleBlocks = doc.blocks.filter((b) => b.visible);
  for (const block of visibleBlocks) {
    const orderPrefix = block.fillOrder ? `${block.fillOrder}. ` : '';
    const enSuffix =
      doc.settings.showEnglishLabels && block.englishTitle ? ` (${block.englishTitle})` : '';
    lines.push(`## ${orderPrefix}${block.title}${enSuffix}`);

    if (doc.settings.editorMode === 'freetext') {
      const text = block.freeText.trim();
      lines.push(text ? text : '_هنوز تکمیل نشده_');
    } else if (block.items.length === 0) {
      lines.push('_هنوز تکمیل نشده_');
    } else {
      for (const item of block.items) {
        if (!item.text.trim()) continue;
        lines.push(`${STATUS_PREFIX[item.status]} ${item.text.trim()}`);
      }
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function exportToCSV(doc: CanvasDocument): string {
  const escapeCsv = (val: string) => {
    const clean = val.replace(/"/g, '""');
    return `"${clean}"`;
  };

  const rows: string[] = [
    ['شماره', 'بخش', 'عنوان انگلیسی', 'سوال راهنما', 'محتوا'].map(escapeCsv).join(','),
  ];

  doc.blocks
    .filter((b) => b.visible)
    .forEach((block, idx) => {
      const content = getBlockLines(block, doc.settings.editorMode).join(' | ');
      rows.push(
        [
          String(block.fillOrder ?? idx + 1),
          block.title,
          block.englishTitle ?? '',
          block.prompt,
          content,
        ]
          .map(escapeCsv)
          .join(',')
      );
    });

  // UTF-8 BOM for clean Persian rendering in Microsoft Excel
  return '\uFEFF' + rows.join('\r\n');
}

export function downloadFile(content: string | Blob, filename: string, mimeType?: string): void {
  const blob =
    content instanceof Blob
      ? content
      : new Blob([content], { type: mimeType ?? 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeFilename(name: string): string {
  const cleaned = (name || '')
    .trim()
    .replace(/[/\\?%*:|"<>]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return cleaned || 'canvas';
}

function toSafeString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function toSafeNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function toSafeStatus(value: unknown): ItemStatus {
  return STATUSES.includes(value as ItemStatus) ? (value as ItemStatus) : 'default';
}

function toSafeFramework(value: unknown): CanvasFramework {
  return FRAMEWORKS.includes(value as CanvasFramework)
    ? (value as CanvasFramework)
    : 'custom';
}

function toSafeEditorMode(value: unknown): EditorMode {
  return value === 'freetext' ? 'freetext' : 'bullets';
}

function toSafeIsoDate(value: unknown, fallback: string): string {
  if (typeof value === 'string') {
    const time = Date.parse(value);
    if (!Number.isNaN(time)) return new Date(time).toISOString();
  }
  return fallback;
}

function coerceItem(raw: unknown, freshIds: boolean): CanvasItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const id = !freshIds && typeof item.id === 'string' && item.id ? item.id : uid();
  return {
    id,
    text: toSafeString(item.text),
    status: toSafeStatus(item.status),
  };
}

function coerceBlock(raw: unknown, index: number, freshIds: boolean): CanvasBlock | null {
  if (!raw || typeof raw !== 'object') return null;
  const block = raw as Record<string, unknown>;

  const items = Array.isArray(block.items)
    ? block.items
        .map((item) => coerceItem(item, freshIds))
        .filter((item): item is CanvasItem => item !== null)
    : [];

  const sampleBullets = Array.isArray(block.sampleBullets)
    ? block.sampleBullets.filter((s): s is string => typeof s === 'string')
    : undefined;

  return {
    id: !freshIds && typeof block.id === 'string' && block.id ? block.id : uid(),
    key: toSafeString(block.key) || `custom_${index}`,
    title: toSafeString(block.title) || `بخش ${index + 1}`,
    englishTitle: toSafeString(block.englishTitle) || '',
    prompt: toSafeString(block.prompt),
    fillOrder:
      typeof block.fillOrder === 'number' && Number.isFinite(block.fillOrder)
        ? Math.max(1, Math.round(block.fillOrder))
        : index + 1,
    colStart:
      typeof block.colStart === 'number' && Number.isFinite(block.colStart)
        ? toSafeNumber(block.colStart, 1, 1, 10)
        : undefined,
    colSpan: COL_SPANS.includes(toSafeNumber(block.colSpan, 5, 2, 10))
      ? toSafeNumber(block.colSpan, 5, 2, 10)
      : 5,
    rowStart:
      typeof block.rowStart === 'number' && Number.isFinite(block.rowStart)
        ? toSafeNumber(block.rowStart, 1, 1, 10)
        : undefined,
    rowSpan: toSafeNumber(block.rowSpan, 1, 1, 3),
    visible: block.visible !== false,
    items,
    freeText: toSafeString(block.freeText),
    sampleBullets: sampleBullets && sampleBullets.length > 0 ? sampleBullets : undefined,
  };
}

function coerceSettings(raw: unknown): CanvasSettings {
  const settings =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const accent = settings.accentColor;
  return {
    ...DEFAULT_SETTINGS,
    showPrompts:
      typeof settings.showPrompts === 'boolean'
        ? settings.showPrompts
        : DEFAULT_SETTINGS.showPrompts,
    showFillOrder:
      typeof settings.showFillOrder === 'boolean'
        ? settings.showFillOrder
        : DEFAULT_SETTINGS.showFillOrder,
    showEnglishLabels:
      typeof settings.showEnglishLabels === 'boolean'
        ? settings.showEnglishLabels
        : DEFAULT_SETTINGS.showEnglishLabels,
    editorMode: toSafeEditorMode(settings.editorMode),
    density: settings.density === 'compact' ? 'compact' : 'comfortable',
    accentColor:
      accent === 'emerald' || accent === 'slate' || accent === 'amber'
        ? accent
        : 'blue',
  };
}

/**
 * Turns loosely-shaped data (imported files or stale localStorage) into a
 * valid document. Returns null when the payload cannot be a canvas at all.
 */
export function coerceDocument(raw: unknown, freshIds = false): CanvasDocument | null {
  if (!raw || typeof raw !== 'object') return null;
  const doc = raw as Record<string, unknown>;
  if (!Array.isArray(doc.blocks)) return null;

  const blocks = doc.blocks
    .map((block, index) => coerceBlock(block, index, freshIds))
    .filter((block): block is CanvasBlock => block !== null);

  if (blocks.length === 0) return null;

  const now = new Date().toISOString();
  return {
    id: !freshIds && typeof doc.id === 'string' && doc.id ? doc.id : uid(),
    title: toSafeString(doc.title).trim() || 'بوم بدون عنوان',
    subtitle: toSafeString(doc.subtitle),
    framework: toSafeFramework(doc.framework),
    blocks,
    settings: coerceSettings(doc.settings),
    createdAt: toSafeIsoDate(doc.createdAt, now),
    updatedAt: toSafeIsoDate(doc.updatedAt, now),
  };
}

export function parseImportedDocument(raw: string): CanvasDocument | null {
  try {
    const parsed = JSON.parse(raw);
    // Accept both a single exported document and a one-item array.
    const candidate = Array.isArray(parsed) ? parsed[0] : parsed;
    return coerceDocument(candidate, true);
  } catch {
    return null;
  }
}

function wrapRtlText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

export async function exportToPng(doc: CanvasDocument, isDark: boolean): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 2400;
  const padding = 72;
  const headerHeight = 136;
  const visibleBlocks = doc.blocks.filter((b) => b.visible);

  const isArchitectural =
    (doc.framework === 'lean' || doc.framework === 'bmc') &&
    visibleBlocks.every((b) => b.colStart && b.rowStart);

  let totalRows: number;
  if (isArchitectural) {
    totalRows = Math.max(
      1,
      ...visibleBlocks.map((b) => (b.rowStart ?? 1) + Math.max(1, b.rowSpan) - 1)
    );
  } else {
    // Mirror the CSS auto-flow so the canvas is never shorter than the content.
    let rows = 1;
    let cursorCol = 0;
    for (const block of visibleBlocks) {
      const span = Math.min(10, Math.max(2, block.colSpan));
      if (cursorCol + span > 10) {
        rows += 1;
        cursorCol = 0;
      }
      cursorCol += span;
    }
    totalRows = rows;
  }

  const rowHeight = isArchitectural ? 420 : 340;
  const height = padding * 2 + headerHeight + totalRows * rowHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available');
  }

  const palette = isDark
    ? {
        bg: '#0B0F19',
        cellBg: '#111827',
        cellHeader: '#172033',
        border: '#273449',
        title: '#F8FAFC',
        muted: '#94A3B8',
        text: '#E2E8F0',
        accent: '#60A5FA',
      }
    : {
        bg: '#F8FAFC',
        cellBg: '#FFFFFF',
        cellHeader: '#F8FAFC',
        border: '#CBD5E1',
        title: '#0F172A',
        muted: '#64748B',
        text: '#1E293B',
        accent: '#2563EB',
      };

  // Background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  // Header
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.title;
  ctx.font = '700 44px Vazirmatn, Plus Jakarta Sans, sans-serif';
  ctx.fillText(doc.title, width - padding, padding + 48);

  ctx.fillStyle = palette.muted;
  ctx.font = '400 24px Vazirmatn, Plus Jakarta Sans, sans-serif';
  const metaParts = [
    FRAMEWORK_LABELS[doc.framework],
    doc.subtitle.trim(),
    new Date(doc.updatedAt).toLocaleDateString('fa-IR'),
  ].filter(Boolean);
  ctx.fillText(metaParts.join('  ·  '), width - padding, padding + 92);

  // Grid Container
  const gridX = padding;
  const gridY = padding + headerHeight;
  const gridW = width - padding * 2;
  const colW = gridW / 10;

  interface RectBlock {
    block: CanvasBlock;
    x: number;
    y: number;
    w: number;
    h: number;
  }

  const rects: RectBlock[] = [];
  if (isArchitectural) {
    for (const block of visibleBlocks) {
      const cs = block.colStart ?? 1;
      const rs = block.rowStart ?? 1;
      const w = block.colSpan * colW;
      const h = block.rowSpan * rowHeight;
      const x = gridX + gridW - (cs - 1 + block.colSpan) * colW;
      const y = gridY + (rs - 1) * rowHeight;
      rects.push({ block, x, y, w, h });
    }
  } else {
    let cursorCol = 0;
    let cursorRow = 0;
    for (const block of visibleBlocks) {
      const span = Math.min(10, Math.max(2, block.colSpan));
      if (cursorCol + span > 10) {
        cursorCol = 0;
        cursorRow += 1;
      }
      const w = span * colW;
      const h = rowHeight;
      const x = gridX + gridW - (cursorCol + span) * colW;
      const y = gridY + cursorRow * rowHeight;
      rects.push({ block, x, y, w, h });
      cursorCol += span;
    }
  }

  // Draw Cells
  for (const { block, x, y, w, h } of rects) {
    ctx.fillStyle = palette.cellBg;
    ctx.fillRect(x, y, w, h);

    // Cell header strip
    const cellHeaderH = 68;
    ctx.fillStyle = palette.cellHeader;
    ctx.fillRect(x, y, w, cellHeaderH);

    // Borders
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    ctx.beginPath();
    ctx.moveTo(x, y + cellHeaderH);
    ctx.lineTo(x + w, y + cellHeaderH);
    ctx.stroke();

    // Cell Title
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.title;
    ctx.font = '700 25px Vazirmatn, Plus Jakarta Sans, sans-serif';
    const orderPrefix =
      doc.settings.showFillOrder && block.fillOrder ? `${block.fillOrder}. ` : '';
    ctx.fillText(`${orderPrefix}${block.title}`, x + w - 24, y + 43);

    if (doc.settings.showEnglishLabels && block.englishTitle) {
      ctx.textAlign = 'left';
      ctx.fillStyle = palette.muted;
      ctx.font = '500 18px Plus Jakarta Sans, sans-serif';
      ctx.fillText(block.englishTitle, x + 24, y + 41);
    }

    // Content
    ctx.textAlign = 'right';
    const contentLines = getBlockLines(block, doc.settings.editorMode);
    let cursorY = y + cellHeaderH + 40;
    const maxTextW = w - 48;
    const maxY = y + h - 24;

    if (contentLines.length === 0) {
      if (doc.settings.showPrompts && block.prompt) {
        ctx.fillStyle = palette.muted;
        ctx.font = '400 20px Vazirmatn, sans-serif';
        const wrapped = wrapRtlText(ctx, block.prompt, maxTextW);
        for (const wl of wrapped) {
          if (cursorY > maxY) break;
          ctx.fillText(wl, x + w - 24, cursorY);
          cursorY += 32;
        }
      }
    } else {
      ctx.fillStyle = palette.text;
      ctx.font = '400 22px Vazirmatn, Plus Jakarta Sans, sans-serif';
      for (const line of contentLines) {
        const prefix = doc.settings.editorMode === 'bullets' ? '• ' : '';
        const wrapped = wrapRtlText(ctx, `${prefix}${line}`, maxTextW);
        for (const wl of wrapped) {
          if (cursorY > maxY) break;
          ctx.fillText(wl, x + w - 24, cursorY);
          cursorY += 34;
        }
        cursorY += 8;
        if (cursorY > maxY) break;
      }
    }
  }

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        downloadFile(blob, `${sanitizeFilename(doc.title)}.png`);
      }
      resolve();
    }, 'image/png');
  });
}
