// The row of marks under the ring: one per series, thinner as the count grows.
export function stripGap(count) {
  if (count <= 12) return 5;
  if (count <= 24) return 3;
  return 2;
}

export function markState(index, current) {
  if (index < current) return 'done';
  if (index === current) return 'now';
  return '';
}
