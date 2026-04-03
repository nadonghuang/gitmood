/**
 * gitmood — 模块入口
 * 导出所有核心功能
 */

const { analyzeSentiment, analyzeBatch, computeStats } = require('./analyzer');
const { getGitLog, getRepoName } = require('./git');
const { renderSummary, renderTimeline, renderAuthorBreakdown, renderMoodChart, renderTopCommits } = require('./display');

module.exports = {
  analyzeSentiment,
  analyzeBatch,
  computeStats,
  getGitLog,
  getRepoName,
  renderSummary,
  renderTimeline,
  renderAuthorBreakdown,
  renderMoodChart,
  renderTopCommits,
};
