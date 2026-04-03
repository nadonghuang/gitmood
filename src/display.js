/**
 * 终端显示模块
 * 负责渲染各种分析结果到终端
 */

const { computeStats, MOOD_LABELS } = require('./analyzer');

// ANSI 颜色常量
const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
};

/**
 * 绘制横向条形图
 */
function bar(value, maxValue, width, fillChar = '█', emptyChar = '░', color = C.green) {
  const ratio = maxValue !== 0 ? Math.abs(value) / maxValue : 0;
  const filled = Math.round(ratio * width);
  const empty = width - filled;
  return `${color}${fillChar.repeat(filled)}${C.dim}${emptyChar.repeat(empty)}${C.reset}`;
}

/**
 * 绘制 sparkline（迷你折线图）
 */
function sparkline(values, width = 50) {
  if (values.length === 0) return '';

  // 采样到指定宽度
  const sampled = [];
  const step = values.length / width;
  for (let i = 0; i < width; i++) {
    const idx = Math.min(Math.floor(i * step), values.length - 1);
    sampled.push(values[idx]);
  }

  const chars = '▁▂▃▄▅▆▇█';
  const min = Math.min(...sampled);
  const max = Math.max(...sampled);
  const range = max - min || 1;

  return sampled.map(v => {
    const idx = Math.round(((v - min) / range) * (chars.length - 1));
    // 根据值着色
    if (v > 2) return `${C.green}${chars[idx]}${C.reset}`;
    if (v > 0) return `${C.cyan}${chars[idx]}${C.reset}`;
    if (v > -2) return `${C.yellow}${chars[idx]}${C.reset}`;
    return `${C.red}${chars[idx]}${C.reset}`;
  }).join('');
}

/**
 * 渲染总览摘要
 */
function renderSummary(analyzed) {
  const stats = computeStats(analyzed);

  // 仓库时间范围
  const firstDate = analyzed[analyzed.length - 1]?.date?.split(' ')[0] || '?';
  const lastDate = analyzed[0]?.date?.split(' ')[0] || '?';

  console.log(`  ${C.bold}${C.magenta}🎭 gitmood — Commit Sentiment Analysis${C.reset}`);
  console.log(`  ${C.dim}${'─'.repeat(56)}${C.reset}`);
  console.log(`  ${C.bold}Commits analyzed:${C.reset}  ${stats.total}`);
  console.log(`  ${C.bold}Date range:${C.reset}        ${firstDate} → ${lastDate}`);
  console.log('');

  // 整体心情
  const avgEmoji = getAvgEmoji(stats.avg);
  const avgColor = getAvgColor(stats.avg);
  console.log(`  ${C.bold}Overall Mood:${C.reset}      ${avgColor}${avgEmoji} ${getMoodLabel(stats.avg)} (${stats.avg > 0 ? '+' : ''}${stats.avg})${C.reset}`);
  console.log('');

  // 情绪分布条形图
  console.log(`  ${C.bold}Mood Distribution:${C.reset}`);
  const maxCount = Math.max(...Object.values(stats.byMood).map(m => m.count), 1);
  for (const mood of MOOD_LABELS) {
    const data = stats.byMood[mood.label];
    if (!data) continue;
    const pct = ((data.count / stats.total) * 100).toFixed(1);
    const b = bar(data.count, maxCount, 25, '█', '░', data.color);
    console.log(`    ${data.emoji} ${C.bold}${mood.label.padEnd(8)}${C.reset} ${b} ${C.dim}${String(data.count).padStart(4)} (${pct}%)${C.reset}`);
  }
  console.log('');
}

/**
 * 渲染心情时间线
 */
function renderTimeline(analyzed) {
  const scores = analyzed.map(c => c.mood.score).reverse(); // 按时间正序

  console.log(`  ${C.bold}${C.blue}📈 Mood Timeline${C.reset}`);
  console.log(`  ${C.dim}${'─'.repeat(56)}${C.reset}`);

  // 按月分组
  const monthly = {};
  for (const c of analyzed) {
    const month = c.date.substring(0, 7);
    if (!monthly[month]) monthly[month] = [];
    monthly[month].push(c.mood.score);
  }

  const months = Object.keys(monthly).sort();
  console.log('');
  for (const month of months) {
    const scores = monthly[month];
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const line = sparkline(scores, 30);
    const emoji = getAvgEmoji(avg);
    const color = getAvgColor(avg);
    console.log(`    ${C.bold}${month}${C.reset}  ${line}  ${color}${emoji} ${avg.toFixed(2)}${C.reset}  ${C.dim}(${scores.length} commits)${C.reset}`);
  }
  console.log('');
}

/**
 * 渲染作者情绪分析
 */
function renderAuthorBreakdown(analyzed) {
  const stats = computeStats(analyzed);

  console.log(`  ${C.bold}${C.cyan}👥 Author Mood Breakdown${C.reset}`);
  console.log(`  ${C.dim}${'─'.repeat(56)}${C.reset}`);
  console.log('');

  // 按提交数排序
  const authors = Object.entries(stats.byAuthor)
    .sort((a, b) => b[1].total - a[1].total);

  const maxTotal = Math.max(...authors.map(([, a]) => a.total), 1);

  for (const [name, data] of authors) {
    const emoji = getAvgEmoji(data.avg);
    const color = getAvgColor(data.avg);
    const b = bar(data.total, maxTotal, 20, '▓', '░', C.dim);
    const avgStr = data.avg > 0 ? `+${data.avg.toFixed(2)}` : data.avg.toFixed(2);

    // 截断过长的名字
    const displayName = name.length > 18 ? name.substring(0, 15) + '...' : name;

    console.log(
      `    ${emoji} ${C.bold}${displayName.padEnd(18)}${C.reset} ` +
      `${b} ${C.dim}${String(data.total).padStart(3)} commits${C.reset}  ` +
      `${color}${avgStr}${C.reset}`
    );
  }
  console.log('');
}

/**
 * 渲染心情图表（ASCII 直方图）
 */
function renderMoodChart(analyzed) {
  console.log(`  ${C.bold}${C.yellow}📊 Score Distribution${C.reset}`);
  console.log(`  ${C.dim}${'─'.repeat(56)}${C.reset}`);
  console.log('');

  // 分桶统计
  const buckets = {};
  const ranges = [
    { label: '-10 ~ -4', min: -10, max: -4, color: C.red },
    { label: ' -4 ~ -2', min: -4, max: -2, color: C.yellow },
    { label: ' -2 ~  0', min: -2, max: 0, color: C.white },
    { label: '  0 ~  2', min: 0, max: 2, color: C.cyan },
    { label: '  2 ~  4', min: 2, max: 4, color: C.green },
    { label: '  4 ~ 10', min: 4, max: 10, color: C.magenta },
  ];

  for (const range of ranges) {
    buckets[range.label] = { count: 0, color: range.color };
  }

  for (const c of analyzed) {
    const score = c.mood.score;
    for (const range of ranges) {
      if (score >= range.min && score < range.max) {
        buckets[range.label].count++;
        break;
      }
    }
  }

  const maxCount = Math.max(...ranges.map(r => buckets[r.label].count), 1);

  for (const range of ranges) {
    const data = buckets[range.label];
    const b = bar(data.count, maxCount, 30, '█', '░', data.color);
    console.log(`    ${C.bold}[${range.label}]${C.reset} ${b} ${C.dim}${data.count}${C.reset}`);
  }
  console.log('');
}

/**
 * 渲染最情绪化的提交
 */
function renderTopCommits(analyzed) {
  console.log(`  ${C.bold}${C.green}🏆 Most Emotional Commits${C.reset}`);
  console.log(`  ${C.dim}${'─'.repeat(56)}${C.reset}`);
  console.log('');

  // 最正面
  const happiest = [...analyzed]
    .sort((a, b) => b.mood.score - a.mood.score)
    .slice(0, 3);

  // 最负面
  const angriest = [...analyzed]
    .sort((a, b) => a.mood.score - b.mood.score)
    .slice(0, 3);

  console.log(`    ${C.bold}${C.green}😊 Happiest Commits:${C.reset}`);
  for (const c of happiest) {
    const msg = truncate(c.message, 42);
    const hash = c.hash.substring(0, 7);
    const date = c.date.split(' ')[0];
    console.log(`    ${C.green}  ${c.mood.emoji} ${String('+' + c.mood.score).padStart(5)} ${C.reset}${C.dim}${hash}${C.reset} ${msg} ${C.dim}${date}${C.reset}`);
  }

  console.log('');
  console.log(`    ${C.bold}${C.red}😤 Angriest Commits:${C.reset}`);
  for (const c of angriest) {
    const msg = truncate(c.message, 42);
    const hash = c.hash.substring(0, 7);
    const date = c.date.split(' ')[0];
    console.log(`    ${C.red}  ${c.mood.emoji} ${String(c.mood.score).padStart(5)} ${C.reset}${C.dim}${hash}${C.reset} ${msg} ${C.dim}${date}${C.reset}`);
  }

  // 团队之最
  console.log('');
  const stats = computeStats(analyzed);
  const authorEntries = Object.entries(stats.byAuthor);
  if (authorEntries.length > 1) {
    const happiestAuthor = authorEntries.sort((a, b) => b[1].avg - a[1].avg)[0];
    const grumpiestAuthor = authorEntries.sort((a, b) => a[1].avg - b[1].avg)[0];

    console.log(`    ${C.magenta}${C.bold}🏆 Awards:${C.reset}`);
    console.log(`    ${C.green}  😊 Happiest contributor: ${C.bold}${happiestAuthor[0]}${C.reset}${C.green} (avg: +${happiestAuthor[1].avg.toFixed(2)})${C.reset}`);
    console.log(`    ${C.red}  😤 Grumpiest contributor: ${C.bold}${grumpiestAuthor[0]}${C.reset}${C.red} (avg: ${grumpiestAuthor[1].avg.toFixed(2)})${C.reset}`);
  }

  console.log('');
}

// === 工具函数 ===

function getAvgEmoji(avg) {
  if (avg > 4) return '🎉';
  if (avg > 2) return '😊';
  if (avg > 0.5) return '🙂';
  if (avg > -0.5) return '😐';
  if (avg > -2) return '😟';
  if (avg > -4) return '😤';
  return '🤬';
}

function getAvgColor(avg) {
  if (avg > 2) return C.green;
  if (avg > 0.5) return C.cyan;
  if (avg > -0.5) return C.white;
  if (avg > -2) return C.yellow;
  return C.red;
}

function getMoodLabel(avg) {
  if (avg > 4) return 'Excited';
  if (avg > 2) return 'Happy';
  if (avg > 0.5) return 'Pleased';
  if (avg > -0.5) return 'Neutral';
  if (avg > -2) return 'Tense';
  if (avg > -4) return 'Angry';
  return 'Furious';
}

function truncate(str, len) {
  if (str.length <= len) return str;
  return str.substring(0, len - 3) + '...';
}

module.exports = {
  renderSummary,
  renderTimeline,
  renderAuthorBreakdown,
  renderMoodChart,
  renderTopCommits,
};
