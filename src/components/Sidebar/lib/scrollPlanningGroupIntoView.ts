type Params = {
  planningGroup: HTMLDivElement | null;
};

export function scrollPlanningGroupIntoView({ planningGroup }: Params) {
  const frame = requestAnimationFrame(() => {
    planningGroup?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  });

  return () => cancelAnimationFrame(frame);
}
