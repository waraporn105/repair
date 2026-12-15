export type SortOrder = "newest" | "oldest";

export function toggleSortHref(current: {
  q: string;
  step: string;
  department: string;
  category: string;
  sort: SortOrder;
}): string {
  const params = new URLSearchParams();
  if (current.q) params.set("q", current.q);
  if (current.step) params.set("step", current.step);
  if (current.department) params.set("department", current.department);
  if (current.category) params.set("category", current.category);
  params.set("sort", current.sort === "oldest" ? "newest" : "oldest");
  return `?${params.toString()}`;
}
