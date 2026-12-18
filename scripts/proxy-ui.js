/* 小Git书 Android 版 - 网络代理设置面板（由 prepare-web.mjs 注入）
 * 默认 http://127.0.0.1:7890。设置写入原生 AppProxy 插件并持久化。
 */
(function () {
  const DEFAULT = "http://127.0.0.1:7890";
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform &&
    window.Capacitor.isNativePlatform());

  let AppProxy = null;
  function plugin() {
    if (AppProxy) return AppProxy;
    if (!isNative || !window.Capacitor) return null;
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
      try {
        await p.setConfig({ enabled: cfg.enabled, url: cfg.url });
      } catch (e) { console.warn(e); }
    }
    try { localStorage.setItem("xgit_proxy_url", cfg.url); localStorage.setItem("xgit_proxy_enabled", String(cfg.enabled)); } catch (e) {}
  }

  const css = `
  #xgit-proxy-fab{position:fixed;right:14px;bottom:16px;z-index:9999;width:44px;height:44px;border-radius:50%;
    border:1px solid rgba(128,128,128,.35);background:var(--bg,#fff);color:var(--mut,#555);font-size:20px;
    box-shadow:0 2px 10px rgba(0,0,0,.18);cursor:pointer;display:flex;align-items:center;justify-content:center}
  #xgit-proxy-panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10000;width:min(92vw,420px);
    background:var(--bg,#fff);color:var(--fg,#222);border:1px solid rgba(128,128,128,.35);border-radius:14px;
    padding:20px;box-shadow:0 10px 40px rgba(0,0,0,.3);font-size:14px;line-height:1.6}
  #xgit-proxy-panel h3{margin:0 0 12px;font-size:16px}
  #xgit-proxy-panel label{display:flex;align-items:center;gap:8px;margin:10px 0}
  #xgit-proxy-panel input[type=text]{flex:1;min-width:0;padding:8px 10px;border:1px solid rgba(128,128,128,.45);
    border-radius:8px;background:transparent;color:inherit;font-size:14px}
  #xgit-proxy-panel .row{display:flex;gap:8px;margin-top:14px}
  #xgit-proxy-panel button{padding:8px 14px;border-radius:8px;border:1px solid rgba(128,128,128,.45);
    background:transparent;color:inherit;cursor:pointer;font-size:14px}
  #xgit-proxy-panel button.primary{background:#ff2848;color:#fff;border-color:#ff2848}
  #xgit-proxy-panel .hint{font-size:12px;opacity:.72;margin-top:10px}
  #xgit-proxy-mask{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.4)}`;

  /* Android 版：整体字号调小一档、间距收紧，缓解“字太大、铺得满” */
  const compactCss = `
  html{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}
  body{font-size:13px!important}
  header{height:auto!important;min-height:0!important}
  .side{padding-top:6px!important;padding-bottom:6px!important}
  .side a,.side button{padding:6px 10px!important;font-size:13px!important}
  main{padding-top:56px!important}
  .card,.list,.grid{gap:10px!important}
  h1{font-size:22px!important}
  h2{font-size:18px!important}
  h3{font-size:16px!important}
  p{line-height:1.5!important}
  @media (max-width:650px){
    body{font-size:12px!important}
    h1{font-size:20px!important}
  }`;

  function ensureDom() {
    if (document.getElementById("xgit-proxy-fab")) return;
    const style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);
    const compact = document.createElement("style"); compact.textContent = compactCss; document.head.appendChild(compact);

    const fab = document.createElement("button");
    fab.id = "xgit-proxy-fab"; fab.title = "网络代理"; fab.textContent = "⚙";
    document.body.appendChild(fab);

    const mask = document.createElement("div"); mask.id = "xgit-proxy-mask"; mask.hidden = true; document.body.appendChild(mask);
    const panel = document.createElement("div"); panel.id = "xgit-proxy-panel"; panel.hidden = true;
    panel.innerHTML = `
      <h3>网络代理设置</h3>
      <label><input type="checkbox" id="xgit-proxy-on" /> 启用代理</label>
      <label><input type="text" id="xgit-proxy-url" placeholder="${DEFAULT}" /></label>
      <div class="hint">用手机上的 Clash（如 FLClash）：请在那边开启 VPN，并在此<b>关闭代理</b>，重启应用即可，无需填地址。<br>
      用电脑上的 Clash：勾选启用，填电脑局域网 IP（如 http://192.168.1.5:7890），模拟器可用 http://10.0.2.2:7890。<br>
      默认 127.0.0.1:7890 仅当代理与本 App 在同一设备时有效。修改后需重启应用生效。</div>
      <div class="row">
        <button class="primary" id="xgit-proxy-save">保存</button>
        <button id="xgit-proxy-close">取消</button>
      </div>`;
    document.body.appendChild(panel);

    function open() {
      document.getElementById("xgit-proxy-on").checked = cfg.enabled;
      document.getElementById("xgit-proxy-url").value = cfg.url;
      panel.hidden = false; mask.hidden = false;
    }
    function close() { panel.hidden = true; mask.hidden = true; }
    fab.onclick = open;
    mask.onclick = close;
    document.getElementById("xgit-proxy-close").onclick = close;
    document.getElementById("xgit-proxy-save").onclick = async function () {
      cfg.enabled = document.getElementById("xgit-proxy-on").checked;
      cfg.url = document.getElementById("xgit-proxy-url").value.trim() || DEFAULT;
      await save();
      close();
      alert("代理设置已保存，请完全退出并重新打开应用使其生效。");
    };
  }

  function boot() {
    if (!isNative) return; // 浏览器预览时隐藏入口
    load().then(ensureDom);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
