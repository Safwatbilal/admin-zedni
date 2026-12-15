import type { SVGProps } from 'react';

// مستقيم أعداد عليه علامات وقوس وجهة حلول: لـ «مثّل على مستقيم الأعداد»
export const NumberLineOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M4 28h40m-4-4 4 4-4 4" />
    <path d="M10 25v6M18 25v6M34 25v6" />
    <path d="M29 18h-3v20h3" />
    <path d="M26 28h14" strokeWidth={5} />
  </svg>
);

export default NumberLineOutlined;
