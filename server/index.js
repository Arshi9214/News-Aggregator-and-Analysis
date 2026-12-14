const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all for now
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));

// Initialize SQLite Database
const db = new Database(path.join(__dirname, 'newsapp.db'));
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

// Create tables (no user_id requirement - public access)
db.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    source TEXT NOT NULL,
    url TEXT,
    date TEXT NOT NULL,
    topics TEXT NOT NULL,
    language TEXT NOT NULL,
    bookmarked INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    language TEXT NOT NULL,
    selected_topics TEXT NOT NULL,
    theme_mode TEXT NOT NULL,
    last_sync TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_articles_date ON articles(date DESC);
`);

// ============ PUBLIC ROUTES (no authentication) ============

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// RSS Proxy endpoint
app.get('/api/proxy/rss', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: 'URL parameter required' });
    }
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to fetch RSS feed' });
    }
    const text = await response.text();
    res.set('Content-Type', 'application/xml');
    res.send(text);
  } catch (error) {
    console.error('RSS proxy error:', error.message);
    res.status(500).json({ error: 'Proxy request failed' });
  }
});

// Article scraper endpoint
app.get('/api/proxy/scrape', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: 'URL parameter required' });
    }
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      }
    });
    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to fetch article' });
    }
    const html = await response.text();
    res.set('Content-Type', 'text/html');
    res.send(html);
  } catch (error) {
    console.error('Scraper proxy error:', error.message);
    res.status(500).json({ error: 'Scraper request failed' });
  }
});

// Save article (public)
app.post('/api/articles', (req, res) => {
  try {
    const article = req.body;
    const now = new Date().toISOString();
    const source = typeof article.source === 'string' ? article.source : article.source?.name || 'Unknown';

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO articles
      (id, title, content, source, url, date, topics, language, bookmarked, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      article.id,
      article.title,
      article.content,
      source,
      article.url || null,
      article.date,
      JSON.stringify(article.topics),
      article.language || 'en',
      article.bookmarked ? 1 : 0,
      now,
      now
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Article save error:', error.message);
    res.status(500).json({ error: 'Failed to save article', details: error.message });
  }
});

// Get articles (public)
app.get('/api/articles', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM articles ORDER BY date DESC');
    const articles = stmt.all().map(a => ({
      ...a,
      topics: JSON.parse(a.topics),
      bookmarked: a.bookmarked === 1,
      date: new Date(a.date)
    }));
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

// Toggle bookmark (public)
app.patch('/api/articles/:id/bookmark', (req, res) => {
  try {
    const article = db.prepare('SELECT bookmarked FROM articles WHERE id = ?').get(req.params.id);
    if (!article) return res.status(404).json({ error: 'Article not found' });

    const newBookmark = article.bookmarked === 1 ? 0 : 1;
    db.prepare('UPDATE articles SET bookmarked = ?, updated_at = ? WHERE id = ?')
      .run(newBookmark, new Date().toISOString(), req.params.id);

    res.json({ success: true, bookmarked: newBookmark === 1 });
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle bookmark' });
  }
});

// Delete article (public)
app.delete('/api/articles/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete article' });
  }
});

// Save preferences (public)
app.post('/api/preferences', (req, res) => {
  try {
    const prefs = req.body;
    const now = new Date().toISOString();
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO preferences
      (id, language, selected_topics, theme_mode, last_sync)
      VALUES (1, ?, ?, ?, ?)
    `);
    stmt.run(
      prefs.language || 'en',
      JSON.stringify(prefs.selectedTopics || ['all']),
      prefs.themeMode || 'stealth',
      now
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save preferences' });
  }
});

// Get preferences (public)
app.get('/api/preferences', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM preferences WHERE id = 1');
    const prefs = stmt.get();
    if (!prefs) return res.json(null);
    res.json({
      ...prefs,
      selectedTopics: JSON.parse(prefs.selected_topics),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch preferences' });
  }
});

// Stats (public)
app.get('/api/stats', (req, res) => {
  try {
    const articlesCount = db.prepare('SELECT COUNT(*) as count FROM articles').get().count;
    const bookmarkedCount = db.prepare('SELECT COUNT(*) as count FROM articles WHERE bookmarked = 1').get().count;
    res.json({ articlesCount, bookmarkedCount });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Database: ${path.join(__dirname, 'newsapp.db')}`);
});
