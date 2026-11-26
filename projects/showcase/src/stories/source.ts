/**
 * Builds a story's code panel from real source files (imported with `?raw`) and the story's own
 * template, so the documented code cannot drift from the code that runs.
 */
export function sourceCode(files: Record<string, string>): {
  docs: { source: { code: string; language: string } };
} {
  const code = Object.entries(files)
    .map(([name, content]) => `// ${name}\n${content.trim()}`)
    .join('\n\n');
  return { docs: { source: { code, language: 'ts' } } };
}
