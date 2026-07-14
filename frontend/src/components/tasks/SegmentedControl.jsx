export function SegmentedControl({ value, onChange }) {
  const options = [
    { value: 'all', label: 'Todas' },
    { value: 'today', label: 'Hoy' },
    { value: 'todo', label: 'Pendientes' },
    { value: 'in-progress', label: 'En progreso' },
    { value: 'completed', label: 'Listas' }
  ];

  return (
    <div className="segmented" role="tablist" aria-label="Filtrar tareas">
      {options.map((option) => (
        <button
          key={option.value}
          role="tab"
          aria-selected={value === option.value}
          className={value === option.value ? 'is-active' : ''}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
