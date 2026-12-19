/** Join Markdown sections without fighting template-literal backtick escaping. */
export const md = (...parts: string[]): string => parts.join('\n');
