/**
 * 情感分析引擎
 * 基于词汇表和模式的 commit message 情感分析
 * 无外部依赖，纯规则驱动
 */

// 正面词汇及权重
const POSITIVE_WORDS = {
  // 功能性
  'add': 2, 'added': 2, 'adding': 2, 'adds': 2,
  'new': 2, 'create': 2, 'created': 2, 'creating': 2,
  'implement': 3, 'implemented': 3, 'implementing': 3,
  'support': 2, 'supported': 2, 'supporting': 2,
  'enable': 2, 'enabled': 2, 'enabling': 2,
  'introduce': 2, 'introduced': 2,
  'feature': 3, 'features': 3,
  'release': 3, 'released': 3,
  'launch': 3, 'launched': 3,
  'init': 2, 'initial': 2, 'initialize': 2,
  'build': 2, 'built': 2,

  // 改进性
  'improve': 3, 'improved': 3, 'improving': 3, 'improvement': 3, 'improvements': 3,
  'enhance': 3, 'enhanced': 3, 'enhancing': 3, 'enhancement': 3,
  'optimize': 3, 'optimized': 3, 'optimizing': 3, 'optimization': 3,
  'upgrade': 2, 'upgraded': 2, 'upgrading': 2,
  'update': 1, 'updated': 1, 'updating': 1,
  'refactor': 1, 'refactored': 1, 'refactoring': 1,
  'polish': 2, 'polished': 2,
  'modernize': 2, 'modernized': 2,
  'revamp': 2, 'revamped': 2,
  'boost': 3,
  'accelerate': 3,
  'streamline': 2,

  // 修复性（正面含义）
  'fix': 2, 'fixed': 2, 'fixing': 2, 'fixes': 2,
  'resolve': 2, 'resolved': 2, 'resolving': 2, 'resolves': 2,
  'patch': 1, 'patched': 1,
  'repair': 2, 'repaired': 2,
  'correct': 2, 'corrected': 2,

  // 积极情感
  'happy': 4, 'glad': 3, 'excited': 4, 'love': 4, 'awesome': 4,
  'great': 3, 'nice': 3, 'cool': 3, 'sweet': 3, 'amazing': 4,
  'perfect': 4, 'beautiful': 3, 'wonderful': 4, 'excellent': 4,
  'finally': 3, 'woohoo': 5, 'yay': 5, 'hooray': 5, 'yesss': 5,
  'celebrate': 4,

  // 质量相关
  'clean': 2, 'cleanup': 1, 'cleaning': 1, 'cleaned': 1,
  'simplify': 2, 'simplified': 2, 'simplifying': 2,
  'better': 3, 'best': 3,
  'fast': 2, 'faster': 3, 'speed': 2, 'speedup': 3,
  'robust': 3, 'stable': 3, 'reliable': 3,
  'secure': 3, 'safe': 2, 'safely': 2,

  // 完成性
  'complete': 3, 'completed': 3, 'completing': 3,
  'finish': 3, 'finished': 3, 'finishing': 3,
  'done': 3, 'ready': 3,
  'ship': 3, 'shipped': 3,
  'deploy': 3, 'deployed': 3,
  'publish': 3, 'published': 3,
  'merge': 2, 'merged': 2,
  'success': 3, 'successful': 3, 'succeed': 3,

  // 文档和测试
  'document': 1, 'documented': 1, 'docs': 1,
  'test': 1, 'tested': 2, 'testing': 1,
  'coverage': 2,

  // 感恩
  'thanks': 3, 'thank': 3, 'ty': 3,
  'contrib': 1, 'contribute': 2, 'contributor': 2,
  'appreciate': 4,
};

// 负面词汇及权重
const NEGATIVE_WORDS = {
  // 错误和缺陷
  'bug': -3, 'bugs': -3, 'buggy': -3,
  'error': -2, 'errors': -2,
  'crash': -4, 'crashed': -4, 'crashing': -4,
  'fail': -3, 'failed': -3, 'failing': -3, 'failure': -3, 'fails': -3,
  'broken': -4, 'break': -3, 'breaks': -3, 'breaking': -3, 'breaks': -3,
  'broke': -4,
  'corrupt': -4, 'corrupted': -4,
  'damage': -4, 'damaged': -4,
  'destroy': -4, 'destroyed': -4,
  'lost': -3, 'lose': -3, 'losing': -3,

  // 安全问题
  'vulnerability': -5, 'vulnerable': -5,
  'vuln': -5,
  'exploit': -5, 'exploited': -5,
  'injection': -4,
  'breach': -5,
  'hack': -3, 'hacked': -4,
  'leak': -4, 'leaked': -4, 'leaking': -4,
  'expose': -3, 'exposed': -3,
  'compromised': -5,

  // 性能问题
  'slow': -2, 'slower': -3, 'slowdown': -3,
  'memory': -1, 'leak': -3,
  'hang': -3, 'hanging': -3, 'hangs': -3,
  'freeze': -4, 'frozen': -4, 'freezing': -4,
  'stuck': -3,
  'deadlock': -4,
  'timeout': -2, 'timeouts': -2,
  'oom': -4, 'overflow': -4,

  // 负面情感
  'hate': -5, 'ugly': -3, 'terrible': -4, 'horrible': -4,
  'annoy': -3, 'annoying': -3, 'annoyed': -3,
  'frustrat': -4, 'frustrating': -4,
  'pain': -3, 'painful': -3,
  'suck': -4, 'sucks': -4,
  'worst': -5, 'worse': -3,
  'wtf': -4, 'wth': -3,
  'damn': -3, 'crap': -3, 'shit': -4,
  'stupid': -4, 'dumb': -3,
  'argh': -3, 'ugh': -3,

  // 临时方案和妥协
  'hack': -2, 'hacked': -2, 'hacking': -2,
  'temp': -1, 'temporary': -1, 'temporarily': -1,
  'workaround': -2, 'workarounds': -2,
  'quickfix': -2, 'quick fix': -2,
  'todo': -1, 'fixme': -2, 'xxx': -2,
  'kludge': -3, 'kludgey': -3,
  'dirty': -2,

  // 删除和回退
  'remove': -1, 'removed': -1, 'removing': -1, 'removes': -1,
  'delete': -2, 'deleted': -2, 'deleting': -2,
  'revert': -3, 'reverted': -3, 'reverting': -3, 'reverts': -3,
  'rollback': -3, 'roll back': -3, 'rolled back': -3,
  'undo': -2,
  'deprecate': -2, 'deprecated': -2, 'deprecating': -2,
  'drop': -2, 'dropped': -2, 'dropping': -2,

  // 紧急和问题
  'urgent': -3, 'emergency': -4, 'critical': -3,
  'hotfix': -3, 'hot fix': -3,
  'issue': -2, 'issues': -2,
  'problem': -2, 'problems': -2,
  'incident': -4,
  'outage': -4,
  'downtime': -3,
  'regression': -3,
};

// 情感标签配置
const MOOD_LABELS = [
  { min: 4,  label: 'Excited',  emoji: '🎉', color: '\x1b[35m' },  // magenta
  { min: 2,  label: 'Happy',    emoji: '😊', color: '\x1b[32m' },  // green
  { min: 0.5,label: 'Pleased',  emoji: '🙂', color: '\x1b[36m' },  // cyan
  { min: -0.5, label: 'Neutral', emoji: '😐', color: '\x1b[37m' }, // white
  { min: -2, label: 'Tense',    emoji: '😟', color: '\x1b[33m' },  // yellow
  { min: -4, label: 'Angry',    emoji: '😤', color: '\x1b[31m' },  // red
  { min: -Infinity, label: 'Furious', emoji: '🤬', color: '\x1b[31m\x1b[1m' }, // bold red
];

/**
 * 分析单条 commit message 的情感
 * @param {string} message - commit message
 * @returns {{score: number, label: string, emoji: string, color: string, details: object}}
 */
function analyzeSentiment(message) {
  const lower = message.toLowerCase();
  const words = lower.split(/[\s,.:;!?()\[\]{}"'\/\\|<>~`@#$%^&*+=]+/).filter(Boolean);

  let positiveScore = 0;
  let negativeScore = 0;
  const matchedPositive = [];
  const matchedNegative = [];

  // 逐词匹配（含前缀匹配以覆盖变体）
  for (const word of words) {
    for (const [key, weight] of Object.entries(POSITIVE_WORDS)) {
      if (word === key || word.startsWith(key)) {
        positiveScore += weight;
        if (!matchedPositive.includes(key)) matchedPositive.push(key);
      }
    }
    for (const [key, weight] of Object.entries(NEGATIVE_WORDS)) {
      if (word === key || word.startsWith(key)) {
        negativeScore += weight; // weight 已经是负数
        if (!matchedNegative.includes(key)) matchedNegative.push(key);
      }
    }
  }

  // 短语匹配（多词模式）
  const phrases = [
    { pattern: /fix.*(?:bug|issue|problem|crash|error)/i, score: 1 },  // fix bug = 正面
    { pattern: /(?:thank|thanks|ty)\s+(?:to|you)/i, score: 3 },
    { pattern: /work.?in.?progress/i, score: -1 },
    { pattern: /do not merge/i, score: -2 },
    { pattern: /nobody.*look/i, score: -2 },
    { pattern: /rip/i, score: -3 },
    { pattern: /good\s+(?:morning|evening|night|job|work)/i, score: 3 },
    { pattern: /well\s+done/i, score: 4 },
    { pattern: /oops/i, score: -2 },
    { pattern: /sorry/i, score: -2 },
    { pattern: /please\s+(?:fix|help|review)/i, score: -1 },
  ];

  for (const { pattern, score } of phrases) {
    if (pattern.test(lower)) {
      if (score > 0) positiveScore += score;
      else negativeScore += score;
    }
  }

  // 计算综合得分
  let score = positiveScore + negativeScore;

  // 如果没有匹配到任何词，给予微小的正面偏移（常规提交通常偏中性）
  if (positiveScore === 0 && negativeScore === 0) {
    score = 0;
  }

  // 大写字母占比检测（大喊 = 更情绪化）
  const upperRatio = (message.replace(/[^a-zA-Z]/g, '').match(/[A-Z]/g) || []).length /
    Math.max(message.replace(/[^a-zA-Z]/g, '').length, 1);
  if (upperRatio > 0.7 && message.length > 10) {
    // 全大写放大情绪
    score = score > 0 ? score * 1.5 : score * 1.5;
  }

  // 感叹号放大情绪
  const exclamations = (message.match(/!/g) || []).length;
  if (exclamations > 1) {
    score = score > 0 ? score + exclamations * 0.5 : score - exclamations * 0.5;
  }

  // 问号 = 不确定性，轻微负面
  const questions = (message.match(/\?/g) || []).length;
  if (questions > 0) {
    score -= questions * 0.3;
  }

  // 限制范围
  score = Math.max(-10, Math.min(10, score));

  // 确定情绪标签
  const mood = MOOD_LABELS.find(m => score >= m.min) || MOOD_LABELS[MOOD_LABELS.length - 1];

  return {
    score: Math.round(score * 100) / 100,
    label: mood.label,
    emoji: mood.emoji,
    color: mood.color,
    details: {
      positiveScore,
      negativeScore,
      matchedPositive,
      matchedNegative,
    },
  };
}

/**
 * 批量分析提交
 * @param {Array} commits - 提交数组
 * @returns {Array} - 带情感分析的提交数组
 */
function analyzeBatch(commits) {
  return commits.map(commit => ({
    ...commit,
    mood: analyzeSentiment(commit.message),
  }));
}

/**
 * 计算统计数据
 */
function computeStats(analyzed) {
  const scores = analyzed.map(c => c.mood.score);
  const total = scores.length;
  const sum = scores.reduce((a, b) => a + b, 0);
  const avg = total > 0 ? sum / total : 0;
  const min = Math.min(...scores);
  const max = Math.max(...scores);

  // 按情绪分类统计
  const byMood = {};
  for (const c of analyzed) {
    const label = c.mood.label;
    if (!byMood[label]) byMood[label] = { count: 0, emoji: c.mood.emoji, color: c.mood.color };
    byMood[label].count++;
  }

  // 按作者统计
  const byAuthor = {};
  for (const c of analyzed) {
    if (!byAuthor[c.author]) byAuthor[c.author] = { total: 0, score: 0, commits: [] };
    byAuthor[c.author].total++;
    byAuthor[c.author].score += c.mood.score;
    byAuthor[c.author].commits.push(c);
  }
  // 计算平均分
  for (const author of Object.keys(byAuthor)) {
    byAuthor[author].avg = Math.round((byAuthor[author].score / byAuthor[author].total) * 100) / 100;
  }

  return { total, avg: Math.round(avg * 100) / 100, min, max, byMood, byAuthor };
}

module.exports = { analyzeSentiment, analyzeBatch, computeStats, MOOD_LABELS };
