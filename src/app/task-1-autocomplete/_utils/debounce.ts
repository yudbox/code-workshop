export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number,
) {
  let timerId: NodeJS.Timeout | null = null;
  return function (args: any) {
    if (timerId) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      func(...args);
    }, delay);
  };
}
