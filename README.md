# 小Git书 Android 版

把 [小Git书](https://github.com/bigww41/xiaogit) 封装成 Android 应用。**本地无需 Android Studio / JDK / SDK**，编译全部交给 GitHub Actions，产出可直接安装的 APK。

## 原理

- 上游 `xiaogit` 是一个纯前端单文件应用（`docs/index.html`），数据来自 GitHub 公开 API，AI 走 DeepSeek，无需后端。
- 本项目用 **Capacitor 7** 把该网页装进 Android WebView，并在原生层用 `ProxyController` 对 WebView 的**全部流量**（页面、GitHub API、README 图片、DeepSeek）统一设置 HTTP 代理。
- 前端在「设置」页底部保留一层代理设置区块（无悬浮按钮），配置写入原生插件并持久化。
- 界面按小红书风格定制：**双列瀑布流卡片** + **底部 Tab 导航**（左侧栏已移到底部），并修正了手机端字号偏大的问题。

## 目录

| 路径 | 作用 |
| --- | --- |
| `upstream/index.html` | 上游单文件网页副本（来自 `bigww41/xiaogit` 的 `docs/index.html`） |
| `scripts/proxy-ui.js` | 注入到网页的代理设置面板 |
| `scripts/prepare-web.mjs` | 把代理面板注入 upstream，生成 `www/index.html` |
| `www/` | Capacitor webDir（构建产物，由 prepare-web 生成） |
| `android/` | Capacitor 生成的原生工程（含 `AppProxyPlugin`，全局代理） |
| `.github/workflows/build-apk.yml` | 云端构建 APK 的工作流 |

## 构建 APK（无需本地环境）

1. 把本项目推送到 GitHub 仓库的 `main` 分支；推送会自动触发构建。
2. 打开仓库 **Actions** 页，等待 **Build Android APK** 运行完成。
3. 在本次运行页面底部 **Artifacts** 下载 `xiaogit-android-apk`，解压得到 `xiaogit-android-debug.apk`。
4. 在手机上允许「安装未知应用」后安装即可（Debug 签名，自用足够）。

也可在 Actions 页点 **Run workflow** 手动触发。打 `v*` 标签会把 APK 附加到对应 Release。

### 更新上游网页

把最新的 `docs/index.html` 覆盖到 `upstream/index.html`，然后：

```bash
npm install
npm run build     # 生成带代理面板的 www/index.html
npx cap sync android
git add -A && git commit -m "chore: update upstream web" && git push
```

推送后 CI 自动重新出包。

## 网络代理（重要）

- 默认代理：`http://127.0.0.1:7890`，应用启动即生效。
- 打开 App → 底部导航栏点 **设置** → 滑到页面最底部「调用记录」下方 → **网络代理** 区块，可开关代理、修改地址，保存后**完全退出并重新打开**应用生效。
- **推荐：用手机上的 Clash（FLClash 等）**
  - 在 FLClash 里开启 **VPN** 并连上节点，它会接管整机流量（含本 App 的 WebView）。
  - 在「设置 → 网络代理」里 **取消勾选「启用代理」**，重启应用即可。**无需在 App 内填任何地址**——VPN 已全局代理，再填 `127.0.0.1:7890` 反而会连不上（那指向手机自己）。
- **备选：用电脑上的 Clash**（App 内填地址，走 HTTP 代理）：
  - APK 装真机：填电脑的局域网 IP，如 `http://192.168.1.5:7890`，电脑 Clash 需开启「允许局域网连接」。
  - APK 跑模拟器：可试 `http://10.0.2.2:7890`。
- 代理协议支持 `http://` 与 `socks5://`；写 `127.0.0.1:7890` 会自动补 `http://`。
- 以上为自用侧载场景；修改后需完全退出并重新打开应用生效。

> 若本机网络本就能直连 GitHub API 与 raw.githubusercontent.com，关闭代理反而更省事。

## 已知限制

- Debug 签名 APK 仅适合自用/内部分发，不适合上架 Google Play（应用商店要求正式签名与原生体验审核）。
- 首次进入仍会显示上游的使用与隐私声明；收藏等数据保存在 App 本地存储。
- AI 功能需自行在应用内填写 DeepSeek API Key（保存在本机）。

## 许可

原创代码 MIT（见 [LICENSE](LICENSE)）。上游 `xiaogit` 及其 Lucide 图标的许可随网页一并保留。
