import type { SVGProps } from 'react';

export const BlockFilled = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 48 48" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M24 4C12.978 4 4 12.978 4 24C4 35.022 12.978 44 24 44C35.022 44 44 35.022 44 24C44 12.978 35.022 4 24 4ZM24 8C27.7045 8 31.0665 9.29831 33.7734 11.3984L11.3984 33.7734C9.29831 31.0665 8 27.7045 8 24C8 15.1398 15.1397 8 24 8ZM36.6016 14.2266C38.7017 16.9335 40 20.2955 40 24C40 32.8602 32.8603 40 24 40C20.2955 40 16.9335 38.7017 14.2266 36.6016L36.6016 14.2266Z"/>
  </svg>
);

export default BlockFilled;
