import { AtSign, Bell, CornerDownRight } from "lucide-react";
import type { ActivityItem } from "../../lib/activity";
import type { Channel, User } from "../../types/workspace";
import { Avatar } from "../Avatar";

interface Props {
  items: ActivityItem[];
  seenAt: string;
  channels: Channel[];
  users: User[];
  onOpen: (channelId: string) => void;
}

/** Notification center: mentions and thread replies addressed to the current user. */
export function ActivityView({ items, seenAt, channels, users, onOpen }: Props) {
  return (
    <div className="scroller activity">
      <h1 className="activity-title">Activity</h1>
      {items.length === 0 ? (
        <p className="activity-empty">
          <Bell size={18} aria-hidden="true" /> Nothing yet. Mentions and replies to your posts show up here.
        </p>
      ) : (
        <ul className="activity-list">
          {items.map(({ id, kind, message }) => {
            const author = users.find((u) => u.id === message.authorId)?.name ?? "A teammate";
            const channel = channels.find((c) => c.id === message.channelId);
            const unseen = message.createdAtUtc > seenAt;
            const Icon = kind === "mention" ? AtSign : CornerDownRight;
            return (
              <li key={id}>
                <button type="button" className={`activity-item${unseen ? " unseen" : ""}`} onClick={() => onOpen(message.channelId)}>
                  <Avatar name={author} />
                  <span className="activity-text">
                    <strong>{author}</strong> {kind === "mention" ? "mentioned you" : "replied to your post"} in #{channel?.name ?? "channel"}
                    <span className="activity-body">{message.body}</span>
                  </span>
                  <span className="activity-meta">
                    <Icon size={14} aria-hidden="true" />
                    <time dateTime={message.createdAtUtc}>
                      {new Date(message.createdAtUtc).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </time>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
