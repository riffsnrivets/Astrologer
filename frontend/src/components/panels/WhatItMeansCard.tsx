import { Sparkles } from 'lucide-react';
import type { HumanSummaryResult } from './humanSummary';

export interface WhatItMeansCardProps {
  summary: HumanSummaryResult;
}

export function WhatItMeansCard({ summary }: WhatItMeansCardProps) {
  if (!summary.bullets.length && !summary.lead) {
    return null;
  }

  const accentCls = `what-it-means-accent-${summary.accent ?? 'warm'}`;

  return (
    <aside className={`what-it-means-card ${accentCls}`}>
      <div className="what-it-means-header">
        <span className="what-it-means-title">
          <Sparkles size={14} className="what-it-means-icon" />
          {summary.title}
        </span>
      </div>
      {summary.lead && <p className="what-it-means-lead">{summary.lead}</p>}
      <ul className="what-it-means-list">
        {summary.bullets.map((bullet, idx) => (
          <li key={idx}>{bullet}</li>
        ))}
      </ul>
    </aside>
  );
}
