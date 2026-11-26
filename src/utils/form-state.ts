import type { ZodIssue } from "zod";

export interface ActionResult {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
}

export function mapZodIssues(issues: ZodIssue[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!result[key]) {
      result[key] = issue.message;
    }
  }
  return result;
}
