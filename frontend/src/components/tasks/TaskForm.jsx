import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

export function TaskForm({ defaultCategory = 'Diseño', onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: defaultCategory,
    dueDate: '',
    dueTime: '',
    priority: 'medium',
    subtasks: ['']
  });
  const [error, setError] = useState('');

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('El nombre de la tarea es obligatorio.');
      return;
    }

    onSubmit({
      ...form,
      title: form.title.trim(),
      subtasks: form.subtasks.filter((item) => item.trim()).map((title, index) => ({
        id: `sub-${Date.now()}-${index}`,
        title: title.trim(),
        completed: false
      }))
    });
  }

  return (
    <form className="task-form" onSubmit={submit}>
      <label>
        Nombre
        <input value={form.title} onChange={(event) => updateField('title', event.target.value)} />
      </label>
      <label>
        Descripción
        <textarea value={form.description} onChange={(event) => updateField('description', event.target.value)} />
      </label>
      <div className="form-grid">
        <label>
          Categoría
          <select value={form.category} onChange={(event) => updateField('category', event.target.value)}>
            <option>Diseño</option>
            <option>Marketing</option>
            <option>Producto</option>
            <option>Ventas</option>
            <option>Operaciones</option>
          </select>
        </label>
        <label>
          Prioridad
          <select value={form.priority} onChange={(event) => updateField('priority', event.target.value)}>
            <option value="low">Baja</option>
            <option value="medium">Media</option>
            <option value="high">Alta</option>
          </select>
        </label>
      </div>
      <div className="form-grid">
        <label>
          Fecha límite
          <input type="date" value={form.dueDate} onChange={(event) => updateField('dueDate', event.target.value)} />
        </label>
        <label>
          Hora
          <input type="time" value={form.dueTime} onChange={(event) => updateField('dueTime', event.target.value)} />
        </label>
      </div>
      <fieldset>
        <legend>Subtareas iniciales</legend>
        {form.subtasks.map((subtask, index) => (
          <input
            key={index}
            value={subtask}
            placeholder={`Subtarea ${index + 1}`}
            onChange={(event) => {
              const next = [...form.subtasks];
              next[index] = event.target.value;
              updateField('subtasks', next);
            }}
          />
        ))}
        <button
          className="text-link"
          type="button"
          onClick={() => updateField('subtasks', [...form.subtasks, ''])}
        >
          <Plus size={16} /> Agregar subtarea
        </button>
      </fieldset>
      <p className="form-error" aria-live="polite">{error}</p>
      <div className="form-actions">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">Crear tarea</Button>
      </div>
    </form>
  );
}
