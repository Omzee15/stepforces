import { SolutionReview } from '@/types/problem';
import { Button } from '@/components/ui/button';
import { 
  Brain, 
  Clock, 
  Database, 
  AlertTriangle, 
  Lightbulb, 
  CheckCircle2,
  XCircle,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SolutionReviewPanelProps {
  review: SolutionReview | null;
  isLoading: boolean;
  onRequestReview: () => void;
  allStepsCompleted: boolean;
}

export function SolutionReviewPanel({
  review,
  isLoading,
  onRequestReview,
  allStepsCompleted,
}: SolutionReviewPanelProps) {
  if (!allStepsCompleted) {
    return (
      <div className="p-6 text-center space-y-4">
        <div className="h-16 w-16 mx-auto rounded-full bg-secondary flex items-center justify-center">
          <Brain className="h-8 w-8 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold text-foreground">Complete All Steps First</h3>
          <p className="text-sm text-muted-foreground">
            Finish all the guided steps to unlock the final solution logic review.
          </p>
        </div>
      </div>
    );
  }

  if (!review && !isLoading) {
    return (
      <div className="p-6 text-center space-y-4">
        <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center glow-primary">
          <Brain className="h-8 w-8 text-primary" />
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold text-foreground">Ready for Review!</h3>
          <p className="text-sm text-muted-foreground">
            Get AI feedback on your solution's logic, complexity, and potential improvements.
          </p>
        </div>
        <Button onClick={onRequestReview} className="gap-2">
          <Brain className="h-4 w-4" />
          Get Solution Review
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6 text-center space-y-4">
        <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center animate-glow-pulse">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
        <div className="space-y-2">
          <h3 className="font-semibold text-foreground">Analyzing Your Solution...</h3>
          <p className="text-sm text-muted-foreground">
            The AI mentor is reviewing your approach and logic.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className={cn(
          'h-10 w-10 rounded-full flex items-center justify-center',
          review!.approachCorrect ? 'bg-success/20' : 'bg-warning/20'
        )}>
          {review!.approachCorrect ? (
            <CheckCircle2 className="h-5 w-5 text-success" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-warning" />
          )}
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Solution Logic Review</h3>
          <p className={cn(
            'text-sm',
            review!.approachCorrect ? 'text-success' : 'text-warning'
          )}>
            {review!.approachCorrect ? 'Approach looks correct!' : 'Approach needs improvement'}
          </p>
        </div>
      </div>

      {/* Complexity Analysis */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-secondary/30 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-info" />
            <span className="text-sm font-medium text-foreground">Time Complexity</span>
          </div>
          <code className="text-sm text-primary font-mono">{review!.timeComplexity}</code>
        </div>
        <div className="p-4 rounded-lg bg-secondary/30 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <Database className="h-4 w-4 text-info" />
            <span className="text-sm font-medium text-foreground">Space Complexity</span>
          </div>
          <code className="text-sm text-primary font-mono">{review!.spaceComplexity}</code>
        </div>
      </div>

      {/* Weaknesses */}
      {review!.weaknesses.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <h4 className="font-medium text-foreground">Potential Weaknesses</h4>
          </div>
          <ul className="space-y-2">
            {review!.weaknesses.map((weakness, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="text-warning">•</span>
                {weakness}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Edge Cases */}
      {review!.edgeCases.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-destructive" />
            <h4 className="font-medium text-foreground">Edge Cases to Consider</h4>
          </div>
          <ul className="space-y-2">
            {review!.edgeCases.map((edgeCase, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="text-destructive">•</span>
                {edgeCase}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improvements */}
      {review!.improvements.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-accent" />
            <h4 className="font-medium text-foreground">Suggestions for Improvement</h4>
          </div>
          <ul className="space-y-2">
            {review!.improvements.map((improvement, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="text-accent">•</span>
                {improvement}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
