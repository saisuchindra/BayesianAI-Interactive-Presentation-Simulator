export type SlideLayout = 'title' | 'bullets' | 'split' | 'stat' | 'chart' | 'table';

export interface ChartDataItem {
  name: string;
  value: number;
}

export interface StatItem {
  number: string;
  label: string;
}

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface SlideImage {
  url: string;
  alt: string;
  credit: string;
}

export interface Slide {
  id: string;
  title: string;
  layout: SlideLayout;
  content: string[]; // for bullets or paragraphs
  image?: SlideImage;
  chartType?: 'bar' | 'line' | 'pie';
  chartData?: ChartDataItem[];
  stats?: StatItem[];
  tableData?: TableData;
  imageQuery?: string; // search term for images
}

export interface ThemeConfig {
  name: string;
  bgClass: string;
  textClass: string;
  accentClass: string;
  accentColor: string; // hex
  bgColor: string; // hex
  textColor: string; // hex
  secondaryColor: string; // hex
  fontSans: string;
  fontHeading: string;
  cardBgClass: string;
}

export interface Presentation {
  id: string;
  title: string;
  subtitle?: string;
  themeName: string;
  slides: Slide[];
  createdAt: string;
  updatedAt: string;
}

export interface UserKeys {
  openRouterKey: string;
  openRouterModel: string;
  unsplashKey: string;
  pexelsKey: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  useSupabase: boolean;
}

export interface Paper {
  id: string;
  title: string;
  authors: string;
  year: number;
  abstract: string;
  keyTakeaways: string[];
  equation?: string;
  originalUrl?: string;
}

export interface BayesState {
  prior: number;       // P(Spam)
  sensitivity: number; // P(Free | Spam)
  specificity: number; // P(No Free | Ham)
  fpr: number;         // P(Free | Ham) = 1 - specificity
}

export interface EmailItem {
  id: number;
  isSpam: boolean;
  hasFreeWord: boolean;
  subject: string;
  body: string;
  score: number;
}

