export type CanvasFramework = 'lean' | 'bmc' | 'business_plan' | 'custom';

export type ViewMode = 'canvas' | 'table';

export type EditorMode = 'bullets' | 'freetext';

export type DensityMode = 'compact' | 'comfortable';

export type ItemStatus = 'default' | 'validated' | 'hypothesis' | 'priority';

export interface CanvasItem {
  id: string;
  text: string;
  status: ItemStatus;
}

export interface CanvasBlock {
  id: string;
  key: string;
  title: string;
  englishTitle?: string;
  prompt: string;
  fillOrder?: number;
  // Grid placement on a 10-column desktop architectural grid
  colStart?: number;
  colSpan: number; // 2, 3, 4, 5, 10
  rowStart?: number;
  rowSpan: number; // 1 or 2
  visible: boolean;
  items: CanvasItem[];
  freeText: string;
  sampleBullets?: string[];
}

export interface CanvasSettings {
  showPrompts: boolean;
  showFillOrder: boolean;
  showEnglishLabels: boolean;
  editorMode: EditorMode;
  density: DensityMode;
  accentColor: 'blue' | 'emerald' | 'slate' | 'amber';
}

export interface CanvasDocument {
  id: string;
  title: string;
  subtitle: string;
  framework: CanvasFramework;
  blocks: CanvasBlock[];
  settings: CanvasSettings;
  createdAt: string;
  updatedAt: string;
}

export interface CanvasTemplate {
  id: string;
  name: string;
  description: string;
  framework: CanvasFramework;
  prefilled: boolean;
  createBlocks: () => CanvasBlock[];
  defaultTitle: string;
  defaultSubtitle: string;
}
