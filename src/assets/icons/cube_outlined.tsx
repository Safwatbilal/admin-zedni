import type { SVGProps } from 'react';

// مكعب بخطوط مخفية متقطعة: قوانين المجسّمات
export const CubeOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M8 16h24v24H8zM8 16l8-8h24v24l-8 8M32 16l8-8" />
    <path d="M16 8v24h24M16 32l-8 8" strokeDasharray="3 4" strokeWidth={2} />
  </svg>
);

export default CubeOutlined;
