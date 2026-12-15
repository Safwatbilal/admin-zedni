import type { SVGProps } from 'react';

export const CopyFilled = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M18.5 5C15.467 5 13 7.467 13 10.5V32.5C13 35.533 15.467 38 18.5 38H34.5C37.533 38 40 35.533 40 32.5V10.5C40 7.467 37.533 5 34.5 5H18.5ZM11 10L9.78125 10.8125C8.66825 11.5545 8 12.8036 8 14.1406V33.5C8 38.747 12.253 43 17.5 43H30.8594C32.1974 43 33.4465 42.3317 34.1875 41.2188L35 40H17.5C13.91 40 11 37.09 11 33.5V10Z"/>
  </svg>
);

export default CopyFilled;
