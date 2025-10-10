import React from 'react';

const AcceptIcon = ({ width = 12, height = 12, color = '#17C653' }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10.7992 1.40039L3.6397 8.60039L1.19922 6.14611"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default AcceptIcon;
