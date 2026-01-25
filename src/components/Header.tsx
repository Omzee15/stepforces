import { Link } from 'react-router-dom';
import { Code2, Sparkles } from 'lucide-react';

export function Header() {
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
            to="/" 
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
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
