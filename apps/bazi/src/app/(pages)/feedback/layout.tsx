import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '許願池・近期更新',
  description: '命格貓的許願池：想要的新功能、遇到的問題都可以留言，也能看到最近更新了哪些功能。',
  alternates: { canonical: '/feedback' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
