'use client';

import { useState } from 'react';

export function CopyUrlButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
        } catch {
          window.prompt('複製新網址', url);
        }
      }}
      className="min-h-11 rounded-full border border-[#D8CFC8] bg-white px-4 text-[13px] font-medium"
    >
      {copied ? '已複製新網址' : '複製新網址'}
    </button>
  );
}
