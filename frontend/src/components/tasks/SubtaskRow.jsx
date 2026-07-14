import { useState } from 'react';
import { Check, Pencil, Trash2 } from 'lucide-react';
import { IconButton } from '../ui/IconButton.jsx';

export function SubtaskRow({ subtask, onToggle, onDelete, onRename }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(subtask.title);

  function save() {
    const title = draft.trim();
    if (title) onRename(title);
    setEditing(false);
  }

  return (
    <li className={`subtask-row ${subtask.completed ? 'is-complete' : ''}`}>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={subtask.completed}
          onChange={onToggle}
          aria-label={`Marcar ${subtask.title}`}
        />
        <span>{subtask.completed ? <Check size={16} /> : null}</span>
      </label>
      {editing ? (
        <input
          className="subtask-row__edit"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === 'Enter') save();
            if (event.key === 'Escape') setEditing(false);
          }}
          autoFocus
        />
      ) : (
        <button className="subtask-row__title" onDoubleClick={() => setEditing(true)}>
          {subtask.title}
        </button>
      )}
      <IconButton label={`Editar ${subtask.title}`} onClick={() => setEditing(true)}>
        <Pencil size={17} />
      </IconButton>
      <IconButton label={`Eliminar ${subtask.title}`} onClick={onDelete}>
        <Trash2 size={17} />
      </IconButton>
    </li>
  );
}
