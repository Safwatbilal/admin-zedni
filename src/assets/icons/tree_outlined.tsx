import type { SVGProps } from 'react';

// شجرة إمكانات: جذر وفرعين، وكل فرع إله فرعين
export const TreeOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M24 8 14 22m10-14 10 14M14 26 8 38m6-12 6 12m14-12-6 12m6-12 6 12" />
    <circle cx="24" cy="6" r="2" />
    <circle cx="14" cy="24" r="2" />
    <circle cx="34" cy="24" r="2" />
  </svg>
);

export default TreeOutlined;
