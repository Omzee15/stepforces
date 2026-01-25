import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { ProblemStatement } from '@/components/ProblemStatement';
import { StepBlock } from '@/components/StepBlock';
import { SolutionReviewPanel } from '@/components/SolutionReviewPanel';
import { mockProblems } from '@/data/mockProblems';
import { ProblemStep, StepEvaluation, SolutionReview } from '@/types/problem';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Loader2, Sparkles, BookOpen, Code2, Brain } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';

// Initial mock steps (will be replaced by AI generation)
const getInitialSteps = (problemId: string): ProblemStep[] => [
  {
    id: '1',
    problem_id: problemId,
    step_number: 1,
    title: 'Understand the Input',
    explanation: 'First, let\'s understand what inputs we\'ll receive and their constraints.',
    guiding_question: 'What are the input variables and what are their possible ranges?',
    hint: 'Read the input specification carefully. Note the data types and constraints.',
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    problem_id: problemId,
    step_number: 2,
    title: 'Parse the Input',
    explanation: 'Write the code to read and store the input values.',
    guiding_question: 'How will you read the input values in Python?',
    hint: 'Use input() and split() for reading multiple values. Consider map() for type conversion.',
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    problem_id: problemId,
    step_number: 3,
    title: 'Identify the Core Logic',
    explanation: 'Now think about the main algorithm or approach to solve this problem.',
    guiding_question: 'What mathematical or algorithmic approach will you use?',
    hint: 'Think about the relationship between the input and expected output.',
    created_at: new Date().toISOString(),
  },
  {
    id: '4',
    problem_id: problemId,
    step_number: 4,
    title: 'Implement the Solution',
    explanation: 'Write the core logic based on your identified approach.',
    guiding_question: 'How do you translate your approach into Python code?',
    hint: 'Start with the simplest case and build up from there.',
    created_at: new Date().toISOString(),
  },
  {
    id: '5',
    problem_id: problemId,
    step_number: 5,
    title: 'Handle Edge Cases',
    explanation: 'Consider special cases that might break your solution.',
    guiding_question: 'What happens with minimum/maximum values or boundary conditions?',
    hint: 'Think about edge cases like 0, 1, empty input, or maximum constraints.',
    created_at: new Date().toISOString(),
  },
  {
    id: '6',
    problem_id: problemId,
    step_number: 6,
    title: 'Output the Result',
    explanation: 'Format and print the final answer.',
    guiding_question: 'Does the output format match exactly what\'s required?',
    hint: 'Check for any specific formatting requirements in the output specification.',
    created_at: new Date().toISOString(),
  },
];

export default function ProblemPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  
  const problem = mockProblems.find(p => p.id === id);
  
  const [steps, setSteps] = useState<ProblemStep[]>([]);
  const [stepCode, setStepCode] = useState<Record<number, string>>({});
  const [stepEvaluations, setStepEvaluations] = useState<Record<number, StepEvaluation>>({});
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [activeStep, setActiveStep] = useState(0);
  const [isEvaluating, setIsEvaluating] = useState<number | null>(null);
  const [isGeneratingSteps, setIsGeneratingSteps] = useState(false);
  const [solutionReview, setSolutionReview] = useState<SolutionReview | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);

  useEffect(() => {
    if (problem) {
      setSteps(getInitialSteps(problem.id));
    }
  }, [problem]);

  const handleCodeChange = (stepNumber: number, code: string) => {
    setStepCode(prev => ({ ...prev, [stepNumber]: code }));
  };

  const evaluateStep = async (stepNumber: number): Promise<StepEvaluation> => {
    setIsEvaluating(stepNumber);
    
    try {
      const step = steps.find(s => s.step_number === stepNumber);
      const code = stepCode[stepNumber] || '';
      
      const { data, error } = await supabase.functions.invoke('evaluate-step', {
        body: {
          problemStatement: problem?.statement,
          stepDescription: step?.explanation,
          stepTitle: step?.title,
          userCode: code,
        },
      });

      if (error) throw error;

      const evaluation: StepEvaluation = data;
      
      setStepEvaluations(prev => ({ ...prev, [stepNumber]: evaluation }));
      
      if (evaluation.correct) {
        setCompletedSteps(prev => new Set([...prev, stepNumber]));
        toast({
          title: "Step completed!",
          description: "Great job! Move on to the next step.",
        });
      }
      
      return evaluation;
    } catch (error) {
      console.error('Evaluation error:', error);
      const fallbackEvaluation: StepEvaluation = {
        correct: false,
        message: 'Unable to evaluate at this time. Please check your code and try again.',
      };
      setStepEvaluations(prev => ({ ...prev, [stepNumber]: fallbackEvaluation }));
      return fallbackEvaluation;
    } finally {
      setIsEvaluating(null);
    }
  };

  const requestSolutionReview = async () => {
    setIsReviewing(true);
    
    try {
      // Combine all step code
      const fullCode = steps
        .map(s => stepCode[s.step_number] || '')
        .filter(Boolean)
        .join('\n\n');

      const { data, error } = await supabase.functions.invoke('review-solution', {
        body: {
          problemStatement: problem?.statement,
          fullCode,
          problemName: problem?.name,
          tags: problem?.tags,
        },
      });

      if (error) throw error;

      setSolutionReview(data);
      toast({
        title: "Review complete!",
        description: "Check out the AI mentor's feedback on your solution.",
      });
    } catch (error) {
      console.error('Review error:', error);
      toast({
        title: "Review failed",
        description: "Unable to generate review. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsReviewing(false);
    }
  };

  const allStepsCompleted = completedSteps.size === steps.length && steps.length > 0;

  if (!problem) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Problem not found</h2>
          <Link to="/">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Problems
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Breadcrumb */}
        <div className="border-b border-border px-4 py-2">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Problems
          </Link>
        </div>

        {/* Main content */}
        <ResizablePanelGroup direction="horizontal" className="flex-1">
          {/* Left Panel - Problem Statement */}
          <ResizablePanel defaultSize={45} minSize={30}>
            <div className="h-full bg-card border-r border-border">
              <ProblemStatement problem={problem} />
            </div>
          </ResizablePanel>

          <ResizableHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />

          {/* Right Panel - Notebook */}
          <ResizablePanel defaultSize={55} minSize={40}>
            <div className="h-full flex flex-col bg-background">
              <Tabs defaultValue="steps" className="flex-1 flex flex-col">
                <div className="border-b border-border px-4">
                  <TabsList className="bg-transparent h-12">
                    <TabsTrigger value="steps" className="gap-2 data-[state=active]:bg-secondary">
                      <Code2 className="h-4 w-4" />
                      Guided Steps
                    </TabsTrigger>
                    <TabsTrigger value="review" className="gap-2 data-[state=active]:bg-secondary">
                      <Brain className="h-4 w-4" />
                      Solution Review
                      {allStepsCompleted && (
                        <Sparkles className="h-3 w-3 text-accent" />
                      )}
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="steps" className="flex-1 m-0 overflow-hidden">
                  <ScrollArea className="h-full">
                    <div className="p-4 space-y-4">
                      {/* Progress indicator */}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
                          <div 
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${(completedSteps.size / steps.length) * 100}%` }}
                          />
                        </div>
                        <span>{completedSteps.size}/{steps.length} completed</span>
                      </div>

                      {/* Steps */}
                      {steps.map((step, index) => (
                        <StepBlock
                          key={step.id}
                          step={step}
                          stepIndex={index}
                          totalSteps={steps.length}
                          code={stepCode[step.step_number] || ''}
                          onCodeChange={(code) => handleCodeChange(step.step_number, code)}
                          completed={completedSteps.has(step.step_number)}
                          isActive={activeStep === index}
                          onActivate={() => setActiveStep(index)}
                          onEvaluate={() => evaluateStep(step.step_number)}
                          isEvaluating={isEvaluating === step.step_number}
                          evaluation={stepEvaluations[step.step_number] || null}
                        />
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="review" className="flex-1 m-0 overflow-hidden">
                  <ScrollArea className="h-full">
                    <SolutionReviewPanel
                      review={solutionReview}
                      isLoading={isReviewing}
                      onRequestReview={requestSolutionReview}
                      allStepsCompleted={allStepsCompleted}
                    />
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
