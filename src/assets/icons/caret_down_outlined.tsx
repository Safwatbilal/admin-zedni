import type { SVGProps } from 'react';

/** A thin chevron for dropdowns (chevron_down is the heavy one). */
export const CaretDownOutlined = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M10.94 19.06L24 32.12L37.06 19.06A1.5 1.5 0 0 0 34.94 16.94L24 27.88L13.06 16.94A1.5 1.5 0 0 0 10.94 19.06Z"/>
  </svg>
);

export default CaretDownOutlined;
