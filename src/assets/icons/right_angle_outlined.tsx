import type { SVGProps } from 'react';

// زاوية قائمة بمربعها: التعامد
export const RightAngleOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M10 6v32h32" />
    <path d="M10 28h10v10" strokeWidth={2.5} />
  </svg>
);

export default RightAngleOutlined;
