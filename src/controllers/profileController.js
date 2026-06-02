const { z } = require("zod");
const { fetchUser, fetchRepos, computeRepoInsights } = require("../services/githubService");
const Profile = require("../models/profileModel");

function toMySQLDateTime(d) {
  if (!d) return null;
  const date = new Date(d);
  return date.toISOString().slice(0, 19).replace("T", " ");
}

const analyzeSchema = z.object({
  username: z.string().min(1).max(39),
  refresh: z.boolean().optional().default(false),
});

async function analyzeProfile(req, res, next) {
  try {
    const { username, refresh } = analyzeSchema.parse(req.body);

    // Return cached if exists and refresh=false
    const existing = await Profile.findByUsername(username);
    if (existing && !refresh) {
      return res.json({ source: "cache", data: existing });
    }

    // Fetch from GitHub
    let user;
    try {
      user = await fetchUser(username);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        return res.status(404).json({ error: "GitHub user not found" });
      }
      throw err;
    }

    const repos = await fetchRepos(username);
    const repoInsights = computeRepoInsights(repos);

    const payload = {
      username: user.login,
      name: user.name,
      bio: user.bio,
      company: user.company,
      location: user.location,
      blog: user.blog,
      twitter_username: user.twitter_username,

      profile_url: user.html_url,
      avatar_url: user.avatar_url,

      public_repos: user.public_repos,
      public_gists: user.public_gists,
      followers: user.followers,
      following: user.following,
      github_created_at: toMySQLDateTime(user.created_at),

      total_stars: repoInsights.totalStars,
      total_forks: repoInsights.totalForks,
      top_language: repoInsights.topLanguage,
      most_starred_repo_name: repoInsights.mostStarredRepoName,
      most_starred_repo_stars: repoInsights.mostStarredRepoStars,

      analyzed_at: toMySQLDateTime(new Date()),
    };

    const saved = await Profile.upsertProfile(payload);
    return res.status(201).json({ source: "github", data: saved });
  } catch (err) {
    next(err);
  }
}

async function getAllProfiles(req, res, next) {
  try {
    const rows = await Profile.listAll();
    res.json({ count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
}

async function getSingleProfile(req, res, next) {
  try {
    const username = req.params.username;
    const row = await Profile.findByUsername(username);
    if (!row) return res.status(404).json({ error: "Profile not found in DB" });
    res.json({ data: row });
  } catch (err) {
    next(err);
  }
}

module.exports = { analyzeProfile, getAllProfiles, getSingleProfile };