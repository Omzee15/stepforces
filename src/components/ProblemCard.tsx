import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Problem, getDifficulty } from '@/types/problem';
import { CheckCircle2, Users } from 'lucide-react';

interface ProblemCardProps {
  problem: Problem;
}

export function ProblemCard({ problem }: ProblemCardProps) {
  const difficulty = getDifficulty(problem.rating);
  
  return (
    <Link to={`/problem/${problem.id}`} className="block">
      <div className="problem-card group">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-muted-foreground text-sm font-mono">
                {problem.contest_id}{problem.index}
              </span>
              <span className={`rating-badge ${difficulty}`}>
                {problem.rating || 'Unrated'}
              </span>
            </div>
            
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
              {problem.name}
            </h3>
            
            <div className="flex flex-wrap gap-1.5 mt-3">
              {problem.tags.slice(0, 4).map((tag) => (
                <span key={tag} className="tag-chip">
                  {tag}
                </span>
              ))}
              {problem.tags.length > 4 && (
                <span className="tag-chip">+{problem.tags.length - 4}</span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              <span>{problem.solved_count.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
