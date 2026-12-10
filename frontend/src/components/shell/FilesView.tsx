import { Link2 } from "lucide-react";
import type { SharedLink } from "../../lib/links";
import type { User } from "../../types/workspace";
import { Avatar } from "../Avatar";

interface Props {
  links: SharedLink[];
  users: User[];
}

/** Files tab: attachments are not supported yet, so it lists the links shared in the channel. */
export function FilesView({ links, users }: Props) {
  return (
    <div className="scroller activity">
      <h2 className="activity-title">Shared links</h2>
      {links.length === 0 ? (
        <p className="activity-empty">
          <Link2 size={18} aria-hidden="true" /> No links yet. Links posted in this channel show up here.
        </p>
      ) : (
        <ul className="activity-list">
          {links.map((l) => {
            const author = users.find((u) => u.id === l.authorId)?.name ?? "A teammate";
            return (
              <li key={l.url} className="activity-item">
                <Avatar name={author} />
                <span className="activity-text">
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="activity-body">
                    {l.url}
                  </a>
                  <span>Shared by {author}</span>
                </span>
                <span className="activity-meta">
                  <time dateTime={l.createdAtUtc}>
                    {new Date(l.createdAtUtc).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </time>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
