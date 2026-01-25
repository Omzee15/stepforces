import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CodeEditor } from '@/components/CodeEditor';
import { ProblemStep, StepEvaluation } from '@/types/problem';
import { 
  ChevronDown, 
  ChevronRight, 
  Lightbulb, 
  Play, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface StepBlockProps {
  step: ProblemStep;
  stepIndex: number;
  totalSteps: number;
  code: string;
  onCodeChange: (code: string) => void;
  completed: boolean;
  isActive: boolean;
  onActivate: () => void;
  onEvaluate: () => Promise<StepEvaluation>;
  isEvaluating: boolean;
  evaluation: StepEvaluation | null;
}

export function StepBlock({
  step,
  stepIndex,
  totalSteps,
  code,
  onCodeChange,
  completed,
  isActive,
  onActivate,
  onEvaluate,
  isEvaluating,
  evaluation,
}: StepBlockProps) {
  const [showHint, setShowHint] = useState(false);
  const [isOpen, setIsOpen] = useState(isActive);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      onActivate();
    }
  };

  return (
    <div 
      className={cn(
        'step-block',
        isActive && 'active',
        completed && 'completed'
      )}
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <button 
            onClick={handleToggle}
            className="w-full flex items-center gap-3 p-4 text-left hover:bg-secondary/30 transition-colors"
          >
            <div className={cn(
              'flex-shrink-0 h-7 w-7 rounded-full flex items-center justify-center text-sm font-medium',
              completed ? 'bg-success/20 text-success' : 'bg-secondary text-muted-foreground'
            )}>
              {completed ? <CheckCircle2 className="h-4 w-4" /> : stepIndex + 1}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-foreground">{step.title}</h3>
                <span className="text-xs text-muted-foreground">
                  Step {stepIndex + 1} of {totalSteps}
                </span>
              </div>
            </div>

            {isOpen ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent className="animate-slide-up">
          <div className="px-4 pb-4 space-y-4">
            {/* Explanation */}
            {step.explanation && (
              <div className="p-3 rounded-lg bg-secondary/30 border border-border">
                <p className="text-sm text-muted-foreground">{step.explanation}</p>
              </div>
            )}

            {/* Guiding Question */}
            {step.guiding_question && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-info/10 border border-info/20">
                <Brain className="h-4 w-4 text-info mt-0.5 flex-shrink-0" />
                <p className="text-sm text-info">{step.guiding_question}</p>
              </div>
            )}

            {/* Code Editor */}
            <div className="space-y-2">
              <CodeEditor
                value={code}
                onChange={onCodeChange}
                height="150px"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                onClick={onEvaluate}
                disabled={isEvaluating || !code.trim()}
                className="gap-2"
                size="sm"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Run Step
                  </>
                )}
              </Button>

              {step.hint && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowHint(!showHint)}
                  className="gap-2"
                >
                  <Lightbulb className="h-4 w-4 text-warning" />
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                </Button>
              )}
            </div>

            {/* Hint */}
            {showHint && step.hint && (
              <div className="p-3 rounded-lg bg-warning/10 border border-warning/20 animate-fade-in">
                <div className="flex items-start gap-2">
                  <Lightbulb className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-warning">{step.hint}</p>
                </div>
              </div>
            )}

            {/* Evaluation Result */}
            {evaluation && (
              <div 
                className={cn(
                  'p-3 rounded-lg border animate-fade-in',
                  evaluation.correct 
                    ? 'bg-success/10 border-success/20' 
                    : 'bg-destructive/10 border-destructive/20'
                )}
              >
                <div className="flex items-start gap-2">
                  {evaluation.correct ? (
                    <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                  )}
                  <div className="space-y-2">
                    <p className={cn(
                      'text-sm',
                      evaluation.correct ? 'text-success' : 'text-destructive'
                    )}>
                      {evaluation.message}
                    </p>
                    {evaluation.hint && (
                      <p className="text-sm text-muted-foreground">
                        💡 {evaluation.hint}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
