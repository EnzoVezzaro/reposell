import { promises as fs } from 'node:fs';
import path from 'node:path';
import { detectGitInfo } from '../utils/git.js';
import { parseDeveloperProfile, renderDeveloperProfile, type DeveloperProfile } from '../domain/protocol/developer-profile.js';

const configPath = (cwd: string) => path.join(cwd, '.reposell', 'profile.json');
export async function initDeveloperProfile(cwd: string): Promise<string> {
  const git = await detectGitInfo(cwd, 'github');
  const profile: DeveloperProfile = { version: 1, name: git.owner === 'unknown' ? git.repo : git.owner, bio: '', links: [], repositories: [], offers: [] };
  const target = configPath(cwd);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, JSON.stringify(profile, null, 2) + '\n', { flag: 'wx' });
  return target;
}
export async function loadDeveloperProfile(cwd: string): Promise<DeveloperProfile | undefined> {
  let raw: string;
  try { raw = await fs.readFile(configPath(cwd), 'utf8'); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined; throw error; }
  return parseDeveloperProfile(JSON.parse(raw));
}
export async function developerProfileFiles(cwd: string, repository: string): Promise<Record<string, string>> {
  const profile = await loadDeveloperProfile(cwd);
  if (!profile) return {};
  return {
    'profile/index.json': JSON.stringify({ ...profile, repository }, null, 2) + '\n',
    'profile/index.html': renderDeveloperProfile(profile),
  };
}
