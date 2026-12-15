import type { SVGProps } from 'react';

export const LockFilled = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M24 4C19.5994 4 16 7.59941 16 12V16H12.5C10.019 16 8 18.019 8 20.5V39.5C8 41.981 10.019 44 12.5 44H35.5C37.981 44 40 41.981 40 39.5V20.5C40 18.019 37.981 16 35.5 16H32V12C32 7.59941 28.4006 4 24 4ZM24 7C26.7794 7 29 9.22058 29 12V16H19V12C19 9.22058 21.2206 7 24 7ZM24 27C25.657 27 27 28.343 27 30C27 31.657 25.657 33 24 33C22.343 33 21 31.657 21 30C21 28.343 22.343 27 24 27Z"/>
  </svg>
);

export default LockFilled;
