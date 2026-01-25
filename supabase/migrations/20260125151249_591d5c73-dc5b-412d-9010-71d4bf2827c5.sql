-- Create problems table for Codeforces problems
CREATE TABLE public.problems (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    contest_id INTEGER NOT NULL,
    index VARCHAR(10) NOT NULL,
    name TEXT NOT NULL,
    rating INTEGER,
    tags TEXT[] DEFAULT '{}',
    statement TEXT,
    input_spec TEXT,
    output_spec TEXT,
    samples JSONB DEFAULT '[]',
    time_limit VARCHAR(50),
    memory_limit VARCHAR(50),
    solved_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(contest_id, index)
);

-- Create user_progress table to track step-by-step progress
CREATE TABLE public.user_progress (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    problem_id UUID REFERENCES public.problems(id) ON DELETE CASCADE NOT NULL,
    step_number INTEGER NOT NULL,
    code_snippet TEXT DEFAULT '',
    completed BOOLEAN DEFAULT false,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, problem_id, step_number)
);

-- Create problem_steps table for AI-generated steps
CREATE TABLE public.problem_steps (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    problem_id UUID REFERENCES public.problems(id) ON DELETE CASCADE NOT NULL,
    step_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    explanation TEXT,
    guiding_question TEXT,
    hint TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(problem_id, step_number)
);

-- Enable Row Level Security
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problem_steps ENABLE ROW LEVEL SECURITY;

-- Problems are readable by everyone
CREATE POLICY "Problems are viewable by everyone" 
ON public.problems 
FOR SELECT 
USING (true);

-- Problem steps are readable by everyone
CREATE POLICY "Problem steps are viewable by everyone" 
ON public.problem_steps 
FOR SELECT 
USING (true);

-- Users can view their own progress
CREATE POLICY "Users can view their own progress" 
ON public.user_progress 
FOR SELECT 
USING (auth.uid() = user_id);

-- Users can create their own progress
CREATE POLICY "Users can create their own progress" 
ON public.user_progress 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Users can update their own progress
CREATE POLICY "Users can update their own progress" 
ON public.user_progress 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_problems_updated_at
BEFORE UPDATE ON public.problems
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_progress_updated_at
BEFORE UPDATE ON public.user_progress
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();