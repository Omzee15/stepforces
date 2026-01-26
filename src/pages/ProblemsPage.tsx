import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { ProblemFilters } from '@/components/ProblemFilters';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getDifficulty, type Problem, type Sample } from '@/types/problem';
import { ArrowUpDown, ChevronLeft, ChevronRight, Code2, ExternalLink } from 'lucide-react';

type SortField = 'name' | 'rating' | 'solved_count' | 'contest_id';
type SortOrder = 'asc' | 'desc';

export default function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingRange, setRatingRange] = useState<[number, number]>([800, 3500]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>('rating');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    const fetchProblems = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('problems')
          .select('*')
          .order('rating', { ascending: true });

        if (error) throw error;

        // Transform the data to match our Problem type
        const transformedProblems: Problem[] = (data || []).map((p) => ({
          id: p.id,
          contest_id: p.contest_id,
          index: p.index,
          name: p.name,
          rating: p.rating,
          tags: p.tags || [],
          statement: p.statement,
          input_spec: p.input_spec,
          output_spec: p.output_spec,
          samples: (p.samples as unknown as Sample[]) || [],
          time_limit: p.time_limit,
          memory_limit: p.memory_limit,
          solved_count: p.solved_count || 0,
          created_at: p.created_at,
          updated_at: p.updated_at,
        }));

        setProblems(transformedProblems);
      } catch (error) {
        console.error('Failed to fetch problems:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProblems();
  }, []);

  const filteredAndSortedProblems = useMemo(() => {
    let result = problems.filter((problem) => {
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

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'rating':
          comparison = (a.rating || 0) - (b.rating || 0);
          break;
        case 'solved_count':
          comparison = a.solved_count - b.solved_count;
          break;
        case 'contest_id':
          comparison = a.contest_id - b.contest_id;
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [problems, searchQuery, ratingRange, selectedTags, sortField, sortOrder]);

  const paginatedProblems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedProblems.slice(start, start + itemsPerPage);
  }, [filteredAndSortedProblems, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedProblems.length / itemsPerPage);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getDifficultyBadge = (rating: number | null) => {
    const difficulty = getDifficulty(rating);
    const styles = {
      easy: 'bg-easy/10 text-easy border-easy/20',
      medium: 'bg-medium/10 text-medium border-medium/20',
      hard: 'bg-hard/10 text-hard border-hard/20',
    };
    return (
      <Badge variant="outline" className={styles[difficulty]}>
        {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">Problem Library</h1>
          <p className="text-muted-foreground">
            Browse and solve Codeforces problems with AI-guided step-by-step learning
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <ProblemFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            ratingRange={ratingRange}
            onRatingChange={setRatingRange}
            selectedTags={selectedTags}
            onTagsChange={setSelectedTags}
          />
        </div>

        {/* Sort Controls */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-muted-foreground">
            Showing {paginatedProblems.length} of {filteredAndSortedProblems.length} problems
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
              <SelectTrigger className="w-[140px] bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="rating">Rating</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="solved_count">Solved Count</SelectItem>
                <SelectItem value="contest_id">Contest ID</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            >
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Problems Table */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                <TableHead className="w-[100px]">
                  <button 
                    onClick={() => toggleSort('contest_id')}
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    ID
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead>
                  <button 
                    onClick={() => toggleSort('name')}
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    Problem Name
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead className="w-[100px]">
                  <button 
                    onClick={() => toggleSort('rating')}
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    Rating
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
                <TableHead className="w-[100px]">Difficulty</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead className="w-[100px] text-right">
                  <button 
                    onClick={() => toggleSort('solved_count')}
                    className="flex items-center gap-1 hover:text-foreground transition-colors ml-auto"
                  >
                    Solved
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i} className="border-border">
                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : paginatedProblems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-16">
                    <div className="flex flex-col items-center gap-2">
                      <Code2 className="h-10 w-10 text-muted-foreground" />
                      <p className="text-muted-foreground">No problems found</p>
                      <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProblems.map((problem) => (
                  <TableRow 
                    key={problem.id} 
                    className="border-border hover:bg-secondary/50 transition-colors"
                  >
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {problem.contest_id}{problem.index}
                    </TableCell>
                    <TableCell>
                      <Link 
                        to={`/problem/${problem.id}`}
                        className="font-medium text-foreground hover:text-primary transition-colors flex items-center gap-2"
                      >
                        {problem.name}
                        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100" />
                      </Link>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {problem.rating || '-'}
                    </TableCell>
                    <TableCell>
                      {getDifficultyBadge(problem.rating)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {problem.tags.slice(0, 3).map((tag, i) => (
                          <Badge 
                            key={i} 
                            variant="secondary" 
                            className="text-xs bg-secondary/50"
                          >
                            {tag}
                          </Badge>
                        ))}
                        {problem.tags.length > 3 && (
                          <Badge variant="secondary" className="text-xs bg-secondary/50">
                            +{problem.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-muted-foreground">
                      {problem.solved_count.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? 'default' : 'outline'}
                    size="sm"
                    className="w-8"
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
