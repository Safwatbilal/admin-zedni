import type { SVGProps } from 'react';

// ميكروفون معبّى (وقت التسجيل)
export const MicFilled = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect x="17" y="5" width="14" height="25" rx="7" fill="currentColor" />
    <path d="M10.5 22.5C10.5 30 16.5 36 24 36C31.5 36 37.5 30 37.5 22.5" />
    <path d="M24 36V43" />
    <path d="M17 43H31" />
  </svg>
);

export default MicFilled;
