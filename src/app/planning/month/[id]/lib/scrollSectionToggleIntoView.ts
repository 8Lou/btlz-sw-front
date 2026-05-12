type Params = {
  scrollContainer: HTMLDivElement | null;
  sectionId: string;
};

export function scrollSectionToggleIntoView({ scrollContainer, sectionId }: Params) {
  requestAnimationFrame(() => {
    const sectionToggle = scrollContainer?.querySelector<HTMLElement>(
      `button[data-section-toggle-id="${sectionId}"]`,
    );

    sectionToggle?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  });
}
