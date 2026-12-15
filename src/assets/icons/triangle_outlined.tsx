import type { SVGProps } from 'react';

// مثلث قائم مع زاوية: النسب المثلثية
export const TriangleOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M8 40h32L8 10z" />
    <path d="M30 40a10 10 0 0 0-2.6-6.7" strokeWidth={2.5} />
  </svg>
);

export default TriangleOutlined;
