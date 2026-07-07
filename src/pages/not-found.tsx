import React from 'react';
import { Link } from 'wouter';
import { AlertTriangle, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[60vh]">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
        <AlertTriangle className="w-24 h-24 text-primary relative z-10" />
      </div>
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-foreground font-mono">
        404 // NOT_FOUND
      </h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-md">
        The sector you are looking for does not exist in the active coordinate system.
      </p>
      <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20">
        <Home className="w-5 h-5" />
        RETURN TO BASE
      </Link>
    </div>
  );
}
