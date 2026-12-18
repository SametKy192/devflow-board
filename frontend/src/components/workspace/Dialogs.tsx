import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Lock, X } from "lucide-react";
import { useEscape, useFocusTrap } from "../../lib/hooks";
import { PRESENCE_LABEL, type ChannelVisibility, type Presence, type Team, type User } from "../../types/workspace";
import { Avatar } from "../Avatar";

interface ShellProps {
  title: string;
  submitLabel: string;
  onClose: () => void;
  onSubmit: () => void;
  error: string | null;
  children: ReactNode;
}

function DialogShell({ title, submitLabel, onClose, onSubmit, error, children }: ShellProps) {
  useEscape(true, onClose);
  const modalRef = useRef<HTMLDivElement>(null);
  useFocusTrap(modalRef);
  const handle = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" ref={modalRef} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form className="modal-body" onSubmit={handle}>
          {children}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** Runs `action`, closing on success and surfacing the validation message on failure. */
function useSubmit(action: () => void, onClose: () => void) {
  const [error, setError] = useState<string | null>(null);
  const submit = () => {
    try {
      action();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };
  return { error, submit };
}

function MemberPicker({ users, selected, onToggle }: { users: User[]; selected: Set<string>; onToggle: (id: string) => void }) {
  return (
    <fieldset className="field">
      <legend>Members</legend>
      <div className="chip-group">
        {users.map((u) => (
          <button key={u.id} type="button" aria-pressed={selected.has(u.id)} onClick={() => onToggle(u.id)}>
            {u.name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function useSelection(initial: string[] = []) {
  const [selected, setSelected] = useState(() => new Set(initial));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return { selected, toggle };
}

export function CreateTeamDialog({
  others,
  onClose,
  onCreate
}: {
  others: User[];
  onClose: () => void;
  onCreate: (input: { name: string; description: string; memberIds: string[] }) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { selected, toggle } = useSelection();
  const { error, submit } = useSubmit(() => onCreate({ name, description, memberIds: [...selected] }), onClose);

  return (
    <DialogShell title="Create a team" submitLabel="Create team" onClose={onClose} onSubmit={submit} error={error}>
      <label className="field">
        <span>Team name</span>
        <input className="input" autoFocus required minLength={2} maxLength={50} placeholder="e.g. Mobile Squad" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span>Description</span>
        <input className="input" maxLength={120} placeholder="What is this team for?" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <MemberPicker users={others} selected={selected} onToggle={toggle} />
    </DialogShell>
  );
}

export function CreateChannelDialog({
  team,
  users,
  meId,
  onClose,
  onCreate
}: {
  team: Team;
  users: User[];
  meId: string;
  onClose: () => void;
  onCreate: (input: { teamId: string; name: string; description: string; visibility: ChannelVisibility; memberIds: string[] }) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<ChannelVisibility>("public");
  const { selected, toggle } = useSelection();
  const candidates = users.filter((u) => team.memberIds.includes(u.id) && u.id !== meId);
  const { error, submit } = useSubmit(
    () => onCreate({ teamId: team.id, name, description, visibility, memberIds: [...selected] }),
    onClose
  );

  return (
    <DialogShell title={`New channel in ${team.name}`} submitLabel="Create channel" onClose={onClose} onSubmit={submit} error={error}>
      <label className="field">
        <span>Channel name</span>
        <input className="input" autoFocus required minLength={2} maxLength={40} placeholder="e.g. Releases" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span>Description</span>
        <input className="input" maxLength={120} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <fieldset className="field">
        <legend>Visibility</legend>
        <div className="chip-group">
          <button type="button" aria-pressed={visibility === "public"} onClick={() => setVisibility("public")}>
            Public — whole team
          </button>
          <button type="button" aria-pressed={visibility === "private"} onClick={() => setVisibility("private")}>
            <Lock size={13} aria-hidden="true" /> Private — chosen members
          </button>
        </div>
      </fieldset>
      {visibility === "private" && <MemberPicker users={candidates} selected={selected} onToggle={toggle} />}
    </DialogShell>
  );
}

export function ProfileDialog({
  me,
  onClose,
  onSave
}: {
  me: User;
  onClose: () => void;
  onSave: (patch: { name: string; title: string; presence: Presence }) => void;
}) {
  const [name, setName] = useState(me.name);
  const [title, setTitle] = useState(me.title);
  const [presence, setPresence] = useState<Presence>(me.presence);
  const { error, submit } = useSubmit(() => onSave({ name, title, presence }), onClose);

  return (
    <DialogShell title="Your profile" submitLabel="Save" onClose={onClose} onSubmit={submit} error={error}>
      <div className="field-row">
        <label className="field">
          <span>Name</span>
          <input className="input" autoFocus required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>Title</span>
          <input className="input" maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
      </div>
      <fieldset className="field">
        <legend>Status</legend>
        <div className="chip-group">
          {(Object.keys(PRESENCE_LABEL) as Presence[]).map((p) => (
            <button key={p} type="button" aria-pressed={presence === p} onClick={() => setPresence(p)}>
              <span className={`presence ${p}`} aria-hidden="true" />
              {PRESENCE_LABEL[p]}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="member-line">
        <Avatar name={name || me.name} />
        <span>{name || me.name}</span>
      </div>
    </DialogShell>
  );
}
