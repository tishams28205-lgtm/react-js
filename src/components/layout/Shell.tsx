import React from 'react';
import { Link } from 'wouter';
import { Terminal, Github } from 'lucide-react';

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground dark">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary font-mono font-bold tracking-tight group">
            <Terminal className="w-5 h-5 group-hover:animate-pulse" />
            <span>GIT_EXPLORER</span>
          </Link>
          <div className="flex items-center gap-4">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <footer className="border-t border-border/50 py-6 mt-12 bg-card">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground font-mono">
          <p>SYSTEM.STATUS [ONLINE] // PUBLIC API CONNECTIONS ACTIVE</p>
        </div>
      </footer>
    </div>
  );
}
