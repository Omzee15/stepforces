export interface Problem {
  id: string;
  contest_id: number;
  index: string;
  name: string;
  rating: number | null;
  tags: string[];
  statement: string | null;
  input_spec: string | null;
  output_spec: string | null;
  samples: Sample[];
  time_limit: string | null;
  memory_limit: string | null;
  solved_count: number;
  created_at: string;
  updated_at: string;
  generatedSolution?: GeneratedSolution | null;
}

export interface GeneratedSolution {
  code: string;
  explanation: string;
  approach: string;
  complexity: {
    time: string;
    space: string;
  };
}

export interface Sample {
  input: string;
  output: string;
}

export interface ProblemStep {
  id: string;
  problem_id: string;
  step_number: number;
  title: string;
  explanation: string | null;
  guiding_question: string | null;
  hint: string | null;
  created_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  problem_id: string;
  step_number: number;
  code_snippet: string;
  completed: boolean;
  feedback: string | null;
  created_at: string;
  updated_at: string;
}

export interface StepEvaluation {
  correct: boolean;
  message: string;
  hint?: string;
}

export interface SolutionReview {
  approachCorrect: boolean;
  timeComplexity: string;
  spaceComplexity: string;
  weaknesses: string[];
  edgeCases: string[];
  improvements: string[];
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export function getDifficulty(rating: number | null): Difficulty {
  if (!rating) return 'medium';
  if (rating <= 1200) return 'easy';
  if (rating <= 1800) return 'medium';
  return 'hard';
}
