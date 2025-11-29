// Script to publish project to GitHub
import { getUncachableGitHubClient, getGitHubUser } from '../server/github';

async function publishToGitHub() {
  console.log('Getting GitHub user info...');
  
  try {
    const user = await getGitHubUser();
    console.log(`Authenticated as: ${user.login}`);
    
    const octokit = await getUncachableGitHubClient();
    
    const repoName = 'jobguru-ai';
    const description = 'JOBGURU AI - Career acceleration platform with AI-powered CV creation, gap analysis, interview simulation, and job search';
    
    // Check if repo already exists
    try {
      const { data: existingRepo } = await octokit.repos.get({
        owner: user.login,
        repo: repoName
      });
      console.log(`Repository already exists: ${existingRepo.html_url}`);
      return { repoUrl: existingRepo.html_url, username: user.login };
    } catch (e: any) {
      if (e.status !== 404) {
        throw e;
      }
    }
    
    // Create new repo
    console.log(`Creating repository: ${repoName}...`);
    const { data } = await octokit.repos.createForAuthenticatedUser({
      name: repoName,
      description: description,
      private: false,
      auto_init: false
    });
    
    console.log(`Repository created: ${data.html_url}`);
    return { repoUrl: data.html_url, username: user.login };
    
  } catch (error: any) {
    console.error('Error:', error.message);
    throw error;
  }
}

publishToGitHub()
  .then(result => {
    console.log('\n=== SUCCESS ===');
    console.log(`Repository URL: ${result.repoUrl}`);
    console.log(`\nNext steps to push code:`);
    console.log(`1. git remote add origin https://github.com/${result.username}/jobguru-ai.git`);
    console.log(`2. git push -u origin main`);
  })
  .catch(err => {
    console.error('Failed to publish:', err);
    process.exit(1);
  });
