import type { SVGProps } from 'react';

export const SectionFilled = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M39.5 11H8.5C5.468 11 3 13.467 3 16.5V31.5C3 34.533 5.468 37 8.5 37H39.5C42.532 37 45 34.533 45 31.5V16.5C45 13.467 42.532 11 39.5 11ZM12 29.5C12 30.329 11.328 31 10.5 31C9.672 31 9 30.329 9 29.5V18.5C9 17.671 9.672 17 10.5 17C11.328 17 12 17.671 12 18.5V29.5Z"/>
  </svg>
);

export default SectionFilled;
