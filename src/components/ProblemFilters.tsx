import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Search, X, Filter } from 'lucide-react';
import { allTags } from '@/data/mockProblems';
import { useState } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface ProblemFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  ratingRange: [number, number];
  onRatingChange: (range: [number, number]) => void;
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
}

export function ProblemFilters({
  searchQuery,
  onSearchChange,
  ratingRange,
  onRatingChange,
  selectedTags,
  onTagsChange,
}: ProblemFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter((t) => t !== tag));
    } else {
      onTagsChange([...selectedTags, tag]);
    }
  };

  const clearFilters = () => {
    onSearchChange('');
    onRatingChange([800, 3500]);
    onTagsChange([]);
  };

  const hasActiveFilters = searchQuery || ratingRange[0] !== 800 || ratingRange[1] !== 3500 || selectedTags.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search problems..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 bg-card border-border"
          />
        </div>
        
        <Button
          variant={showFilters ? 'secondary' : 'outline'}
          onClick={() => setShowFilters(!showFilters)}
          className="gap-2"
        >
          <Filter className="h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span className="h-2 w-2 rounded-full bg-primary" />
          )}
        </Button>

        {hasActiveFilters && (
          <Button variant="ghost" onClick={clearFilters} size="icon">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <Collapsible open={showFilters} onOpenChange={setShowFilters}>
        <CollapsibleContent className="space-y-6 pt-4 animate-slide-up">
          {/* Rating Range */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Rating Range</label>
              <span className="text-sm text-muted-foreground">
                {ratingRange[0]} - {ratingRange[1]}
              </span>
            </div>
            <Slider
              value={ratingRange}
              onValueChange={(value) => onRatingChange(value as [number, number])}
              min={800}
              max={3500}
              step={100}
              className="py-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>800</span>
              <span>1600</span>
              <span>2400</span>
              <span>3500</span>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Tags</label>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`tag-chip transition-all ${
                    selectedTags.includes(tag)
                      ? 'bg-primary/20 text-primary border border-primary/30'
                      : ''
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
