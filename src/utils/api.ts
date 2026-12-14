// Auto-detect API URL based on current hostname
const getApiUrl = () => {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:5000/api';
  }
  return `http://${hostname}:5000/api`;
};

const API_URL = import.meta.env.VITE_API_URL || getApiUrl();

export const api = {
  async register() {
    throw new Error('Authentication disabled');
  },
  async login() {
    throw new Error('Authentication disabled');
  },
  async saveArticle(article: any) {
    const res = await fetch(`${API_URL}/articles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(article),
    });
    if (!res.ok) throw new Error('Failed to save article');
    return res.json();
  },
  async getArticles() {
    const res = await fetch(`${API_URL}/articles`);
    if (!res.ok) throw new Error('Failed to fetch articles');
    return res.json();
  },
  async toggleArticleBookmark(id: string) {
    const res = await fetch(`${API_URL}/articles/${id}/bookmark`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error('Failed to toggle bookmark');
    return res.json();
  },
  async deleteArticle(id: string) {
    const res = await fetch(`${API_URL}/articles/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete article');
    return res.json();
  },
  async savePreferences(prefs: any) {
    const res = await fetch(`${API_URL}/preferences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prefs),
    });
    if (!res.ok) throw new Error('Failed to save preferences');
    return res.json();
  },
  async getPreferences() {
    const res = await fetch(`${API_URL}/preferences`);
    if (!res.ok) throw new Error('Failed to fetch preferences');
    return res.json();
  },
  async getStats() {
    const res = await fetch(`${API_URL}/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  },
};
