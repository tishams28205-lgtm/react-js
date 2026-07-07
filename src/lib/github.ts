import { useQuery } from '@tanstack/react-query';

const BASE_URL = 'https://api.github.com';

async function fetchGithub(endpoint: string) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      Accept: 'application/vnd.github.v3+json',
    },
  });

  if (!res.ok) {
    if (res.status === 403 || res.status === 429) {
      throw new Error('RATE_LIMIT');
    }
    if (res.status === 404) {
      throw new Error('NOT_FOUND');
    }
    throw new Error('API_ERROR');
  }

  return res.json();
}

export type GithubUser = {
  login: string;
  name: string;
  avatar_url: string;
  bio: string;
  company: string;
  location: string;
  blog: string;
  public_repos: number;
  followers: number;
  following: number;
  public_gists: number;
  html_url: string;
};

export type GithubRepo = {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  description: string;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  watchers_count: number;
  language: string;
  topics: string[];
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  homepage: string;
};

export type GithubContributor = {
  login: string;
  avatar_url: string;
  contributions: number;
  html_url: string;
};

export type SearchResult<T> = {
  total_count: number;
  items: T[];
};

export type LanguageMap = Record<string, number>;

export function useSearchUsers(query: string) {
  return useQuery<SearchResult<GithubUser>>({
    queryKey: ['github', 'search', 'users', query],
    queryFn: () => fetchGithub(`/search/users?q=${encodeURIComponent(query)}&per_page=8`),
    enabled: query.length >= 2,
    staleTime: 60000,
  });
}

export function useSearchRepos(query: string) {
  return useQuery<SearchResult<GithubRepo>>({
    queryKey: ['github', 'search', 'repos', query],
    queryFn: () => fetchGithub(`/search/repositories?q=${encodeURIComponent(query)}&sort=stars&per_page=8`),
    enabled: query.length >= 2,
    staleTime: 60000,
  });
}

export function useTrendingRepos() {
  return useQuery<SearchResult<GithubRepo>>({
    queryKey: ['github', 'trending', 'repos'],
    queryFn: () => fetchGithub(`/search/repositories?q=stars:>50000&sort=stars&per_page=12`),
    staleTime: 300000, // 5 mins
  });
}

export function useGithubUser(username: string) {
  return useQuery<GithubUser>({
    queryKey: ['github', 'user', username],
    queryFn: () => fetchGithub(`/users/${username}`),
    enabled: !!username,
    staleTime: 60000,
    retry: (failureCount, error: any) => {
      if (error.message === 'NOT_FOUND' || error.message === 'RATE_LIMIT') return false;
      return failureCount < 2;
    }
  });
}

export function useUserRepos(username: string) {
  return useQuery<GithubRepo[]>({
    queryKey: ['github', 'user', username, 'repos'],
    queryFn: () => fetchGithub(`/users/${username}/repos?sort=stars&per_page=30`),
    enabled: !!username,
    staleTime: 60000,
  });
}

export function useGithubRepo(owner: string, repo: string) {
  return useQuery<GithubRepo>({
    queryKey: ['github', 'repo', owner, repo],
    queryFn: () => fetchGithub(`/repos/${owner}/${repo}`),
    enabled: !!owner && !!repo,
    staleTime: 60000,
    retry: (failureCount, error: any) => {
      if (error.message === 'NOT_FOUND' || error.message === 'RATE_LIMIT') return false;
      return failureCount < 2;
    }
  });
}

export function useRepoLanguages(owner: string, repo: string) {
  return useQuery<LanguageMap>({
    queryKey: ['github', 'repo', owner, repo, 'languages'],
    queryFn: () => fetchGithub(`/repos/${owner}/${repo}/languages`),
    enabled: !!owner && !!repo,
    staleTime: 60000,
  });
}

export function useRepoContributors(owner: string, repo: string) {
  return useQuery<GithubContributor[]>({
    queryKey: ['github', 'repo', owner, repo, 'contributors'],
    queryFn: () => fetchGithub(`/repos/${owner}/${repo}/contributors?per_page=10`),
    enabled: !!owner && !!repo,
    staleTime: 60000,
  });
}

export function useRepoReadme(owner: string, repo: string) {
  return useQuery<{ content: string; encoding: string }>({
    queryKey: ['github', 'repo', owner, repo, 'readme'],
    queryFn: () => fetchGithub(`/repos/${owner}/${repo}/readme`),
    enabled: !!owner && !!repo,
    staleTime: 60000,
    retry: false, // Don't retry if no readme
  });
}
