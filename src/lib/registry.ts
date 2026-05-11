import * as https from 'https';
import { SearchResult } from '../types';

const GITHUB_API_BASE = 'api.github.com';

/**
 * Search GitHub for skills using the topic filter
 */
export async function searchSkills(query: string, limit = 20): Promise<SearchResult[]> {
  const q = encodeURIComponent(`${query} topic:agent-skill`);
  const url = `https://${GITHUB_API_BASE}/search/repositories?q=${q}&per_page=${limit}&sort=stars&order=desc`;
  
  const data = await fetchJSON(url);
  
  if (!data.items) {
    return [];
  }
  
  return data.items.map((repo: any) => ({
    name: repo.name,
    description: repo.description || '',
    author: repo.owner.login,
    stars: repo.stargazers_count,
    tags: repo.topics || [],
    url: repo.html_url
  }));
}

/**
 * Get skill details from a GitHub repo
 */
export async function getSkillDetails(owner: string, repo: string): Promise<any> {
  const url = `https://${GITHUB_API_BASE}/repos/${owner}/${repo}`;
  return fetchJSON(url);
}

/**
 * Get skill manifest from a GitHub repo
 */
export async function getManifest(owner: string, repo: string): Promise<any> {
  const url = `https://${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/skill.json`;
  const data = await fetchJSON(url);
  
  if (data.encoding === 'base64' && data.content) {
    const content = Buffer.from(data.content, 'base64').toString('utf-8');
    return JSON.parse(content);
  }
  
  throw new Error('Could not decode skill manifest');
}

/**
 * Fetch JSON from a URL using Node.js https
 */
function fetchJSON(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    
    const options = {
      hostname: urlObj.hostname,
      port: 443,
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: {
        'User-Agent': 'agent-skills-registry-cli',
        'Accept': 'application/vnd.github.v3+json'
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          reject(new Error(`Failed to parse JSON from ${url}`));
        }
      });
    });
    
    req.on('error', reject);
    req.end();
  });
}

/**
 * Get repository owner and name from URL or name
 */
export function parseRepoName(nameOrUrl: string): { owner: string; repo: string } {
  // Handle full GitHub URLs
  if (nameOrUrl.includes('github.com')) {
    const match = nameOrUrl.match(/github\.com\/([^\/]+)\/([^\/\s]+)/);
    if (match) {
      return { owner: match[1], repo: match[2].replace('.git', '') };
    }
  }
  
  // Handle "owner/repo" format
  if (nameOrUrl.includes('/')) {
    const parts = nameOrUrl.split('/');
    return { owner: parts[0], repo: parts[1] };
  }
  
  throw new Error(`Invalid repository name: ${nameOrUrl}`);
}