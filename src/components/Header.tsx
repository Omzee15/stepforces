import { Link, useLocation } from 'react-router-dom';
import { Code2, Sparkles, Library } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Header() {
  const location = useLocation();
  
  return (
    <header className="sticky top-0 z-50 glass-panel border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Code2 className="h-5 w-5 text-primary" />
            </div>
            <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-accent animate-pulse-subtle" />
          </div>
          <div>
            <h1 className="font-semibold text-lg gradient-text">StepForces</h1>
            <p className="text-[10px] text-muted-foreground -mt-0.5">Guided Problem Solving</p>
          </div>
        </Link>
        
        <nav className="flex items-center gap-6">
          <Link 
            to="/problems" 
            className={cn(
              "flex items-center gap-2 text-sm transition-colors",
              location.pathname === '/problems' 
                ? "text-primary font-medium" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Library className="h-4 w-4" />
            Problems
          </Link>
          <a 
            href="https://codeforces.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Codeforces ↗
          </a>
        </nav>
      </div>
    </header>
  );
}
