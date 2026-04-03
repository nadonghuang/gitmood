#!/usr/bin/env node

/**
 * gitmood — Git 提交情绪分析器 CLI 入口
 * 分析 git commit message 的情感色彩，用终端图表展示
 */

const { parseArgs } = require('../src/args');
const { getGitLog } = require('../src/git');
const { analyzeSentiment, analyzeBatch } = require('../src/analyzer');
const { renderSummary, renderTimeline, renderAuthorBreakdown, renderMoodChart, renderTopCommits } = require('../src/display');

function main() {
  const options = parseArgs(process.argv.slice(2));

  // 获取 git log
  let commits;
  try {
    commits = getGitLog(options);
  } catch (err) {
    console.error(`\n\x1b[31m✖ Error: ${err.message}\x1b[0m\n`);
    process.exit(1);
  }

  if (commits.length === 0) {
    console.log('\n  \x1b[33mNo commits found.\x1b[0m\n');
    process.exit(0);
  }

  // 批量情感分析
  const analyzed = analyzeBatch(commits);

  // 根据模式渲染输出
  console.log('');
  renderSummary(analyzed);

  if (options.mode === 'timeline' || options.mode === 'full') {
    renderTimeline(analyzed);
  }

  if (options.mode === 'authors' || options.mode === 'full') {
    renderAuthorBreakdown(analyzed);
  }

  if (options.mode === 'chart' || options.mode === 'full') {
    renderMoodChart(analyzed);
  }

  if (options.mode === 'top' || options.mode === 'full') {
    renderTopCommits(analyzed);
  }

  // JSON 输出模式
  if (options.json) {
    console.log('\n\x1b[2m--- JSON Output ---\x1b[0m');
    console.log(JSON.stringify(analyzed.map(c => ({
      hash: c.hash,
      author: c.author,
      date: c.date,
      message: c.message,
      mood: c.mood.label,
      score: c.mood.score,
      emoji: c.mood.emoji
    })), null, 2));
  }

  console.log('');
}

main();
