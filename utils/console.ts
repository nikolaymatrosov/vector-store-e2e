/**
 * Print a formatted step header
 * @param title Step title to display
 */
export function printStepHeader(title: string): void {
  console.log("=".repeat(70));
  console.log(title);
  console.log("=".repeat(70));
  console.log();
}

/**
 * Print a multi-line summary with a title and padded lines
 * @param title Summary title
 * @param lines Array of key-value pairs or strings to display
 */
export function printSummary(
  title: string,
  lines: Array<{ key?: string; value: string } | string>
): void {
  console.log(`${title}`);
  lines.forEach((line) => {
    if (typeof line === "string") {
      console.log(`  ${line}`);
    } else {
      console.log(`  ${line.key}: ${line.value}`);
    }
  });
  console.log();
}
