export function cleanTags(tags) {
  return [...new Set(tags.map((tag) => tag.trim().toLowerCase()))];
}
