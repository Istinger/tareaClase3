import { ArrowRight } from 'lucide-react';
import { ProgressRing } from '../ui/ProgressRing.jsx';

export function SummaryCard({ title, value, description, icon: Icon, progress, tone = 'primary' }) {
  return (
    <article className="summary-card">
      <div className="summary-card__icon">
        {typeof progress === 'number' ? <ProgressRing value={progress} size={70} tone={tone} /> : <Icon size={30} />}
      </div>
      <div>
        <p>{title}</p>
        <strong>{value}</strong>
        <span>
          {description}
          {description?.toLowerCase().includes('ver') ? <ArrowRight size={16} /> : null}
        </span>
      </div>
    </article>
  );
}
