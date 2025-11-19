import React from 'react';

const AcceptIcon = ({ width = 14, height = 9, color = '#17C653' }) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.1091 0.224225C13.4081 0.52319 13.4081 1.00791 13.1091 1.30688L6.09157 8.32442C5.7926 8.62339 5.30788 8.62339 5.00891 8.32442L0.224225 3.53973C-0.0747415 3.24077 -0.0747415 2.75605 0.224225 2.45708C0.52319 2.15811 1.00791 2.15811 1.30688 2.45708L5.55024 6.70044L12.0265 0.224225C12.3254 -0.0747415 12.8101 -0.0747415 13.1091 0.224225Z"
        fill={color}
      />
    </svg>
  );
};

export default AcceptIcon;
