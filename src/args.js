/**
 * 命令行参数解析模块
 * 支持 --last, --author, --since, --mode, --json, --repo 等参数
 */

const MODES = ['full', 'timeline', 'authors', 'chart', 'top'];

function parseArgs(argv) {
  const options = {
    last: 200,
    author: null,
    since: null,
    until: null,
    mode: 'full',
    json: false,
    repo: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '--last':
      case '-n':
        options.last = parseInt(argv[++i], 10) || 200;
        break;
      case '--author':
      case '-a':
        options.author = argv[++i] || null;
        break;
      case '--since':
      case '-s':
        options.since = argv[++i] || null;
        break;
      case '--until':
      case '-u':
        options.until = argv[++i] || null;
        break;
      case '--mode':
      case '-m':
        const mode = argv[++i];
        if (mode && MODES.includes(mode)) {
          options.mode = mode;
        } else {
          console.error(`Unknown mode: ${mode}. Available: ${MODES.join(', ')}`);
          process.exit(1);
        }
        break;
      case '--json':
      case '-j':
        options.json = true;
        break;
      case '--repo':
      case '-r':
        options.repo = argv[++i] || null;
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
        break;
      default:
        if (arg.startsWith('-')) {
          console.error(`\n  \x1b[31mUnknown option: ${arg}\x1b[0m\n`);
          process.exit(1);
        }
        break;
    }
  }

  return options;
}

function printHelp() {
  console.log(`
\x1b[1m🎭 gitmood\x1b[0m — Git Commit Sentiment Analyzer

\x1b[1mUSAGE\x1b[0m
  gitmood [options]

\x1b[1mOPTIONS\x1b[0m
  -n, --last <n>       分析最近 n 条提交 (默认: 200)
  -a, --author <name>  按作者筛选
  -s, --since <date>   起始日期 (如: 2024-01-01)
  -u, --until <date>   截止日期
  -m, --mode <mode>    显示模式: full|timeline|authors|chart|top (默认: full)
  -j, --json           同时输出 JSON 格式
  -r, --repo <path>    指定 git 仓库路径 (默认: 当前目录)
  -h, --help           显示帮助信息

\x1b[1mMODES\x1b[0m
  full      显示所有分析视图 (默认)
  timeline  仅显示心情时间线
  authors   仅显示作者情绪分析
  chart     仅显示情绪分布图
  top       仅显示最情绪化的提交

\x1b[1mEXAMPLES\x1b[0m
  gitmood                    # 分析最近 200 条提交
  gitmood --last 50          # 分析最近 50 条
  gitmood --author "John"    # 只看 John 的提交
  gitmood --since 2024-01-01 # 只看某日期之后的
  gitmood --mode chart       # 只看情绪分布图
  gitmood --json             # 输出 JSON 供进一步处理
`);
}

module.exports = { parseArgs };
