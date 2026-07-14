import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { formatLocalDate } from '../../utils/tasks.js';

export function RecentlyCompleted({ tasks, onViewAll, onOpenTask }) {
  return (
    <section className="panel" aria-labelledby="recent-title">
      <div className="panel__header">
        <h2 id="recent-title">Completadas recientemente</h2>
        <button className="text-link" type="button" onClick={onViewAll}>
          Ver todas <ArrowRight size={16} />
        </button>
      </div>
      {tasks.length ? (
        <ul className="recent-list">
          {tasks.slice(0, 3).map((task) => (
            <li key={task.id}>
              <CheckCircle2 size={22} />
              <button type="button" onClick={() => onOpenTask?.(task)}>
                <span>{task.title}</span>
                <small>{formatLocalDate(task.completedAt || task.dueDate)}</small>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-copy">Aún no hay tareas completadas.</p>
      )}
    </section>
  );
}
