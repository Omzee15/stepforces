import { useState, useMemo } from 'react';
import { Header } from '@/components/Header';
import { ProblemCard } from '@/components/ProblemCard';
import { ProblemFilters } from '@/components/ProblemFilters';
import { mockProblems } from '@/data/mockProblems';
import { Code2, Target, Brain, Sparkles } from 'lucide-react';

export default function Index() {
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingRange, setRatingRange] = useState<[number, number]>([800, 3500]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const filteredProblems = useMemo(() => {
    return mockProblems.filter((problem) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = problem.name.toLowerCase().includes(query);
        const matchesTags = problem.tags.some(tag => tag.toLowerCase().includes(query));
        const matchesId = `${problem.contest_id}${problem.index}`.toLowerCase().includes(query);
        if (!matchesName && !matchesTags && !matchesId) return false;
      }

      // Rating filter
      if (problem.rating) {
        if (problem.rating < ratingRange[0] || problem.rating > ratingRange[1]) return false;
      }

      // Tags filter
      if (selectedTags.length > 0) {
        const hasSelectedTag = selectedTags.some(tag => problem.tags.includes(tag));
        if (!hasSelectedTag) return false;
      }

      return true;
    });
  }, [searchQuery, ratingRange, selectedTags]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm text-primary font-medium">AI-Powered Learning</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">Learn to Think</span>
            <br />
            <span className="text-foreground">Not Just Code</span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Master competitive programming through guided, step-by-step problem solving 
            with AI mentorship at every stage.
          </p>

          <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-primary" />
              <span>Step-by-Step</span>
            </div>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-accent" />
              <span>AI Mentorship</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-success" />
              <span>Logic Focus</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <ProblemFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            ratingRange={ratingRange}
            onRatingChange={setRatingRange}
            selectedTags={selectedTags}
            onTagsChange={setSelectedTags}
          />
        </div>

        {/* Results count */}
        <div className="mb-4 text-sm text-muted-foreground animate-fade-in" style={{ animationDelay: '0.2s' }}>
          Showing {filteredProblems.length} of {mockProblems.length} problems
        </div>

        {/* Problem Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProblems.map((problem, index) => (
            <div 
              key={problem.id} 
              className="animate-slide-up"
              style={{ animationDelay: `${0.1 + index * 0.05}s` }}
            >
              <ProblemCard problem={problem} />
            </div>
          ))}
        </div>

        {/* Empty state */}
        {filteredProblems.length === 0 && (
          <div className="text-center py-16">
            <div className="h-16 w-16 mx-auto rounded-full bg-secondary flex items-center justify-center mb-4">
              <Code2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No problems found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
          </div>
        )}
      </main>
    </div>
  );
}
