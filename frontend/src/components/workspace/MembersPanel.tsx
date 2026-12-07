import { Lock, Trash2, X } from "lucide-react";
import { PRESENCE_LABEL, type Channel, type User } from "../../types/workspace";
import { Avatar } from "../Avatar";

interface MembersPanelProps {
  channel: Channel;
  members: User[];
  meId: string;
  onClose: () => void;
  onDelete: (channelId: string) => void;
}

export function MembersPanel({ channel, members, meId, onClose, onDelete }: MembersPanelProps) {
  return (
    <aside className="members-panel" aria-label={`Members of ${channel.name}`}>
      <div className="members-head">
        <h2>
          {channel.visibility === "private" && <Lock size={14} aria-label="Private channel" />} {channel.name}
        </h2>
        <button type="button" className="icon-btn" aria-label="Close members" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      {channel.description && <p className="members-desc">{channel.description}</p>}

      <h3 className="members-count">Members · {members.length}</h3>
      <ul className="members-list">
        {members.map((u) => (
          <li key={u.id} className="member-line">
            <span className="avatar-wrap">
              <Avatar name={u.name} />
              <span className={`presence ${u.presence}`} role="img" aria-label={PRESENCE_LABEL[u.presence]} />
            </span>
            <span className="member-text">
              <strong>
                {u.name}
                {u.id === meId && " (you)"}
              </strong>
              <small>{u.title || PRESENCE_LABEL[u.presence]}</small>
            </span>
          </li>
        ))}
      </ul>

      {!channel.builtIn && (
        <button type="button" className="btn btn-ghost danger-text" onClick={() => onDelete(channel.id)}>
          <Trash2 size={15} aria-hidden="true" /> Delete channel
        </button>
      )}
    </aside>
  );
}
