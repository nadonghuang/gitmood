<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License"/>
  <img src="https://img.shields.io/badge/Zero_Deps-✅-success?style=for-the-badge" alt="Zero Deps"/>
  <img src="https://img.shields.io/badge/Platform-Terminal-9cf?style=for-the-badge" alt="Platform"/>
</p>

<h1 align="center">🎭 gitmood</h1>

<p align="center">
  <strong>Analyze the sentiment of your git commits — beautiful terminal charts of your team's mood over time.</strong>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-installation">Install</a> •
  <a href="#-usage">Usage</a> •
  <a href="#-how-it-works">How it works</a> •
  <a href="#-license">License</a>
</p>

---

## ✨ Features

- 🎭 **7 Mood Levels** — Excited, Happy, Pleased, Neutral, Tense, Angry, Furious — each with emoji and color
- 📈 **Mood Timeline** — Monthly sparkline charts showing mood trends over time
- 👥 **Author Breakdown** — See who's the happiest contributor and who's... not
- 📊 **Score Distribution** — ASCII histogram of commit sentiment scores
- 🏆 **Top Commits** — The happiest and angriest commits hall of fame
- 🔍 **Smart Filtering** — Filter by author, date range, or commit count
- 📋 **JSON Output** — Machine-readable output for scripting and pipelines
- ⚡ **Zero Dependencies** — Pure Node.js, no external packages needed

## 📦 Installation

```bash
# Clone and link globally
git clone https://github.com/nadonghuang/gitmood.git
cd gitmood
npm link

# Or run directly with npx-style
node bin/gitmood.js
```

## 🚀 Usage

Navigate to any git repository and run:

```bash
# Full analysis (default)
gitmood

# Analyze last 50 commits
gitmood --last 50

# Filter by author
gitmood --author "John"

# Date range
gitmood --since 2024-01-01 --until 2024-12-31

# Specific view mode
gitmood --mode timeline    # Just the mood timeline
gitmood --mode authors     # Just author breakdown
gitmood --mode chart       # Just score distribution
gitmood --mode top         # Just most emotional commits

# Analyze a different repo
gitmood --repo /path/to/project

# JSON output for scripting
gitmood --json --last 100
```

### Example Output

```
  🎭 gitmood — Commit Sentiment Analysis
  ────────────────────────────────────────────────────────
  Commits analyzed:  200
  Date range:        2024-01-15 → 2024-12-03

  Overall Mood:      😊 Happy (+2.3)

  Mood Distribution:
    😊 Happy    █████████████████████████  120 (60.0%)
    🙂 Pleased  ██████████                 50 (25.0%)
    😐 Neutral  ████                       20 (10.0%)
    😤 Angry    ██                          10 (5.0%)

  📈 Mood Timeline
    2024-01  ▁▁▁▂▃▃▅▆▇██▅▃▂▁  😊 +2.10  (18 commits)
    2024-02  ▃▃▄▅▆▇████▇▆▅▄  😊 +3.20  (22 commits)
    ...

  🏆 Most Emotional Commits
    😊 Happiest:
      🎉  +5.0  abc1234  Finally shipped v2.0! 🎉🎉🎉  2024-06-15
    😤 Angriest:
      🤬  -7.0  def5678  Fix critical memory leak crash  2024-03-22

    🏆 Awards:
      😊 Happiest contributor: Alice (avg: +3.40)
      😤 Grumpiest contributor: Bob (avg: -1.20)
```

## 🧠 How It Works

gitmood uses a **rule-based sentiment analysis engine** with 200+ handcrafted word patterns:

| Signal | Examples | Effect |
|--------|----------|--------|
| Positive words | `add`, `improve`, `fix`, `feature`, `awesome` | +1 to +4 score |
| Negative words | `crash`, `bug`, `broken`, `hack`, `wtf` | -1 to -5 score |
| Emphasis | ALL CAPS, `!!!` exclamation marks | Amplifies emotion |
| Phrases | `fix bug`, `well done`, `oops` | Context-aware scoring |
| Questions | `?` marks | Slight negative (uncertainty) |

Each commit gets a **sentiment score** from -10 to +10, then mapped to one of 7 mood levels with emoji and color.

## 📁 Project Structure

```
gitmood/
├── bin/
│   └── gitmood.js       # CLI entry point
├── src/
│   ├── analyzer.js       # Sentiment analysis engine
│   ├── args.js           # Argument parser
│   ├── display.js        # Terminal rendering
│   ├── git.js            # Git log parser
│   └── index.js          # Module entry
├── examples/
├── README.md
├── LICENSE
└── package.json
```

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit your changes
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

Ideas for contributions:
- More sentiment patterns and word lists
- Additional visualization modes
- i18n support for non-English commit messages
- Export to HTML/image reports

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Made with 🎭 by <a href="https://github.com/nadonghuang">nadonghuang</a>
  <br/>
  <sub>If you find this fun, please give it a ⭐!</sub>
</p>
