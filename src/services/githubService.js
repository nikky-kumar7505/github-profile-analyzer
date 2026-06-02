const axios = require("axios");

const githubClient = axios.create({
  baseURL: "https://api.github.com",
  headers: {
    Accept: "application/vnd.github+json",
    ...(process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
      : {}),
  },
  timeout: 15000,
});

async function fetchUser(username) {
  const { data } = await githubClient.get(`/users/${encodeURIComponent(username)}`);
  return data;
}

// Fetch repos (first few pages) to compute insights like total stars, top language
async function fetchRepos(username, maxPages = 3, perPage = 100) {
  const repos = [];
  for (let page = 1; page <= maxPages; page++) {
    const { data } = await githubClient.get(
      `/users/${encodeURIComponent(username)}/repos`,
      { params: { per_page: perPage, page, sort: "updated" } }
    );
    repos.push(...data);
    if (data.length < perPage) break;
  }
  return repos;
}

function computeRepoInsights(repos) {
  let totalStars = 0;
  let totalForks = 0;

  const languageCount = new Map();
  let mostStarred = { name: null, stars: 0 };

  for (const r of repos) {
    totalStars += r.stargazers_count || 0;
    totalForks += r.forks_count || 0;

    if (r.language) {
      languageCount.set(r.language, (languageCount.get(r.language) || 0) + 1);
    }

    if ((r.stargazers_count || 0) > mostStarred.stars) {
      mostStarred = { name: r.name, stars: r.stargazers_count || 0 };
    }
  }

  let topLanguage = null;
  let best = 0;
  for (const [lang, count] of languageCount.entries()) {
    if (count > best) {
      best = count;
      topLanguage = lang;
    }
  }

  return {
    totalStars,
    totalForks,
    topLanguage,
    mostStarredRepoName: mostStarred.name,
    mostStarredRepoStars: mostStarred.stars,
  };
}

module.exports = { fetchUser, fetchRepos, computeRepoInsights };