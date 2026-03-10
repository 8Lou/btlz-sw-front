import * as React from 'react';
import { IconProps } from '@/shared/types/types';

const SecondFilterIcon = ({
  width = 14,
  height = 14,
  color = '#4B5675',
  className = '',
}: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    fill="none"
    viewBox="0 0 14 14"
    className={className}
  >
    <path
      fill={color}
      d="M10.731.73h-7.41a1.745 1.745 0 0 0-1.746 1.744V3.9c.004.453.183.887.5 1.21l2.188 2.217c.333.337.52.793.517 1.268v3.054a1.62 1.62 0 0 0 .879 1.442 1.63 1.63 0 0 0 1.687-.116l.79-.582a1.55 1.55 0 0 0 .658-1.268V8.681a1.82 1.82 0 0 1 .582-1.35l2.46-2.193a1.75 1.75 0 0 0 .582-1.29V2.45A1.746 1.746 0 0 0 10.73.729M2.465 3.9V2.45a.85.85 0 0 1 .855-.85h2.787l-2.461 3.84-.93-.942a.84.84 0 0 1-.25-.6m9.115-.053a.86.86 0 0 1-.279.64L8.835 6.68a2.68 2.68 0 0 0-.896 2v2.456a.68.68 0 0 1-.285.552l-.797.582a.751.751 0 0 1-1.163-.61V8.593c0-.703-.276-1.378-.768-1.88l-.652-.633L7.148 1.6h3.583a.85.85 0 0 1 .85.85z"
    ></path>
  </svg>
);

export default SecondFilterIcon;
