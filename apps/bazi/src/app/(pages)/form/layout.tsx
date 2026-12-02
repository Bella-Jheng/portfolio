import type { Metadata } from 'next';

// 個人資料或管理用的頁面：不給搜尋引擎收錄
export const metadata: Metadata = {
  title: '填寫生辰資料',
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
