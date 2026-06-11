# 万年历

一款基于 Wails v2 构建的桌面万年历应用，支持农历、节气、节日、天气查询与待办记事功能。

## 功能特性

- **日历视图** — 月历展示，支持上下月切换，今日高亮
- **农历信息** — 显示农历日期、生肖、节气、传统节日与公历节日
- **天气查询** — 接入高德天气 API，支持实况与预报，30 分钟缓存，API 不可用时自动降级为模拟数据
- **待办记事** — 按日期增删改查待办事项，支持完成状态切换，日历圆点标记有记事的日期
- **个性化设置** — 支持城市切换、窗口透明度调节

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | [Wails](https://wails.io/) v2 |
| 后端 | Go 1.25+ |
| 前端 | 原生 HTML / CSS / JavaScript |
| 数据库 | MySQL（通过 go-sql-driver/mysql） |
| 农历库 | [lunar-go](https://github.com/6tail/lunar-go) |
| 天气数据 | 高德天气 API |

## 项目结构

```
wannianli/
├── main.go          # 应用入口，Wails 窗口配置
├── app.go           # 核心业务逻辑（日历、记事、天气）
├── go.mod           # Go 模块依赖
├── go.sum           # 依赖校验和
├── wails.json       # Wails 项目配置
├── frontend/
│   └── src/         # 前端资源（HTML/CSS/JS）
└── build/           # 构建产物与图标资源
```

## 开发

### 环境要求

- Go 1.25+
- [Wails CLI](https://wails.io/docs/gettingstarted/installation) v2
- 平台对应的 C 编译器（macOS 自带 Xcode Command Line Tools）

### 环境变量

由于 `lunar-go` 在 Go 校验和数据库中校验失败，需设置环境变量：

```bash
export GONOSUMDB=github.com/6tail/lunar-go
```

建议写入 `~/.zshrc` 永久生效。

### 启动开发模式

```bash
wails dev
```

启动后前端支持热更新，Go 代码修改后会自动重新编译。如需在浏览器中调试，可访问 `http://localhost:34115`。

### 构建生产包

```bash
wails build
```

构建产物输出到 `build/bin/` 目录。

## 作者

zhangxiaoyun (xueshiyunhai@163.com)

## 许可证

本项目仅供个人学习与使用。
