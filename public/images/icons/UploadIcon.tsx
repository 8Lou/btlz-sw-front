import React from 'react';
import { IconProps } from '@/shared/types/types';

const UploadIcon = ({ width = 46, height = 40, color = '#C4CADA', className = '' }: IconProps) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8.05306 28.7111C4.15776 28.7111 1 26.0545 1 22.1592C1 18.2639 4.15776 15.1061 8.05306 15.1061C8.31795 15.1061 8.57943 15.1207 8.83674 15.1492V15.1061H8.93375C8.86972 14.5927 8.83674 14.0696 8.83674 13.5388C8.83674 6.6138 14.4505 1 21.3755 1C26.0649 1 30.1531 3.57427 32.3039 7.38675C32.8295 7.30943 33.3672 7.26939 33.9143 7.26939C39.9736 7.26939 44.8857 12.1815 44.8857 18.2408C44.8857 23.2288 41.5571 27.0312 37 28.2846M22.5966 38.2V20.2M22.5966 20.2L15.4 27.6234M22.5966 20.2L29.8 27.6234"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default UploadIcon;
