# Here's your complete README.md:

```markdown
# GitHub Profile Analyzer API

🔗 **Live API:** [https://your-live-url-here.onrender.com](https://your-live-url-here.onrender.com)

> A backend service that analyzes GitHub user profiles using the GitHub Public API and stores useful insights in a MySQL database.

---

## 🚀 Features

- ✅ Fetch any GitHub user's public profile by username
- ✅ Analyze repositories (total stars, forks, top language, most starred repo)
- ✅ Store analysis results in MySQL database
- ✅ Smart caching — returns cached data if profile already analyzed
- ✅ Force refresh option to re-fetch from GitHub
- ✅ Get all analyzed profiles from database
- ✅ Get single profile details from database
- ✅ Input validation using Zod
- ✅ Error handling middleware
- ✅ Request logging with Morgan

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime environment |
| **Express.js** | Web framework |
| **MySQL (Aiven)** | Cloud database |
| **GitHub Public API** | Fetch user data |
| **Axios** | HTTP client |
| **Zod** | Input validation |
| **Morgan** | Request logging |
| **dotenv** | Environment variables |
| **cors** | Cross-origin requests |

---

## 📁 Project Structure

```
github-profile-analyzer-api/
├── src/
│   ├── config/
│   │   └── db.js                  # MySQL connection pool
│   ├── controllers/
│   │   └── profileController.js   # Route handlers / business logic
│   ├── middlewares/
│   │   └── errorHandler.js        # Global error handler
│   ├── models/
│   │   └── profileModel.js        # Database queries
│   ├── routes/
│   │   └── profileRoutes.js       # API routes
│   ├── services/
│   │   └── githubService.js       # GitHub API calls
│   ├── app.js                     # Express app setup
│   └── server.js                  # Server entry point
├── scripts/
│   └── init-db.js                 # Database initialization script
├── .env                           # Environment variables (NOT committed)
├── .gitignore
├── database-schema.sql            # Database schema for submission
├── package.json
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (comes with Node.js)
- Aiven MySQL account (free) — [Sign up here](https://aiven.io)
- GitHub account

### Step 1: Clone the repository
```bash
git clone https://github.com/nikky-kumar7505/github-profile-analyzer-api.git
cd github-profile-analyzer-api
```

### Step 2: Install dependencies
```bash
npm install
```

### Step 3: Create `.env` file
Create a `.env` file in the root directory and add:
```env
PORT=3000

DB_HOST=your-aiven-host.aivencloud.com
DB_PORT=YOUR_PORT
DB_USER=avnadmin
DB_PASSWORD=your-aiven-password
DB_NAME=defaultdb
DB_SSL=true

GITHUB_TOKEN=
```

> ⚠️ **Never commit `.env` file to GitHub!**

### Step 4: Initialize database table
```bash
npm run db:init
```
This creates the `profiles` table in your Aiven MySQL database.

### Step 5: Start the server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server will run on:
```
http://localhost:3000
```

---

## 📡 API Endpoints

### 1. Analyze & Store Profile
```
POST /api/profiles
```

**Request Body:**
```json
{
  "username": "torvalds",
  "refresh": false
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `username` | string | ✅ Yes | GitHub username to analyze |
| `refresh` | boolean | ❌ No | Force re-fetch from GitHub (default: false) |

**Response (201 Created):**
```json
{
  "source": "github",
  "data": {
    "id": 1,
    "username": "torvalds",
    "name": "Linus Torvalds",
    "bio": "Creator of Linux and Git",
    "followers": 180000,
    "following": 0,
    "public_repos": 7,
    "total_stars": 120000,
    "total_forks": 45000,
    "top_language": "C",
    "most_starred_repo_name": "linux",
    "most_starred_repo_stars": 115000,
    "analyzed_at": "2025-01-15 10:30:00"
  }
}
```

**Response (from cache):**
```json
{
  "source": "cache",
  "data": { ... }
}
```

---

### 2. Get All Analyzed Profiles
```
GET /api/profiles
```

**Response (200 OK):**
```json
{
  "count": 3,
  "data": [
    {
      "id": 1,
      "username": "torvalds",
      "name": "Linus Torvalds",
      "followers": 180000,
      "public_repos": 7,
      "total_stars": 120000,
      "top_language": "C",
      "analyzed_at": "2025-01-15 10:30:00"
    },
    {
      "id": 2,
      "username": "gaearon",
      "name": "Dan Abramov",
      "followers": 100000,
      "public_repos": 250,
      "total_stars": 200000,
      "top_language": "JavaScript",
      "analyzed_at": "2025-01-15 11:00:00"
    }
  ]
}
```

---

### 3. Get Single Profile
```
GET /api/profiles/:username
```

**Example:**
```
GET /api/profiles/torvalds
```

**Response (200 OK):**
```json
{
  "data": {
    "id": 1,
    "username": "torvalds",
    "name": "Linus Torvalds",
    "bio": "Creator of Linux and Git",
    "company": null,
    "location": "Portland, OR",
    "blog": "https://www.kernel.org",
    "twitter_username": null,
    "profile_url": "https://github.com/torvalds",
    "avatar_url": "https://avatars.githubusercontent.com/u/1024025",
    "public_repos": 7,
    "public_gists": 0,
    "followers": 180000,
    "following": 0,
    "total_stars": 120000,
    "total_forks": 45000,
    "top_language": "C",
    "most_starred_repo_name": "linux",
    "most_starred_repo_stars": 115000,
    "github_created_at": "2005-04-07 15:15:00",
    "analyzed_at": "2025-01-15 10:30:00",
    "created_at": "2025-01-15 10:30:00",
    "updated_at": "2025-01-15 10:30:00"
  }
}
```

**Response (404 Not Found):**
```json
{
  "error": "Profile not found in DB"
}
```

---

## 🗄️ Database Schema

```sql
CREATE TABLE IF NOT EXISTS profiles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(39) NOT NULL,
  name VARCHAR(255) NULL,
  bio TEXT NULL,
  company VARCHAR(255) NULL,
  location VARCHAR(255) NULL,
  blog VARCHAR(255) NULL,
  twitter_username VARCHAR(255) NULL,
  profile_url VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(255) NULL,
  public_repos INT UNSIGNED NULL,
  public_gists INT UNSIGNED NULL,
  followers INT UNSIGNED NULL,
  following INT UNSIGNED NULL,
  github_created_at DATETIME NULL,
  total_stars INT UNSIGNED NOT NULL DEFAULT 0,
  total_forks INT UNSIGNED NOT NULL DEFAULT 0,
  top_language VARCHAR(100) NULL,
  most_starred_repo_name VARCHAR(255) NULL,
  most_starred_repo_stars INT UNSIGNED NOT NULL DEFAULT 0,
  analyzed_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## 🧪 Testing with Postman

### Test Endpoint 1
```
Method: POST
URL: http://localhost:3000/api/profiles
Body (raw JSON):
{
  "username": "torvalds"
}
```

### Test Endpoint 2
```
Method: GET
URL: http://localhost:3000/api/profiles
```

### Test Endpoint 3
```
Method: GET
URL: http://localhost:3000/api/profiles/torvalds
```

---

## 🚢 Deployment

This app is deployed on **Render** with **Aiven MySQL** as the cloud database.

### Deployment Steps
1. Push code to GitHub
2. Log in to [Render](https://render.com)
3. Create a new **Web Service**
4. Connect your GitHub repository
5. Add environment variables (same as `.env`)
6. Deploy

---

## 🙋 Author

**Nikky Kumar**
- GitHub: [https://github.com/nikky-kumar7505](https://github.com/nikky-kumar7505)
- Email: knikki7505@gmail.com

---

## 📄 License

This project is created as part of a Node.js Intern assignment.
```

---

## 📋 How to Use

1. **Copy** all the above content
2. **Open** your `README.md` file
3. **Paste** everything
4. **Replace** `https://your-live-url-here.onrender.com` with your actual Render URL after deployment
5. **Push** to GitHub

```bash
git add README.md
git commit -m "docs: add comprehensive README"
git push
```

---

Looks professional and covers everything! 🚀 Any changes needed?