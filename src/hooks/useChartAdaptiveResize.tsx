import { useEffect, useState } from "react";

const DEFAULT_DIMENSIONS = { width: 150, height: 58 };

const getChartDimensions = () => {
  if (typeof window === 'undefined') {
    return DEFAULT_DIMENSIONS;
  }
  
  const width = window.innerWidth;
  if (width <= 1439) {
    return { width: 138, height: 58 };
  } else if (width <= 1919) {
    return { width: 138, height: 58 };
  } else {
    return { width: 150, height: 58 };
  }
};

function useChartAdaptiveResize() {
  const [dimensions, setDimensions] = useState(DEFAULT_DIMENSIONS);

  useEffect(() => {
    const updateDimensions = () => {
      setDimensions(getChartDimensions());
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  return dimensions;
}

export default useChartAdaptiveResize;