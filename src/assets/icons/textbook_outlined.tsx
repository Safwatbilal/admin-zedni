import type { SVGProps } from 'react';

// كتاب واحد مسكّر (مو الكتاب المفتوح بصفحتين): للإشارة لكتاب المدرسة وصفحته
export const TextbookOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M10 39V10a5 5 0 0 1 5-5h23v30H14a4 4 0 0 0-4 4Zm0 0a4 4 0 0 0 4 4h24v-8" />
    <path d="M18 13h12" />
  </svg>
);

export default TextbookOutlined;
