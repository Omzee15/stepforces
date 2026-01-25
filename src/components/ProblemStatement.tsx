import { Problem } from '@/types/problem';
import { Badge } from '@/components/ui/badge';
import { Clock, HardDrive, CheckCircle2 } from 'lucide-react';
import { getDifficulty } from '@/types/problem';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ProblemStatementProps {
  problem: Problem;
}

export function ProblemStatement({ problem }: ProblemStatementProps) {
  const difficulty = getDifficulty(problem.rating);

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-sm">
              {problem.contest_id}{problem.index}
            </span>
            <span className={`rating-badge ${difficulty}`}>
              {problem.rating || 'Unrated'}
            </span>
          </div>
          
          <h1 className="text-2xl font-bold text-foreground">{problem.name}</h1>
          
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {problem.time_limit && (
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                <span>{problem.time_limit}</span>
              </div>
            )}
            {problem.memory_limit && (
              <div className="flex items-center gap-1.5">
                <HardDrive className="h-4 w-4" />
                <span>{problem.memory_limit}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>{problem.solved_count.toLocaleString()} solved</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {problem.tags.map((tag) => (
              <span key={tag} className="tag-chip">{tag}</span>
            ))}
          </div>
        </div>

        {/* Statement */}
        {problem.statement && (
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">Problem Statement</h2>
            <div className="prose prose-invert prose-sm max-w-none">
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {problem.statement}
              </p>
            </div>
          </div>
        )}

        {/* Input Specification */}
        {problem.input_spec && (
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">Input</h2>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {problem.input_spec}
            </p>
          </div>
        )}

        {/* Output Specification */}
        {problem.output_spec && (
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">Output</h2>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
              {problem.output_spec}
            </p>
          </div>
        )}

        {/* Sample Tests */}
        {problem.samples.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Examples</h2>
            {problem.samples.map((sample, index) => (
              <div key={index} className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Input
                  </span>
                  <pre className="p-3 rounded-lg bg-code-bg border border-code-border font-mono text-sm text-foreground overflow-x-auto">
                    {sample.input}
                  </pre>
                </div>
                <div className="space-y-2">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Output
                  </span>
                  <pre className="p-3 rounded-lg bg-code-bg border border-code-border font-mono text-sm text-foreground overflow-x-auto">
                    {sample.output}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
