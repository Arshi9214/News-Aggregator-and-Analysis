# Ninja News

<div align="center">


[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.3.5-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.0-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

**A fast, simple news reader for current affairs and top headlines. No login. No AI gimmicks. Just news.**

[🌐 Live Demo](#) • [📖 Documentation](#features) • [🚀 Quick Start](#installation)

</div>

---

## ✨ Features

### 📰 Simple News Reading
- Browse latest headlines from trusted Indian sources
- Clean, readable design with no clutter
- Fast loading with RSS feed aggregation

### 🎯 Topic Filtering
Filter news by topic: Economy, Polity, Environment, International, Science, Society, History, Geography

### 🔖 Bookmarks
Save articles you want to read later. Bookmarks are stored locally in your browser.

### 📥 Export
Download your articles as JSON for offline reading or personal archives.

### 🌓 Themes
Choose from Light, Dark, or Stealth mode for comfortable reading any time of day.

### 📱 Responsive
Works great on mobile, tablet, and desktop.

---

## 🚫 What We Don't Do

- **No login required** — start reading immediately
- **No AI** — no fake summaries, no hallucinated content, no bots
- **No tracking** — no accounts, no personal data collected
- **No subscriptions** — completely free

---

## 🛠️ Technology Stack

### Frontend
- **React 18.3.1** - Modern UI library
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **SQLite** - Embedded database

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Arshi9214/News-Aggregator-and-Analysis.git
cd "AI News Summarizer App 2.0"

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### Running Locally

```bash
# Terminal 1 - Start backend
cd server
npm start

# Terminal 2 - Start frontend
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/articles` | Get all articles |
| `POST` | `/api/articles` | Save an article |
| `PATCH` | `/api/articles/:id/bookmark` | Toggle bookmark |
| `DELETE` | `/api/articles/:id` | Delete an article |
| `GET` | `/api/preferences` | Get user preferences |
| `POST` | `/api/preferences` | Save user preferences |
| `GET` | `/api/stats` | Site statistics |
| `GET` | `/api/proxy/rss` | RSS feed proxy |
| `GET` | `/api/proxy/scrape` | Article scraper |

---

## 🌐 Deployment

### Frontend (Vercel)
```bash
npm run build
# Deploy to Vercel via GitHub integration
```

### Backend (Render/Railway)
```bash
cd server
npm start
# Deploy via your preferred platform
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 👨‍💻 Author

**Arshi**
- GitHub: [@Arshi9214](https://github.com/Arshi9214)
- Email: arshi9214@gmail.com

---

## 🙏 Acknowledgments

- [React](https://react.dev) for the amazing UI library
- [Tailwind CSS](https://tailwindcss.com) for beautiful styling
- [Vite](https://vitejs.dev) for seamless development
- All the news sources for providing RSS feeds

---

## 📞 Support

If you encounter any issues or have questions:
- 🐛 [Report a Bug](https://github.com/Arshi9214/News-Aggregator-and-Analysis/issues)
- 💡 [Request a Feature](https://github.com/Arshi9214/News-Aggregator-and-Analysis/issues)
- 📧 Email: arshi9214@gmail.com

---

<div align="center">

**⭐ Star this repo if you find it useful!**

Made with ❤️ by Arshi

<<<<<<< HEAD
=======
[🌐 Visit Live Project](https://news-aggregator-and-analysis.vercel.app)

>>>>>>> 0d75775981a2f73ad3fc20d68753f961eac6087b
</div>
