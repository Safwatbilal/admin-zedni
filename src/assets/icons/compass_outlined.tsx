import type { SVGProps } from 'react';

// فرجار: دليل الهندسة (شو بستعمل لكل مطلوب)
export const CompassOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
    <circle cx="24" cy="10" r="4" />
    <path d="M24 4v2M21.5 13.5 11 42m15.5-28.5L37 42M14 34c6 3 14 3 20 0" />
  </svg>
);

export default CompassOutlined;
