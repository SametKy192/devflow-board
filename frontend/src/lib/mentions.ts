import type { User } from "../types/workspace";

/** True when `body` mentions the user by name. */
export function mentions(body: string, user: User): boolean {
  return body.includes(`@${user.name}`);
}
