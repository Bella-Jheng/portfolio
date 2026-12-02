'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useDemoUrl, withDemo } from '../../../lib/demo/demo-url';

/** 站內連結：訪客 Demo 時自動帶著 ?demo=1（拿掉會結束體驗），給伺服器元件用 */
export function DemoLink({ href, ...props }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const demo = useDemoUrl();
  return <Link href={withDemo(href, demo)} {...props} />;
}
