import type { ReactNode } from "react";
import type { User } from "../types/workspace";

/**
 * Tiny markdown subset: **bold**, *italic*, `code`, https links and @mentions.
 * Built as React nodes, never as HTML strings, so message text cannot inject markup.
 */
const TOKEN = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(https?:\/\/[^\s<]+)/g;

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const at = match.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const raw = match[0];
    const key = `${keyBase}-${at}`;
    if (match[1]) out.push(<code key={key}>{raw.slice(1, -1)}</code>);
    else if (match[2]) out.push(<strong key={key}>{raw.slice(2, -2)}</strong>);
    else if (match[3]) out.push(<em key={key}>{raw.slice(1, -1)}</em>);
    else {
      const url = raw.replace(/[.,;:!?)]+$/, "");
      out.push(
        <a key={key} href={url} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
      );
      if (url.length < raw.length) out.push(raw.slice(url.length));
    }
    last = at + raw.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Splits `@Full Name` mentions out of plain text; longest names first so "Can Yıldız" beats "Can". */
function withMentions(text: string, users: User[], keyBase: string): ReactNode[] {
  const names = users.map((u) => u.name).sort((a, b) => b.length - a.length);
  if (names.length === 0) return inline(text, keyBase);
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const mention = new RegExp(`@(${escaped.join("|")})(?![\\p{L}\\p{N}])`, "gu");
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(mention)) {
    const at = match.index ?? 0;
    if (at > last) out.push(...inline(text.slice(last, at), `${keyBase}-t${at}`));
    out.push(
      <span key={`${keyBase}-m${at}`} className="mention">
        @{match[1]}
      </span>
    );
    last = at + match[0].length;
  }
  if (last < text.length) out.push(...inline(text.slice(last), `${keyBase}-t${last}`));
  return out;
}

export function renderMessage(body: string, users: User[]): ReactNode {
  return body.split("\n").map((line, i) => (
    <span key={i} className="msg-line">
      {withMentions(line, users, `l${i}`)}
    </span>
  ));
}

/** True when `body` mentions the user by name. */
export function mentions(body: string, user: User): boolean {
  return body.includes(`@${user.name}`);
}
