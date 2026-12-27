import { Lang } from './portfolioData';

export interface BookChapterMeta {
  spreadIndex: number;
  code: string;
  pages: string;
  shortTitle: Record<Lang, string>;
  fullTitle: Record<Lang, string>;
  ribbonColor: string;
}

export const BOOK_CHAPTERS: BookChapterMeta[] = [
  {
    spreadIndex: 0,
    code: '01',
    pages: '01–02',
    shortTitle: { vi: 'Bìa sách', en: 'Cover' },
    fullTitle: { vi: 'Bìa & Mục Lục', en: 'Cover & Contents' },
    ribbonColor: '#0284C7',
  },
  {
    spreadIndex: 1,
    code: '02',
    pages: '03–04',
    shortTitle: { vi: 'Cứng × Mềm', en: 'HW × SW' },
    fullTitle: { vi: 'Kiến trúc Phần cứng & Phần mềm', en: 'Hardware × Software Fusion' },
    ribbonColor: '#059669',
  },
  {
    spreadIndex: 2,
    code: '03',
    pages: '05–06',
    shortTitle: { vi: 'MebiHR AI', en: 'MebiHR AI' },
    fullTitle: { vi: 'Dự án 01: MebiHR & Azure OpenAI', en: 'Case 01: MebiHR & Azure OpenAI' },
    ribbonColor: '#10B981',
  },
  {
    spreadIndex: 3,
    code: '04',
    pages: '07–08',
    shortTitle: { vi: 'BOD & CRM', en: 'BOD & CRM' },
    fullTitle: { vi: 'Dự án 02: Cổng BOD & AI Sales CRM', en: 'Case 02: BOD Portal & AI CRM' },
    ribbonColor: '#0EA5E9',
  },
  {
    spreadIndex: 4,
    code: '05',
    pages: '09–10',
    shortTitle: { vi: 'Retail & VPS', en: 'Retail & VPS' },
    fullTitle: { vi: 'Dự án 03–04: Retail & Home Server', en: 'Cases 03–04: Retail & Home Lab' },
    ribbonColor: '#7C3AED',
  },
  {
    spreadIndex: 5,
    code: '06',
    pages: '11–12',
    shortTitle: { vi: 'Kỹ năng', en: 'Journey' },
    fullTitle: { vi: 'Hành trình & Ma trận Kỹ năng', en: 'Career Journey & Skills' },
    ribbonColor: '#D97706',
  },
  {
    spreadIndex: 6,
    code: '07',
    pages: '13–14',
    shortTitle: { vi: 'Liên hệ', en: 'Contact' },
    fullTitle: { vi: 'Liên hệ & Tải CV (PDF)', en: 'Contact & Resume Edition' },
    ribbonColor: '#0284C7',
  },
];

export const TOTAL_SPREADS = BOOK_CHAPTERS.length; // 7 spreads -> 14 pages -> 6 turning leaves
export const TOTAL_LEAVES = TOTAL_SPREADS - 1;
