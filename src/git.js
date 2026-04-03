/**
 * Git 日志解析模块
 * 使用 git log 命令获取提交历史，解析为结构化数据
 */

const { execSync } = require('child_process');
const path = require('path');

/**
 * 获取 git log 并解析为提交数组
 * @param {object} options - 筛选选项
 * @returns {Array<{hash:string, author:string, email:string, date:string, message:string}>}
 */
function getGitLog(options) {
  const repoPath = options.repo ? path.resolve(options.repo) : process.cwd();

  // 构造 git log 命令
  // 格式: hash|||author|||email|||date|||message
  let cmd = `git -C "${repoPath}" log --no-merges`;
  cmd += ` --format="%H|||%an|||%ae|||%ai|||%s"`;

  // 限制数量
  cmd += ` -n ${options.last}`;

  // 按作者筛选
  if (options.author) {
    cmd += ` --author="${options.author}"`;
  }

  // 日期范围
  if ( options.since) {
    cmd += ` --since="${options.since}"`;
  }
  if (options.until) {
    cmd += ` --until="${options.until}"`;
  }

  let stdout;
  try {
    stdout = execSync(cmd, {
      encoding: 'utf-8',
      maxBuffer: 10 * 1024 * 1024, // 10MB
      stdio: ['pipe', 'pipe', 'pipe'],
    });
  } catch (err) {
    if (err.status === 128) {
      throw new Error(`Not a git repository: ${repoPath}`);
    }
    throw new Error(`Failed to run git log: ${err.message}`);
  }

  if (!stdout.trim()) {
    return [];
  }

  // 解析输出
  const commits = stdout
    .trim()
    .split('\n')
    .filter(line => line.includes('|||'))
    .map(line => {
      const parts = line.split('|||');
      if (parts.length < 5) return null;
      return {
        hash: parts[0],
        author: parts[1],
        email: parts[2],
        date: parts[3],
        message: parts.slice(4).join('|||'), // 消息本身可能包含 |||
      };
    })
    .filter(Boolean);

  return commits;
}

/**
 * 获取仓库名称
 */
function getRepoName(options) {
  const repoPath = options.repo ? path.resolve(options.repo) : process.cwd();
  try {
    const remote = execSync(`git -C "${repoPath}" remote get-url origin`, {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();
    // 从 URL 提取仓库名
    const match = remote.match(/([^/:]+?)(?:\.git)?$/);
    return match ? match[1] : path.basename(repoPath);
  } catch {
    return path.basename(repoPath);
  }
}

module.exports = { getGitLog, getRepoName };
