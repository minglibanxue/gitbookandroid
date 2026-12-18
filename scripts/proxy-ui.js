/* 小Git书 Android 版 - 网络代理设置面板（由 prepare-web.mjs 注入）
 * 仅在“设置”页的“调用记录”下方显示“网络代理”区块；首页与其他页面不显示。
 * 不添加任何悬浮按钮或弹窗。默认 http://127.0.0.1:7890；
 * 配置写入原生 AppProxy 插件并持久化。
 */
(function () {
  const DEFAULT = "http://127.0.0.1:7890";

  let AppProxy = null;
  function plugin() {
    if (AppProxy) return AppProxy;
    if (!window.Capacitor) return null;
    try {
      if (window.Capacitor.Plugins && window.Capacitor.Plugins.AppProxy) {
        AppProxy = window.Capacitor.Plugins.AppProxy;
      } else if (typeof window.Capacitor.registerPlugin === "function") {
        AppProxy = window.Capacitor.registerPlugin("AppProxy");
      }
    } catch (e) { console.warn("AppProxy plugin unavailable", e); }
    return AppProxy;
  }

  const cfg = { enabled: true, url: DEFAULT };
  async function load() {
    const p = plugin();
    if (!p) return;
    try {
      const r = await p.getConfig();
      cfg.enabled = r.enabled !== false;
      cfg.url = r.url || DEFAULT;
    } catch (e) { console.warn(e); }
  }
  async function save() {
    const p = plugin();
    if (p) {
      try { await p.setConfig({ enabled: cfg.enabled, url: cfg.url }); }
      catch (e) { console.warn(e); }
    }
    try { localStorage.setItem("xgit_proxy_url", cfg.url); localStorage.setItem("xgit_proxy_enabled", String(cfg.enabled)); } catch (e) {}
  }

  // ===== Android 版样式：小红书风格（底部导航 + 双栏卡片）+ 代理区块 + 字体紧凑 =====
  const androidCss = `
  /* --- 字体紧凑：缓解“字太大、铺得满” --- */
  html{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}
  body{font-size:13px!important}
  h1{font-size:21px!important}
  h2{font-size:18px!important}
  h3{font-size:15px!important}
  p{line-height:1.5!important}

  /* --- 左侧导航改底部 Tab 栏（小红书样式） --- */
  aside{
    top:auto!important;left:0!important;right:0!important;bottom:0!important;
    width:100%!important;height:58px!important;padding:0 2px!important;
    flex-direction:row!important;align-items:center!important;justify-content:space-around!important;
    gap:0!important;overflow:visible!important;
    background:#fff!important;border-top:1px solid rgba(0,0,0,.08)!important;
    box-shadow:0 -2px 14px rgba(0,0,0,.06)!important;z-index:50!important;
  }
  aside button{
    flex:1 1 0!important;min-width:0!important;padding:6px 1px 5px!important;
    flex-direction:column!important;justify-content:center!important;align-items:center!important;
    gap:2px!important;border-radius:0!important;font-size:10px!important;line-height:1.2!important;
    font-weight:500!important;color:#8a8a93!important;white-space:nowrap!important;
  }
  aside button svg{width:21px!important;height:21px!important}
  aside button.active{background:transparent!important;color:var(--red)!important;font-weight:600!important}
  aside button.active svg{stroke:var(--red)!important}
  aside button:nth-child(4) svg{color:inherit!important}
  aside hr,aside small{display:none!important}
  aside>div[style*="flex"]{display:none!important}
  /* 顶部已有设置入口，底部“设置”项隐藏 */
  aside button[data-nav="设置"]{display:none!important}

  /* 主内容让出底部 Tab 高度，去掉左侧留白 */
  main{margin-left:0!important;padding:64px 10px 74px!important}

  /* 顶部 header：去掉品牌 Logo（小猫+小Git书）与右上角小猫头像，搜索框占满 */
  header{padding-left:12px!important;padding-right:12px!important}
  header .logo{display:none!important}
  header .account .avatar{display:none!important}
  header #search{flex:1!important}
  header #search input{flex:1!important;min-width:0!important}

  /* --- 双栏瀑布流卡片（小红书风格） --- */
  #feed{padding:0!important}
  .feed-group{gap:9px!important}
  article{margin-bottom:13px!important}
  .cover{border-radius:10px!important}
  .cover:after{background:linear-gradient(transparent 70%,#05051180)!important}
  article h3{font-size:14px!important;line-height:1.35!important;margin:7px 2px 6px!important;
    font-weight:700!important;color:#1d1d21!important;
    display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important}
  .summary{display:none!important}
  .meta{margin:0 2px!important;font-size:11px!important;gap:5px!important;color:#8a8a93!important}
  .meta img,.face{width:19px!important;height:19px!important}
  .meta svg{width:15px!important;height:15px!important}
  /* 卡片封面左下的仓库名去掉（卡片底部标题处已显示项目名） */
  .cover>.repo{display:none!important}
  .tag{top:8px!important;right:8px!important;font-size:11px!important}
  /* 卡片左上本地收藏按钮（与右侧星星对称），免进详情 */
  .cover>.card-fav{position:absolute!important;z-index:3;left:8px!important;top:8px!important;
    right:auto!important;bottom:auto!important;opacity:1!important;
    width:30px!important;height:30px!important;padding:7px!important;border-radius:50%!important;
    background:rgba(17,17,24,.5)!important;backdrop-filter:blur(8px)!important;
    display:flex!important;align-items:center!important;justify-content:center!important;color:#fff!important}
  .cover>.card-fav svg{width:15px!important;height:15px!important;stroke:#fff!important;fill:none!important}
  .cover>.card-fav.on{background:rgba(255,40,72,.92)!important}
  .cover>.card-fav.on svg{fill:#fff!important;stroke:#fff!important}
  .card,.list,.grid{gap:10px!important}

  /* --- 代理区块样式（设置页内） --- */
  #xgit-proxy-settings{padding-top:14px!important;margin-top:6px!important;border-top:1px solid #eee!important}
  #xgit-proxy-settings h3{font-size:15px!important}
  #xgit-proxy-settings .px-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  #xgit-proxy-settings .px-row input[type=text]{flex:1;min-width:150px;padding:8px 10px;
    border:1px solid rgba(128,128,128,.45);border-radius:8px;background:transparent;color:inherit;font-size:13px}
  #xgit-proxy-settings .px-saved{color:#04a763;font-size:12px}`;

  const hintText = `手机 Clash（FLClash）：在 FLClash 开 VPN 后，此处请<b>关闭代理</b>，无需填地址。<br>
    电脑 Clash：勾选启用，填电脑局域网 IP（如 http://192.168.1.5:7890），模拟器可用 http://10.0.2.2:7890。<br>
    默认 127.0.0.1:7890 仅在代理与本 App 同设备时有效；修改后需重启应用生效。`;

  function buildSettingsBlock() {
    const wrap = document.createElement("div");
    wrap.className = "prefs";
    wrap.id = "xgit-proxy-settings";
    wrap.innerHTML = `
      <h3>网络代理</h3>
      <label><input type="checkbox" id="px-on" ${cfg.enabled ? "checked" : ""}/> 启用代理</label>
      <div class="px-row"><input type="text" id="px-url" placeholder="${DEFAULT}" value="${cfg.url}"/>
        <button class="pill" id="px-apply">保存代理</button><span class="px-saved" id="px-saved"></span></div>
      <small>${hintText}</small>`;
    return wrap;
  }

  function injectIntoSettings() {
    if (document.getElementById("xgit-proxy-settings")) return;
    const host = document.getElementById("top") || document.body;
    if (!host) return;
    // 只在设置页注入：寻找“调用记录”标题；首页等其他页面没有此标题，直接跳过
    const logHead = Array.from(host.querySelectorAll("h3"))
      .find((h) => (h.textContent || "").includes("调用记录"));
    if (!logHead) return;
    // 插到“调用记录”所在 panel 的末尾（即调用记录日志下方 = 设置页最后）
    const panel = logHead.closest(".panel") || logHead.parentElement;
    const block = buildSettingsBlock();
    panel.appendChild(block);

    const on = block.querySelector("#px-on");
    const url = block.querySelector("#px-url");
    const apply = block.querySelector("#px-apply");
    const saved = block.querySelector("#px-saved");
    on.onchange = () => { cfg.enabled = on.checked; };
    apply.onclick = async () => {
      cfg.enabled = on.checked;
      cfg.url = url.value.trim() || DEFAULT;
      await save();
      saved.textContent = "已保存 ✓";
      setTimeout(() => { saved.textContent = ""; }, 2500);
    };
  }

  function injectStyles() {
    if (document.getElementById("xgit-android-style")) return;
    const style = document.createElement("style");
    style.id = "xgit-android-style";
    style.textContent = androidCss;
    document.head.appendChild(style);
  }

  function boot() {
    injectStyles();
    load().then(() => { injectIntoSettings(); });
    const target = document.getElementById("top") || document.body;
    const obs = new MutationObserver(() => { injectIntoSettings(); });
    obs.observe(target, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
