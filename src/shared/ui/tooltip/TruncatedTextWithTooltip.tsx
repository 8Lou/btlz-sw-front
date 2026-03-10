'use client';

import React, { useRef, useEffect, useState } from 'react';
import InfoTooltip from './InfoTooltip';
import type { InfoTooltipProps } from './InfoTooltip';

interface TruncatedTextWithTooltipProps extends Omit<InfoTooltipProps, 'children' | 'text'> {
  text: string;
  className?: string;
}

const TruncatedTextWithTooltip: React.FC<TruncatedTextWithTooltipProps> = ({
  text,
  className,
  ...tooltipProps
}) => {
  const textRef = useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const checkTruncation = () => {
      if (textRef.current) {
        const element = textRef.current;
        const isVerticallyTruncated =
          Math.ceil(element.scrollHeight) > Math.ceil(element.clientHeight);
        const isHorizontallyTruncated =
          Math.ceil(element.scrollWidth) > Math.ceil(element.clientWidth);
        setIsTruncated(isVerticallyTruncated || isHorizontallyTruncated);
      }
    };

    let resizeObserver: ResizeObserver | null = null;
    let rafId: number;

    const scheduleCheck = () => {
      rafId = requestAnimationFrame(() => {
        checkTruncation();

        if (textRef.current) {
          resizeObserver = new ResizeObserver(checkTruncation);
          resizeObserver.observe(textRef.current);
        }
      });
    };
    const timeoutId = setTimeout(scheduleCheck, 0);

    window.addEventListener('resize', checkTruncation);

    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', checkTruncation);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [text]);

  const content = (
    <span ref={textRef} className={className}>
      {text}
    </span>
  );

  if (isTruncated) {
    return (
      <InfoTooltip text={text} delay={1000} className={className} textWrap {...tooltipProps}>
        {content}
      </InfoTooltip>
    );
  }

  return content;
};

export default TruncatedTextWithTooltip;
