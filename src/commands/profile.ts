import { initDeveloperProfile, loadDeveloperProfile } from '../app/developer-profile-service.js';
export async function profileCommand(cwd: string, action: string | undefined): Promise<string> {
  if (action === 'init') return 'Created ' + await initDeveloperProfile(cwd);
  if (action === 'validate') {
    if (!await loadDeveloperProfile(cwd)) throw new Error('Run reposell profile init first');
    return 'Profile configuration valid';
  }
  throw new Error('Usage: reposell profile <init|validate>; use reposell build to render');
}
