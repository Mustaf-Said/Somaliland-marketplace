export function createPageUrl(pageName: string) {
  // Convert spaces to dashes first
  let url = pageName.replace(/ /g, '-');
  // Convert CamelCase to kebab-case
  url = url.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  return '/' + url;
}