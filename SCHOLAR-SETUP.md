# Google Scholar publications
The homepage and publications page display the five highest-cited Google Scholar articles, retrieved through SerpApi (default author article order is by citations). No API key is served by the website.

1. Create or rotate your SerpApi API key.
2. Add the new key as a repository Actions secret named SERPAPI_KEY (Settings → Secrets and variables → Actions).
3. Open Actions → Refresh Google Scholar publications → Run workflow, select main and run.
4. Confirm the workflow succeeds. The public JSON snapshot is read from raw.githubusercontent.com because a push by GITHUB_TOKEN does not trigger a GitHub Pages rebuild. The site's static selected-publication list remains the fallback. On subsequent failures the most recent successful snapshot remains available.

The workflow runs every Monday at 05:23 UTC, can be triggered manually, and requests one API result per run. It needs repository contents write permission. It never saves the key in the repository. No paid service is enabled by this code. Check SerpApi usage and terms independently.
