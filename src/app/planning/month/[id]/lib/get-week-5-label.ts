export const getWeek5DaysCount = (year: number, month: number) => {
  const daysInMonth = new Date(year, month, 0).getDate();
  return Math.max(0, daysInMonth - 28);
};

export const getWeek5Label = (year: number, month: number) => {
  const days = getWeek5DaysCount(year, month);
  return `Неделя 5 (${days} дн.)`;
};
