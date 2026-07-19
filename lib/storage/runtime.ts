import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export async function persistRuntimeJson(relativePath: string, value: unknown): Promise<{
  stored: boolean;
  location: string;
}> {
  const base = path.join(process.cwd(), ".runtime");
  const destination = path.join(base, relativePath);
  try {
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, `${JSON.stringify(value, null, 2)}\n`, "utf8");
    return { stored: true, location: path.relative(process.cwd(), destination).replaceAll("\\", "/") };
  } catch {
    return {
      stored: false,
      location: "in-memory runtime storage (read-only deployment)",
    };
  }
}
