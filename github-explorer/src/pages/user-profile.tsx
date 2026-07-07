import React, { useMemo } from 'react';
import { useRoute, Link } from 'wouter';
import { motion } from 'framer-motion';
import { MapPin, Link as LinkIcon, Building2, Users, Star, GitFork, BookOpen, AlertCircle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { useGithubUser, useUserRepos } from '@/lib/github';

const COLORS = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)', 'var(--color-chart-5)'];

export default function UserProfile() {
  const [, params] = useRoute('/user/:username');
  const username = params?.username || '';

  const { data: user, isLoading: userLoading, error: userError } = useGithubUser(username);
  const { data: repos, isLoading: reposLoading } = useUserRepos(username);

  const languageStats = useMemo(() => {
    if (!repos) return [];
    const counts: Record<string, number> = {};
    repos.forEach(repo => {
      if (repo.language) {
        counts[repo.language] = (counts[repo.language] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [repos]);

  if (userError) {
    const isRateLimited = (userError as Error).message === 'RATE_LIMIT';
    return (
      <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
        <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4">
          {isRateLimited ? 'API Rate Limit Reached' : 'User Not Found'}
        </h1>
        <p className="text-muted-foreground mb-8">
          {isRateLimited 
            ? "GitHub's API limit has been reached. Please wait a minute and try again."
            : `We couldn't find a user named "${username}". They might have changed their username or deleted their account.`}
        </p>
        <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors">
          Return to Search
        </Link>
      </div>
    );
  }

  if (userLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="animate-pulse space-y-8">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-card border border-border" />
            <div className="flex-1 space-y-4 py-4">
              <div className="h-8 bg-card rounded w-1/3" />
              <div className="h-4 bg-card rounded w-1/4" />
              <div className="h-16 bg-card rounded w-2/3 mt-4" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto px-4 py-8 max-w-5xl space-y-12"
    >
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row gap-8 items-start relative">
        <motion.img 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          src={user.avatar_url} 
          alt={user.name || user.login} 
          className="w-32 h-32 md:w-48 md:h-48 rounded-full ring-4 ring-card bg-card object-cover"
        />
        <div className="flex-1 space-y-4">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">{user.name || user.login}</h1>
            <p className="text-xl text-primary font-mono mt-1">@{user.login}</p>
          </div>
          
          {user.bio && (
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
              {user.bio}
            </p>
          )}

          <div className="flex flex-wrap gap-4 text-sm font-mono text-muted-foreground pt-2">
            {user.location && (
              <div className="flex items-center gap-1.5 bg-card px-3 py-1.5 rounded-md border border-border">
                <MapPin className="w-4 h-4" /> {user.location}
              </div>
            )}
            {user.company && (
              <div className="flex items-center gap-1.5 bg-card px-3 py-1.5 rounded-md border border-border">
                <Building2 className="w-4 h-4" /> {user.company}
              </div>
            )}
            {user.blog && (
              <a href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-card px-3 py-1.5 rounded-md border border-border hover:border-primary hover:text-primary transition-colors">
                <LinkIcon className="w-4 h-4" /> Website
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Public Repos', value: user.public_repos, icon: BookOpen },
          { label: 'Followers', value: user.followers, icon: Users },
          { label: 'Following', value: user.following, icon: Users },
          { label: 'Public Gists', value: user.public_gists, icon: GitFork },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-xl p-5 flex flex-col items-center text-center justify-center relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <stat.icon className="w-6 h-6 text-primary mb-2 opacity-80" />
            <div className="text-3xl font-bold font-mono">{stat.value.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Language Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 h-[400px] flex flex-col">
            <h3 className="font-bold font-mono border-b border-border pb-3 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              Language Distribution
            </h3>
            {reposLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="w-40 h-40 border-4 border-border border-t-primary rounded-full animate-spin" />
              </div>
            ) : languageStats.length > 0 ? (
              <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={languageStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {languageStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {languageStats.map((stat, i) => (
                    <div key={stat.name} className="flex items-center gap-2 text-xs font-mono">
                      <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="truncate">{stat.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm font-mono">
                No language data available.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Repositories */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xl font-bold font-mono border-b border-border pb-3">Top Repositories</h3>
          {reposLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-28 bg-card border border-border rounded-xl animate-pulse" />
              ))}
            </div>
          ) : repos && repos.length > 0 ? (
            <div className="space-y-4">
              {repos.slice(0, 10).map((repo, i) => (
                <motion.div
                  key={repo.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link 
                    href={`/repo/${repo.owner.login}/${repo.name}`}
                    className="block bg-card border border-border hover:border-primary/50 hover:bg-card/80 p-5 rounded-xl transition-all group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-lg text-primary group-hover:underline truncate pr-4">
                        {repo.name}
                      </h4>
                      <div className="flex items-center gap-3 text-sm font-mono shrink-0">
                        <span className="flex items-center gap-1 text-chart-4">
                          <Star className="w-4 h-4 fill-current" /> {repo.stargazers_count}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <GitFork className="w-4 h-4" /> {repo.forks_count}
                        </span>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {repo.description || 'No description provided.'}
                    </p>
                    <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                      <div className="flex items-center gap-2">
                        {repo.language && (
                          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            <span className="w-2 h-2 rounded-full bg-primary" />
                            {repo.language}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-muted">
                          Updated {new Date(repo.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground font-mono">
              This user hasn't created any public repositories yet.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
