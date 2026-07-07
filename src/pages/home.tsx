import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Users, GitBranch, Star, ChevronRight, Activity, AlertCircle } from 'lucide-react';
import { useSearchUsers, useSearchRepos, useTrendingRepos } from '@/lib/github';

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState('');
  const [searchMode, setSearchMode] = useState<'users' | 'repos'>('users');
  const debouncedQuery = useDebounce(query, 300);

  const { data: usersData, isLoading: usersLoading, error: usersError } = useSearchUsers(searchMode === 'users' ? debouncedQuery : '');
  const { data: reposData, isLoading: reposLoading, error: reposError } = useSearchRepos(searchMode === 'repos' ? debouncedQuery : '');
  const { data: trendingData, isLoading: trendingLoading } = useTrendingRepos();

  const isSearching = debouncedQuery.length >= 2;
  const error = searchMode === 'users' ? usersError : reposError;
  const isRateLimited = error?.message === 'RATE_LIMIT';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="container mx-auto px-4 py-12 flex-1 flex flex-col"
    >
      <div className="max-w-3xl mx-auto w-full space-y-8">
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Explore the <span className="text-primary">Universe</span>
          </h1>
          <p className="text-muted-foreground text-lg font-mono">
            Search users, analyze repositories, discover trends.
          </p>
        </div>

        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-chart-2/50 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
          <div className="relative flex items-center bg-card border border-border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary shadow-xl">
            <Search className="w-6 h-6 text-muted-foreground ml-4" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${searchMode === 'users' ? 'GitHub users...' : 'repositories...'}`}
              className="w-full bg-transparent border-none outline-none px-4 py-4 text-lg font-mono placeholder:text-muted-foreground/50"
              autoFocus
            />
          </div>
        </div>

        <div className="flex justify-center gap-4 font-mono text-sm">
          <button
            onClick={() => setSearchMode('users')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
              searchMode === 'users' 
                ? 'bg-primary/10 border-primary text-primary' 
                : 'border-border text-muted-foreground hover:border-muted-foreground'
            }`}
          >
            <Users className="w-4 h-4" /> Users
          </button>
          <button
            onClick={() => setSearchMode('repos')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
              searchMode === 'repos' 
                ? 'bg-primary/10 border-primary text-primary' 
                : 'border-border text-muted-foreground hover:border-muted-foreground'
            }`}
          >
            <GitBranch className="w-4 h-4" /> Repositories
          </button>
        </div>

        {isRateLimited && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-start gap-3 text-destructive-foreground">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-destructive" />
            <div>
              <h3 className="font-semibold text-destructive">API Rate Limit Reached</h3>
              <p className="text-sm opacity-90">GitHub's unauthenticated API allows 60 requests per hour. Please wait a minute before trying again.</p>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {isSearching ? (
            <motion.div
              key="search-results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-bold font-mono border-b border-border pb-2 flex items-center justify-between">
                <span>Search Results</span>
                <span className="text-sm font-normal text-muted-foreground">
                  {searchMode === 'users' 
                    ? (usersData?.total_count ?? 0) 
                    : (reposData?.total_count ?? 0)} matches
                </span>
              </h2>

              {(searchMode === 'users' ? usersLoading : reposLoading) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-24 bg-card border border-border rounded-lg animate-pulse" />
                  ))}
                </div>
              )}

              {searchMode === 'users' && usersData?.items && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {usersData.items.map((user, i) => (
                    <motion.div
                      key={user.login}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link href={`/user/${user.login}`} className="block h-full bg-card border border-border hover:border-primary/50 hover:bg-card/80 rounded-lg p-4 transition-all hover:scale-[1.02]">
                        <div className="flex items-center gap-4">
                          <img src={user.avatar_url} alt={user.login} className="w-12 h-12 rounded-full ring-2 ring-border" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold truncate">{user.login}</h3>
                            <p className="text-sm text-muted-foreground truncate">View profile</p>
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}

              {searchMode === 'repos' && reposData?.items && (
                <div className="grid grid-cols-1 gap-4">
                  {reposData.items.map((repo, i) => (
                    <motion.div
                      key={repo.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link href={`/repo/${repo.owner.login}/${repo.name}`} className="block border border-border bg-card hover:border-primary/50 rounded-lg p-4 transition-all hover:shadow-lg hover:shadow-primary/5">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold font-mono text-primary group-hover:underline">
                              {repo.full_name}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {repo.description || "No description provided."}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-4 text-xs font-mono text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-chart-4" />
                            {repo.stargazers_count.toLocaleString()}
                          </div>
                          {repo.language && (
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 rounded-full bg-primary" />
                              {repo.language}
                            </div>
                          )}
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="trending"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 pt-8"
            >
              <div className="flex items-center gap-2 text-xl font-bold font-mono border-b border-border pb-2">
                <Activity className="w-5 h-5 text-primary" />
                Trending Elite
              </div>

              {trendingLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-32 bg-card border border-border rounded-lg animate-pulse" />
                  ))}
                </div>
              )}

              {trendingData?.items && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {trendingData.items.map((repo, i) => (
                    <motion.div
                      key={repo.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link href={`/repo/${repo.owner.login}/${repo.name}`} className="block h-full bg-card border border-border hover:border-primary hover:-translate-y-1 rounded-lg p-5 transition-all shadow-sm hover:shadow-xl hover:shadow-primary/10">
                        <div className="flex flex-col h-full">
                          <div className="flex items-start gap-3 mb-2">
                            <img src={repo.owner.avatar_url} alt={repo.owner.login} className="w-8 h-8 rounded-md bg-muted" />
                            <div>
                              <h3 className="font-bold text-lg leading-tight truncate">{repo.name}</h3>
                              <p className="text-xs font-mono text-muted-foreground">{repo.owner.login}</p>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground flex-1 line-clamp-2 my-3">
                            {repo.description || "No description provided."}
                          </p>
                          <div className="flex items-center justify-between text-xs font-mono pt-3 border-t border-border/50">
                            <div className="flex items-center gap-1 text-chart-4 font-semibold">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              {repo.stargazers_count.toLocaleString()}
                            </div>
                            {repo.language && (
                              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                                {repo.language}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
