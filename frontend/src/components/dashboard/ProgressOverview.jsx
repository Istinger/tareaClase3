export function ProgressOverview({ counts, total }) {
  const segments = [
    { key: 'completed', label: 'Completadas', value: counts.completed, color: 'var(--primary)' },
    { key: 'in-progress', label: 'En progreso', value: counts['in-progress'], color: 'var(--secondary)' },
    { key: 'todo', label: 'Pendientes', value: counts.todo, color: '#c9c7ff' }
  ];
  let cursor = 0;
  const gradient = segments
    .map((segment) => {
      const start = cursor;
      const size = total ? (segment.value / total) * 100 : 0;
      cursor += size;
      return `${segment.color} ${start}% ${cursor}%`;
    })
    .join(', ');
  const completedPercent = total ? Math.round((counts.completed / total) * 100) : 0;

  return (
    <section className="panel progress-panel" aria-labelledby="progress-title">
      <h2 id="progress-title">Progreso general</h2>
      <div className="progress-panel__body">
        <div className="donut" style={{ '--donut': `conic-gradient(${gradient})` }}>
          <strong>{completedPercent}%</strong>
          <span>Completado</span>
        </div>
        <ul className="legend">
          {segments.map((segment) => (
            <li key={segment.key}>
              <span style={{ background: segment.color }} />
              <p>{segment.label}</p>
              <small>{segment.value} tareas</small>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
