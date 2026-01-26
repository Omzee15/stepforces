import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { ProblemStatement } from '@/components/ProblemStatement';
import { StepBlock } from '@/components/StepBlock';
import { SolutionReviewPanel } from '@/components/SolutionReviewPanel';
import { SolutionConfirmationDialog } from '@/components/SolutionConfirmationDialog';
import { SolutionViewer } from '@/components/SolutionViewer';
import { supabase } from '@/integrations/supabase/client';
import { Problem, ProblemStep, StepEvaluation, SolutionReview, Sample, GeneratedSolution } from '@/types/problem';
import { generateSolution, isGeminiConfigured } from '@/lib/gemini';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Loader2, Sparkles, Code2, Brain, Lightbulb, Eye, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';

export default function ProblemPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  
  const [problem, setProblem] = useState<Problem | null>(null);
  const [isLoadingProblem, setIsLoadingProblem] = useState(true);
  const [steps, setSteps] = useState<ProblemStep[]>([]);
  const [simpleExplanation, setSimpleExplanation] = useState<string | null>(null);
  const [stepCode, setStepCode] = useState<Record<number, string>>({});
  const [stepEvaluations, setStepEvaluations] = useState<Record<number, StepEvaluation>>({});
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [activeStep, setActiveStep] = useState(0);
  const [isEvaluating, setIsEvaluating] = useState<number | null>(null);
  const [isGeneratingSteps, setIsGeneratingSteps] = useState(false);
  const [solutionReview, setSolutionReview] = useState<SolutionReview | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);
  const [generatedSolution, setGeneratedSolution] = useState<GeneratedSolution | null>(null);
  const [isGeneratingSolution, setIsGeneratingSolution] = useState(false);
  const [showSolutionDialog, setShowSolutionDialog] = useState(false);
  const [solutionRevealed, setSolutionRevealed] = useState(false);

  // Fetch problem from database
  useEffect(() => {
    const fetchProblem = async () => {
      if (!id) return;
      
      setIsLoadingProblem(true);
      try {
        const { data, error } = await supabase
          .from('problems')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (error) throw error;
        
        if (data) {
          setProblem({
            id: data.id,
            contest_id: data.contest_id,
            index: data.index,
            name: data.name,
            rating: data.rating,
            tags: data.tags || [],
            statement: data.statement,
            input_spec: data.input_spec,
            output_spec: data.output_spec,
            samples: (data.samples as unknown as Sample[]) || [],
            time_limit: data.time_limit,
            memory_limit: data.memory_limit,
            solved_count: data.solved_count || 0,
            created_at: data.created_at,
            updated_at: data.updated_at,
          });
        }
      } catch (error) {
        console.error('Failed to fetch problem:', error);
        toast({
          title: "Error loading problem",
          description: "Could not load the problem. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoadingProblem(false);
      }
    };

    fetchProblem();
  }, [id, toast]);

  // Generate steps using AI when problem loads
  useEffect(() => {
    const generateSteps = async () => {
      if (!problem) return;
      
      setIsGeneratingSteps(true);
      
      try {
        const { data, error } = await supabase.functions.invoke('generate-steps', {
          body: {
            problemStatement: problem.statement,
            problemName: problem.name,
            inputSpec: problem.input_spec,
            outputSpec: problem.output_spec,
            samples: problem.samples,
          },
        });

        if (error) throw error;

        // Set simple explanation if available
        if (data.simple_explanation) {
          setSimpleExplanation(data.simple_explanation);
        }

        if (data.steps && Array.isArray(data.steps)) {
          const generatedSteps: ProblemStep[] = data.steps.map((step: any, index: number) => ({
            id: String(index + 1),
            problem_id: problem.id,
            step_number: step.step_number || index + 1,
            title: step.title,
            explanation: null,
            guiding_question: step.guiding_question,
            hint: step.hint,
            created_at: new Date().toISOString(),
          }));
          setSteps(generatedSteps);
        }
      } catch (error) {
        console.error('Failed to generate steps:', error);
        toast({
          title: "Using default steps",
          description: "AI step generation failed. Using standard guidance.",
          variant: "destructive",
        });
        // Fallback to basic steps
        setSimpleExplanation("Read the problem carefully and solve it step by step.");
        setSteps([
          { id: '1', problem_id: problem.id, step_number: 1, title: 'Take the Input', explanation: null, guiding_question: 'How will you read the input?', hint: 'Use input() to read from stdin.', created_at: new Date().toISOString() },
          { id: '2', problem_id: problem.id, step_number: 2, title: 'Store the Value', explanation: null, guiding_question: 'What variable will hold your data?', hint: 'Convert to the right data type.', created_at: new Date().toISOString() },
          { id: '3', problem_id: problem.id, step_number: 3, title: 'Think About Logic', explanation: null, guiding_question: 'What condition needs to be checked?', hint: 'What makes the answer YES vs NO?', created_at: new Date().toISOString() },
          { id: '4', problem_id: problem.id, step_number: 4, title: 'Implement the Check', explanation: null, guiding_question: 'How do you write this condition?', hint: 'Use an if statement.', created_at: new Date().toISOString() },
          { id: '5', problem_id: problem.id, step_number: 5, title: 'Output Result', explanation: null, guiding_question: 'What should be printed?', hint: 'Match the expected output format.', created_at: new Date().toISOString() },
        ]);
      } finally {
        setIsGeneratingSteps(false);
      }
    };

    generateSteps();
  }, [problem, toast]);

  // Generate solution using Google Gemini when problem loads
  useEffect(() => {
    const generateProblemSolution = async () => {
      if (!problem || !isGeminiConfigured()) return;
      
      setIsGeneratingSolution(true);
      
      try {
        const solution = await generateSolution(problem);
        setGeneratedSolution(solution);
      } catch (error) {
        console.error('Failed to generate solution:', error);
        toast({
          title: "Solution generation failed",
          description: error instanceof Error ? error.message : "Could not generate solution. Please check your API key.",
          variant: "destructive",
        });
      } finally {
        setIsGeneratingSolution(false);
      }
    };

    generateProblemSolution();
  }, [problem, toast]);

  const handleShowSolution = () => {
    setShowSolutionDialog(true);
  };

  const handleConfirmShowSolution = () => {
    setSolutionRevealed(true);
    setShowSolutionDialog(false);
    toast({
      title: "Solution revealed",
      description: "Take your time to understand the approach and implementation.",
    });
  };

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

  if (isLoadingProblem) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading problem...</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Problem not found</h2>
          <Link to="/problems">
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
            to="/problems" 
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
                    <TabsTrigger value="solution" className="gap-2 data-[state=active]:bg-secondary">
                      {solutionRevealed ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                      Solution
                      {isGeneratingSolution && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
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
                      {isGeneratingSteps ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-4">
                          <div className="relative">
                            <Brain className="h-12 w-12 text-primary animate-pulse" />
                            <Sparkles className="h-4 w-4 text-accent absolute -top-1 -right-1 animate-bounce" />
                          </div>
                          <div className="text-center">
                            <h3 className="font-medium text-foreground mb-1">Analyzing Problem...</h3>
                            <p className="text-sm text-muted-foreground">
                              AI is generating personalized steps for this problem
                            </p>
                          </div>
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                      ) : (
                        <>
                          {/* Simple Explanation Box */}
                          {simpleExplanation && (
                            <div className="p-4 rounded-lg bg-accent/10 border border-accent/20 mb-4">
                              <div className="flex items-start gap-3">
                                <div className="h-8 w-8 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
                                  <Lightbulb className="h-4 w-4 text-accent" />
                                </div>
                                <div>
                                  <h4 className="font-medium text-accent mb-1">What this problem is asking</h4>
                                  <p className="text-sm text-muted-foreground">{simpleExplanation}</p>
                                </div>
                              </div>
                            </div>
                          )}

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
                        </>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="solution" className="flex-1 m-0 overflow-hidden">
                  <ScrollArea className="h-full">
                    <div className="p-4">
                      {!isGeminiConfigured() ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                          <Lock className="h-12 w-12 text-muted-foreground" />
                          <div>
                            <h3 className="font-medium text-foreground mb-2">Gemini API Not Configured</h3>
                            <p className="text-sm text-muted-foreground max-w-md">
                              To enable AI-generated solutions, please add your Google Gemini API key to the .env file.
                            </p>
                          </div>
                        </div>
                      ) : isGeneratingSolution ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-4">
                          <div className="relative">
                            <Brain className="h-12 w-12 text-primary animate-pulse" />
                            <Sparkles className="h-4 w-4 text-accent absolute -top-1 -right-1 animate-bounce" />
                          </div>
                          <div className="text-center">
                            <h3 className="font-medium text-foreground mb-1">Generating Solution...</h3>
                            <p className="text-sm text-muted-foreground">
                              Google Gemini is creating a complete solution with explanation
                            </p>
                          </div>
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                      ) : !solutionRevealed ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-6 text-center">
                          <div className="h-20 w-20 rounded-full bg-yellow-500/20 flex items-center justify-center">
                            <Lock className="h-10 w-10 text-yellow-500" />
                          </div>
                          <div className="max-w-md">
                            <h3 className="font-semibold text-xl text-foreground mb-2">Solution Available</h3>
                            <p className="text-muted-foreground mb-6">
                              The complete solution has been generated by Google Gemini AI. 
                              Click the button below to reveal it.
                            </p>
                            <Button
                              onClick={handleShowSolution}
                              size="lg"
                              className="gap-2"
                              disabled={!generatedSolution}
                            >
                              <Eye className="h-4 w-4" />
                              Show Solution
                            </Button>
                          </div>
                          <div className="bg-accent/50 p-4 rounded-lg max-w-md">
                            <p className="text-sm text-muted-foreground">
                              💡 <strong>Tip:</strong> Try working through the guided steps first! 
                              You'll learn more by attempting the problem before viewing the solution.
                            </p>
                          </div>
                        </div>
                      ) : generatedSolution ? (
                        <SolutionViewer solution={generatedSolution} />
                      ) : (
                        <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                          <p className="text-muted-foreground">Solution not available</p>
                        </div>
                      )}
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

      {/* Solution Confirmation Dialog */}
      <SolutionConfirmationDialog
        open={showSolutionDialog}
        onOpenChange={setShowSolutionDialog}
        onConfirm={handleConfirmShowSolution}
      />
    </div>
  );
}
