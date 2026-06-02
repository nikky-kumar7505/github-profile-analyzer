const pool = require("../config/db");

async function findByUsername(username) {
  const [rows] = await pool.execute(
    "SELECT * FROM profiles WHERE username = ? LIMIT 1",
    [username]
  );
  return rows[0] || null;
}

async function listAll() {
  const [rows] = await pool.execute(
    `SELECT id, username, name, followers, public_repos, total_stars, top_language, analyzed_at, updated_at
     FROM profiles
     ORDER BY analyzed_at DESC`
  );
  return rows;
}

async function upsertProfile(p) {
  const sql = `
    INSERT INTO profiles (
      username, name, bio, company, location, blog, twitter_username,
      profile_url, avatar_url,
      public_repos, public_gists, followers, following, github_created_at,
      total_stars, total_forks, top_language, most_starred_repo_name, most_starred_repo_stars,
      analyzed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      name = VALUES(name),
      bio = VALUES(bio),
      company = VALUES(company),
      location = VALUES(location),
      blog = VALUES(blog),
      twitter_username = VALUES(twitter_username),
      profile_url = VALUES(profile_url),
      avatar_url = VALUES(avatar_url),
      public_repos = VALUES(public_repos),
      public_gists = VALUES(public_gists),
      followers = VALUES(followers),
      following = VALUES(following),
      github_created_at = VALUES(github_created_at),
      total_stars = VALUES(total_stars),
      total_forks = VALUES(total_forks),
      top_language = VALUES(top_language),
      most_starred_repo_name = VALUES(most_starred_repo_name),
      most_starred_repo_stars = VALUES(most_starred_repo_stars),
      analyzed_at = VALUES(analyzed_at)
  `;

  const params = [
    p.username, p.name, p.bio, p.company, p.location, p.blog, p.twitter_username,
    p.profile_url, p.avatar_url,
    p.public_repos, p.public_gists, p.followers, p.following, p.github_created_at,
    p.total_stars, p.total_forks, p.top_language, p.most_starred_repo_name, p.most_starred_repo_stars,
    p.analyzed_at
  ];

  await pool.execute(sql, params);
  return findByUsername(p.username);
}

module.exports = { findByUsername, listAll, upsertProfile };