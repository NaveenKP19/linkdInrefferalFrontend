export const TEMPLATE_SAMPLE_VALUES: Record<string, string> = {
  contact: 'Amelia Chen',
  company: 'Northstar Labs',
  role: 'Senior Product Designer',
  sender: 'Your Name',
  focus: 'design systems',
};

export function renderTemplate(
  text: string,
  values: Record<string, string> = TEMPLATE_SAMPLE_VALUES,
): string {
  return text.replace(/{{\s*(\w+)\s*}}/g, (match, key: string) => values[key] ?? match);
}

export function extractVariables(text: string): string[] {
  return [...new Set([...text.matchAll(/{{\s*(\w+)\s*}}/g)].map((match) => match[1]))];
}
