import React, { useMemo } from 'react';
import { useRoute, Link } from 'wouter';
import { motion } from 'framer-motion';
import { Star, GitFork, AlertCircle, Eye, GitBranch, Terminal, Link as LinkIcon, Activity, ExternalLink, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import { useGithubRepo, useRepoLanguages, useRepoContributors, useRepoReadme } from '@/lib/github';

const COLORS = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)', 'var(--color-chart-5)'];

export default function RepoDetail() {
  const [, params] = useRoute('/repo/:owner/:repo');
  const owner = params?.owner || '';
  const repoName = params?.repo || '';

  const { data: repo, isLoading: repoLoading, error: repoError } = useGithubRepo(owner, repoName);
  const { data: languagesMap } = useRepoLanguages(owner, repoName);
  const { data: contributors } = useRepoContributors(owner, repoName);
  const { data: readme } = useRepoReadme(owner, repoName);

  const languageData = useMemo(() => {
    if (!languagesMap) return [];
    const totalBytes = Object.values(languagesMap).reduce((a, b) => a + b, 0);
    return Object.entries(languagesMap)
      .map(([name, bytes]) => ({
        name,
        bytes,
        percent: ((bytes / totalBytes) * 100).toFixed(1)
      }))
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 5); // top 5
  }, [languagesMap]);

  const decodedReadme = useMemo(() => {
    if (!readme?.content) return null;
    try {
      // GitHub API returns base64 encoded readme, sometimes with newlines
      return decodeURIComponent(escape(window.atob(readme.content.replace(/\n/g, ''))));
    } catch (e) {
      return 'Failed to decode README content.';
    }
  }, [readme]);

  if (repoError) {
    const isRateLimited = (repoError as Error).message === 'RATE_LIMIT';
    return (
      <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
        <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4">
          {isRateLimited ? 'API Rate Limit Reached' : 'Repository Not Found'}
        </h1>
        <p className="text-muted-foreground mb-8">
          {isRateLimited 
            ? "GitHub's API limit has been reached. Please wait a minute and try again."
            : `We couldn't find "${owner}/${repoName}". It may be private or deleted.`}
        </p>
        <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors">
          Return to Search
        </Link>
      </div>
    );
  }

  if (repoLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl animate-pulse space-y-8">
        <div className="h-32 bg-card rounded-xl border border-border" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-card rounded-xl border border-border" />)}
        </div>
        <div className="h-96 bg-card rounded-xl border border-border" />
      </div>
    );
  }

  if (!repo) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto px-4 py-8 max-w-6xl space-y-8"
    >
      {/* Header */}
      <div className="bg-card border border-border rounded-xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Terminal className="w-64 h-64" />
        </div>
        
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center relative z-10">
          <Link href={`/user/${repo.owner.login}`}>
            <img 
              src={repo.owner.avatar_url} 
              alt={repo.owner.login} 
              className="w-20 h-20 rounded-xl ring-2 ring-primary/20 hover:ring-primary transition-all cursor-pointer bg-muted"
            />
          </Link>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <Link href={`/user/${repo.owner.login}`} className="text-xl text-muted-foreground hover:text-primary transition-colors">
                {repo.owner.login}
              </Link>
              <span className="text-2xl text-muted-foreground">/</span>
              <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">
                {repo.name}
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-3xl">
              {repo.description || 'No description provided.'}
            </p>
            
            <div className="flex flex-wrap items-center gap-4 mt-6 text-sm font-mono">
              <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors">
                <ExternalLink className="w-4 h-4" /> View on GitHub
              </a>
              {repo.homepage && (
                <a href={repo.homepage.startsWith('http') ? repo.homepage : `https://${repo.homepage}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:border-primary transition-colors">
                  <LinkIcon className="w-4 h-4" /> Website
                </a>
              )}
            </div>
          </div>
        </div>

        {repo.topics && repo.topics.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-border/50">
            {repo.topics.map(topic => (
              <span key={topic} className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs font-mono border border-border/50">
                {topic}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Stars', value: repo.stargazers_count, icon: Star, color: 'text-chart-4' },
          { label: 'Forks', value: repo.forks_count, icon: GitFork, color: 'text-chart-2' },
          { label: 'Watchers', value: repo.watchers_count, icon: Eye, color: 'text-chart-1' },
          { label: 'Issues', value: repo.open_issues_count, icon: AlertCircle, color: 'text-chart-5' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-xl p-6 flex flex-col items-center justify-center text-center"
          >
            <stat.icon className={`w-8 h-8 mb-3 opacity-80 ${stat.color}`} />
            <div className="text-3xl font-bold font-mono">{stat.value.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground uppercase tracking-wider mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Readme */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-card border border-border rounded-xl overflow-hidden flex flex-col">
            <div className="bg-muted/50 border-b border-border px-6 py-4 flex items-center justify-between font-mono text-sm">
              <span className="flex items-center gap-2 font-bold text-foreground">
                <BookOpen className="w-5 h-5 text-primary" /> README.md
              </span>
              <span className="flex items-center gap-2 text-muted-foreground">
                <GitBranch className="w-4 h-4" /> {repo.default_branch}
              </span>
            </div>
            <div className="p-6 md:p-8 overflow-x-auto">
              {decodedReadme ? (
                <div className="prose prose-invert max-w-none font-sans">
                  {/* Since we might not have react-markdown installed in standard dependencies based on package.json, 
                      we will render it inside a pre tag for safety and formatting if simple text, 
                      or just let it flow. Actually, markdown needs a parser. I'll use a styled block. */}
                  <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed bg-transparent p-0 m-0 text-foreground">
                    {decodedReadme}
                  </pre>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-12 font-mono">
                  No README found for this repository.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Languages & Contributors */}
        <div className="lg:col-span-1 space-y-8">
          {/* Languages Chart */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-bold font-mono border-b border-border pb-3 mb-6 flex items-center gap-2">
              <Terminal className="w-5 h-5 text-primary" /> Codebase Matrix
            </h3>
            {languageData.length > 0 ? (
              <div className="space-y-6">
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={languageData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" hide />
                      <RechartsTooltip 
                        cursor={{fill: 'transparent'}}
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-card border border-border p-3 rounded-lg shadow-xl font-mono text-sm">
                                <p className="font-bold text-foreground">{payload[0].payload.name}</p>
                                <p className="text-muted-foreground">{payload[0].payload.percent}%</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="bytes" radius={[0, 4, 4, 0]}>
                        {languageData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {languageData.map((lang, i) => (
                    <div key={lang.name} className="flex items-center justify-between font-mono text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-foreground">{lang.name}</span>
                      </div>
                      <span className="text-muted-foreground">{lang.percent}%</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8 font-mono text-sm">
                No language data available.
              </div>
            )}
          </div>

          {/* Contributors */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-bold font-mono border-b border-border pb-3 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Top Contributors
            </h3>
            {contributors && contributors.length > 0 ? (
              <div className="space-y-4">
                {contributors.map((contributor, i) => (
                  <motion.div 
                    key={contributor.login}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg transition-colors"
                  >
                    <Link href={`/user/${contributor.login}`}>
                      <img src={contributor.avatar_url} alt={contributor.login} className="w-10 h-10 rounded-full ring-2 ring-transparent hover:ring-primary transition-all cursor-pointer" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/user/${contributor.login}`} className="font-semibold text-sm truncate hover:text-primary transition-colors block">
                        {contributor.login}
                      </Link>
                      <div className="text-xs text-muted-foreground font-mono">
                        {contributor.contributions} commits
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8 font-mono text-sm">
                No contributor data available.
              </div>
            )}
          </div>

        </div>
      </div>
    </motion.div>
  );
}

// Dummy icon to avoid errors in mapping
function BookOpen(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
}
