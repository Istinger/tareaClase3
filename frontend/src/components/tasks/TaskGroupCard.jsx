import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { calculateProgress } from '../../utils/tasks.js';
import { IconButton } from '../ui/IconButton.jsx';
import { ProgressRing } from '../ui/ProgressRing.jsx';
import { SubtaskRow } from './SubtaskRow.jsx';

export function TaskGroupCard({
  task,
  onToggleExpanded,
  onDelete,
  onToggleSubtask,
  onRenameSubtask,
  onDeleteSubtask,
  onAddSubtask,
  onToggleComplete
}) {
  const [newSubtask, setNewSubtask] = useState('');
  const progress = calculateProgress(task);
  const tone = progress === 100 ? 'complete' : progress > 0 ? 'secondary' : 'primary';

  function addSubtask(event) {
    event.preventDefault();
    if (!newSubtask.trim()) return;
    onAddSubtask(newSubtask.trim());
    setNewSubtask('');
  }

  return (
    <article className="task-card">
      <div className="task-card__main">
        <ProgressRing value={progress} size={72} tone={tone} />
        <div className="task-card__copy">
          <div>
            <h3>{task.title}</h3>
            <span className={`tag tag--${task.category?.toLowerCase()}`}>{task.category}</span>
            <span className={`priority priority--${task.priority}`}>
              {task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Media' : 'Baja'}
            </span>
          </div>
          <p>{task.description}</p>
        </div>
        <div className="task-card__actions">
          <IconButton
            label={task.status === 'completed' ? `Reabrir ${task.title}` : `Completar ${task.title}`}
            onClick={onToggleComplete}
          >
            <CheckCircle2 size={19} />
          </IconButton>
          <IconButton label={`Eliminar ${task.title}`} onClick={onDelete}>
            <Trash2 size={19} />
          </IconButton>
          <IconButton label={task.expanded ? 'Contraer tarea' : 'Expandir tarea'} onClick={onToggleExpanded}>
            {task.expanded ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
          </IconButton>
        </div>
      </div>
      <div className={`task-card__details ${task.expanded ? 'is-open' : ''}`}>
        <ul>
          {task.subtasks.map((subtask) => (
            <SubtaskRow
              key={subtask.id}
              subtask={subtask}
              onToggle={() => onToggleSubtask(subtask.id)}
              onRename={(title) => onRenameSubtask(subtask.id, title)}
              onDelete={() => onDeleteSubtask(subtask.id)}
            />
          ))}
        </ul>
        <form className="add-subtask" onSubmit={addSubtask}>
          <input
            value={newSubtask}
            onChange={(event) => setNewSubtask(event.target.value)}
            placeholder="Agregar subtarea"
            aria-label="Nueva subtarea"
          />
          <IconButton label="Agregar subtarea" type="submit">
            <Plus size={18} />
          </IconButton>
        </form>
      </div>
    </article>
  );
}
