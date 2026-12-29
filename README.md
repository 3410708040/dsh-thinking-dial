# dsh-thinking-dial

给 DeepSeek Harness（dsh）输入框右侧加一个**会跟着推理等级换姿势的鲸鱼娘立绘**。

不新增滑杆、不新增按钮、不改布局宽度——只读 composer 自带的模型目录，所以你在「推理等级」菜单里改档，立绘立刻跟着换形态。

| 困 | 半醒 | 清醒 | 燃 |
|:--:|:--:|:--:|:--:|
| ![sleep](https://raw.githubusercontent.com/3410708040/dsh-thinking-dial/main/assets/faces/sleep.webp) | ![half](https://raw.githubusercontent.com/3410708040/dsh-thinking-dial/main/assets/faces/half.webp) | ![open](https://raw.githubusercontent.com/3410708040/dsh-thinking-dial/main/assets/faces/open.webp) | ![burn](https://raw.githubusercontent.com/3410708040/dsh-thinking-dial/main/assets/faces/burn.webp) |

> 这四态就是产品本体：装在 dsh 输入框右侧，改推理档位就换姿势。图走绝对地址，GitHub 和 npm 页面都显示得出来。

## 它做什么

- 从 `modelDirectories` 拿到当前会话路由到的模型，读它的 `reasoning.efforts`（adapter 公布的档位表）和当前 `reasoningEffort`。
- 按 `index / (count - 1)` 算比例，映射到四种形态，切换时带各自独立的呼吸/摇曳动效。
- 最高档（燃）额外叠一层暖金光晕。
- 仅监听，不写入：改档还是走官方菜单，插件只负责"看得见"。

## 四态与触发

| 形态 | 姿势 | 触发比例 | 动效 |
|:--|:--|:--|:--|
| `sleep` 困 | 抱枕头蜷坐打盹 | `0 ≤ r < 0.12` | 5.4s 轻微起伏 + 0.7° 侧倾 |
| `half` 半醒 | 站立伸懒腰 | `0.12 ≤ r < 0.45` | 4.4s 上浮 + ±0.7° 摇摆 |
| `open` 清醒 | 站立低头看手账 | `0.45 ≤ r < 0.995` | 3.6s 呼吸缩放 |
| `burn` 燃 | 跃起张臂 + 金光 | `r ≥ 0.995` | 2.4s 大起伏 + ±1° 摆动 |

`prefers-reduced-motion` 开着时全部关掉动效。

## 档位自适应

不是所有模型都发推理档位，所以按实际档位数降级：

| 模型情况 | 表现 |
|:--|:--|
| 没有 `reasoning`，或档位 < 2 | **完全不渲染**，不留空位 |
| 2 档 | 只出 困 / 燃 |
| 3 档 | 困 / 清醒 / 燃 |
| ≥ 4 档 | 四态全用 |
| 子智能体会话 | 不渲染 |

## 安装

包是标准 dsh bundle（`package.json` 的 `dsh.bundle.patch` 指向包内 `cordis.patch.yml`），装上去会自动 insert 一条 `ui-thinking-dial` 条目，不需要手改 profile 的 patch。

```powershell
# 从 npm 装（推荐）
dsh plugin --profile desktop add dsh-thinking-dial

# 或者 Git 仓库
dsh plugin --profile desktop add https://github.com/3410708040/dsh-thinking-dial.git

# 或者本地目录
dsh plugin --profile desktop add D:\path\to\dsh-thinking-dial
```

也可以在插件页点「添加插件」，把上面的包名或 URL 填进去。

手动安装（等价做法）：把包加进 profile 的 `dependencies`（`pnpm add`），再确认 `dsh.profile.bundles` 里出现 `dsh-thinking-dial`；不想走 bundles 的话，直接在 profile 的 `cordis.patch.yml` 末尾 insert 同样一条。

装完重启 dsh。

> **别忘了 `dependencies`。** 插件的「插件 → 已安装插件」页只列出 profile `dependencies` 里声明过的包（`dsh.profile.bundles` 只决定"是否加载"）。只写 `bundles` 不写依赖时，插件能正常生效，但插件页里看不到它、也没有开关。两条都齐才是完整安装。

## 升级

插件页的「更新」按钮只对官方按需插件开放，社区插件（包括本包）统一是**卸载后重新安装**：

```powershell
dsh plugin --profile desktop remove dsh-thinking-dial
dsh plugin --profile desktop add dsh-thinking-dial
```

从 npm 装的好处是这一步拿到的永远是最新发布版本；从 Git 装拿到的是某次提交，没有版本可比。

### 怎么知道该升级了

0.3.0 起插件自己会看一眼版本：每 6 小时最多向 npm registry 问一次最新版本（缓存写进 `sessionStorage`），有更新时在立绘上方显示一个小徽章 `v0.3.0 ↑`，点开是 GitHub 的 release 说明。

- 它**只看不问事**：不下载、不安装、不改你的 profile；升级动作永远是你自己执行上面那两条命令。
- 断网、registry 被墙、请求失败，一律什么也不显示，不会在界面上留红字。
- 不想让它联外网：`config` 里写 `checkUpdates: false`，连这个请求都不发。

## 反馈

Issues 只有两个模板，按用途选，空模板已关闭：

| 模板 | 用来报什么 | 会带上标签 |
|:--|:--|:--|
| **Bug report** | 立绘不显示、位置不对、切档不换姿势、加载失败 | `bug` + `needs-triage` |
| **Feature request** | 新形态、动效、位置尺寸、更多模型/皮肤兼容 | `enhancement` + `needs-triage` |

每条新 issue 会被自动分诊：补 `needs-triage` 标签，贴一条"记到的版本号 + 接下来会做什么 + 通常多久回应"的回复。所以哪怕维护者当天没上网，反馈也不会掉进黑洞——回来扫一遍带 `needs-triage` 的列表，欠了什么一目了然。

想只要个回音，在 issue 里回一句 `ping`。

维护者侧是这样跑的：每天自动巡检一次，**没有新情况就不发信**；周一固定一封周报，带近 7 天下载曲线、环比、新 issue 数、首次响应时长和 star 变化。处理完的 issue 打结论标签，改完在 CHANGELOG 记一条，推带 `[publish]` 的提交就自动发版。

## 配置

默认位置是按 1280px 宽窗口调好的，窄窗口可以调：

```yaml
- insert:
    - id: ui-thinking-dial
      name: dsh-thinking-dial
      config:
        offsetX: 402        # 相对输入框右边界的水平位移（px）
        offsetY: -122       # 相对输入框顶边的垂直位移（px，负数向上）
        height: 176         # 立绘高度（px）
        checkUpdates: true  # 是否允许检查新版本（false = 完全不发请求）
```

也可以不碰插件配置，在自定义 CSS 里覆盖变量：

```css
:root {
  --tdial-tx: 402px;
  --tdial-ty: -122px;
  --tdial-h: 176px;
}
```

## 换图 / 重新构建

`assets/faces/{sleep,half,open,burn}.webp` 是唯一素材源，四张都是透明背景 WebP。换图后：

```powershell
npm run build   # 把四张图 base64 内联进 lib/client.js
```

构建产物 `lib/client.js` 随包发布，所以**安装方不需要构建，也不需要任何静态资源路由**（对比：皮肤包用 webServer 注册资产前缀，这里直接把图塞进模块）。

做图建议：四张人像高度统一（当前 430px 原图 → 渲染 176px），去掉透明留白让底边齐平，否则切档时会忽高忽低。

## 本地开发：改完怎么挂进 profile

`dsh plugin add` 适合安装方；本地反复改代码时用同步脚本，一条命令把仓库镜像进 profile 并重建产物：

```powershell
powershell -File scripts/sync-profile.ps1              # 默认 desktop
powershell -File scripts/sync-profile.ps1 -Profile dev
```

然后重启 dsh（客户端 bundle 在启动时读取，改完不重启看不到效果）。

改完跑一条 `npm run verify`：它会依次构建、做语法检查、再把 `lib/client.js` 塞进一个桩环境里执行一遍（假的 `window.__ModuleLoader__`、假的 react），确认模块注册、`apply` / `inject` 导出、slot 注册都不炸。这一步不需要 dsh 开着，适合提交前随手跑。

为什么用镜像而不是把 `node_modules/dsh-thinking-dial` 做成 junction：dsh 运行时占着该目录，替换成 junction 会失败；镜像则原地覆盖文件，两种情况都能用。

## 目录结构

```
assets/faces/*.webp    四态原图（素材源）
assets/plugin-icon.png 插件图标
src/client.template.js 前端源码（FACES 占位，构建时注入）
scripts/build.mjs      构建：内联四态立绘 → lib/client.js
scripts/smoke-client.mjs 桩环境冒烟测试（不需要 dsh 在跑）
scripts/sync-profile.ps1 本地镜像到 profile + 触发构建
lib/client.js          构建产物（随包发布，不要在本地手改）
lib/index.js           host 侧空实现（本插件没有服务端逻辑）
cordis.patch.yml       bundle patch
.github/ISSUE_TEMPLATE  反馈表单（bug / feature，空模板已关闭）
.github/workflows       publish（发 npm）、release（建 Release）、triage（自动分诊）
```

## 开发注意（踩过的坑）

这些都是实测撞出来的，写下来省得下次再撞：

1. **包内别放未构建的 `client.js`**。dsh 的客户端模块发现会把包里的 `client.js` 当入口。模板必须叫别的名字（这里是 `src/client.template.js`），否则启动报 `__FACES_JSON__ is not defined`。
2. **内联替换要用 replaceAll**。占位符若在文件头注释里也出现过一次，`String.replace` 只换第一处，剩下的占位符就在运行时炸。
3. **client 工厂必须 `return module.exports`**。漏了会得到 `invalid plugin, expect function or object with "apply" method, received undefined`。
4. **`apply` 里不能直接读 `ctx.config`**，会抛 `cannot get property "config" without inject`。entry 的配置从 `apply(ctx, config)` 的第二个参数拿。
5. **不要同时用 bundle patch 和 profile `cordis.patch.yml` 挂同一个 id**。bundle 已经 insert 了 `ui-thinking-dial`，profile 里再写一条会撞 id。
6. `modelDirectories` 由 model-selection 提供，所以它写在 apply 内的 `ctx.inject` 里等待，**不要**放进 `exports.inject`——否则激活被上游插件卡住，界面永远停在 "Loading plugins"。
7. **手动改 profile 的 `package.json` 别写 BOM**。Windows PowerShell 5.1 的 `Set-Content -Encoding utf8` 会带 BOM，dsh 启动直接 `Unexpected token '﻿'` 整个 profile 挂掉、界面卡在 "Loading plugins"。要么用编辑器存成 UTF-8 无 BOM，要么用 `node -e` 写。

## 卸载

1. `dsh plugin --profile desktop remove dsh-thinking-dial`，或从 profile `dependencies` 里 `pnpm remove`；
2. 确认 profile 的 `cordis.patch.yml` / `dsh.profile.bundles` 里不再有 `dsh-thinking-dial` / `ui-thinking-dial`；
3. 重启 dsh。

## 已知边界

- 只认 adapter 真正上报的 `reasoning.efforts`；模型不发档位就没有东西可读（此时不渲染，而不是瞎猜）。
- 立绘用 `z-index: 60` 压住消息卡片，避免滚动时被半透明卡片盖住发蓝。
- 位置是常量偏移，不跟随窗口尺寸自适应；窗口明显变窄时需要调 `offsetX`。

## 素材署名

鲸鱼娘形象来自皮肤 [`@smalltailqwq/dsh-client-ui-skin-maid-atelier`](https://github.com/Small-tailqwq/dsh-deep-whale) 的立绘母版，四种姿势由该母版衍生。皮肤作者未参与本插件；如果你要再分发立绘，请遵守原作者的授权。

## 发布

发版走 npm **Trusted Publishing（GitHub Actions OIDC）**：不需要长期 token，也不需要仓库 secret `NPM_TOKEN`。

一次性前置条件：

1. npm 账号开启 2FA（`Settings → Two-Factor Authentication`，目前只支持 Security key / Windows Hello）
2. 包设置页 `Settings → Trusted Publisher` 绑定：`3410708040 / dsh-thinking-dial / publish.yml`，并勾选 Allow npm publish、Allow npm dist-tag

日常发版：

```powershell
# 1. 改 package.json 的 version（例如 0.2.2）并在 CHANGELOG.md 记一条
# 2. 提交 + 打 tag
git add -A
git commit -m "chore: release 0.2.2"
git tag v0.2.2
git push origin main --tags
```

CI 会依次跑 `npm run build`、`npm run check`、`npm publish --access public`，并自动生成 provenance 证明。若该版本**已经在 npm 上**（例如事后补打 tag、或重复触发），工作流只打印一条 notice 并跳过 publish，job 仍判定成功，不会出现红叉。验证：

```powershell
npm view dsh-thinking-dial version --registry=https://registry.npmjs.org/
```

**网络受限时的兜底**：如果 `git push` 到 `github.com:443` 被重置、tag 推不上去，在提交信息里加 `[publish]` 标记推 main，会触发同一套发布：

```powershell
git commit --allow-empty -m "[publish] release 0.2.2"
git push origin main
```

workflow 的三个触发条件：`v*` tag、手动 `workflow_dispatch`、main 上带 `[publish]` 的提交。因为带了"版本已存在则跳过"的守卫，这三种触发都可以重复执行，补打历史 tag 也是安全的。

版本变更见 [CHANGELOG.md](CHANGELOG.md)。

## License

MIT
