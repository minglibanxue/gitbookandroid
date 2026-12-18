package com.minglibanxue.gitbookandroid;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import androidx.webkit.ProxyConfig;
import androidx.webkit.ProxyController;
import androidx.webkit.WebViewFeature;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.concurrent.Executor;

/**
 * 网络代理插件：把 WebView（含页面、GitHub API、图片、DeepSeek）的全部流量
 * 统一交给一个 HTTP 代理。默认 127.0.0.1:7890，用户可在设置页修改并持久化。
 */
@CapacitorPlugin(name = "AppProxy")
public class AppProxyPlugin extends Plugin {
    private static final String TAG = "AppProxy";
    private static final String PREFS = "appproxy";
    private static final String KEY_URL = "proxy_url";
    private static final String KEY_ENABLED = "proxy_enabled";
    public static final String DEFAULT_PROXY = "http://127.0.0.1:7890";

    /** 供 MainActivity 在 WebView 加载前调用，恢复持久化代理。 */
    public static void restore(Context context) {
        SharedPreferences p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        boolean enabled = p.getBoolean(KEY_ENABLED, true);
        String url = p.getString(KEY_URL, DEFAULT_PROXY);
        apply(context, enabled, url);
    }

    private static void apply(Context context, boolean enabled, String url) {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE)) {
            Log.w(TAG, "PROXY_OVERRIDE not supported on this WebView");
            return;
        }
        Executor executor = command -> new Handler(Looper.getMainLooper()).post(command);
        if (!enabled || url == null || url.trim().isEmpty()) {
            ProxyController.getInstance().clearProxyOverride(executor, () -> Log.i(TAG, "proxy cleared"));
            return;
        }
        try {
            String normalized = normalize(url);
            ProxyConfig config = new ProxyConfig.Builder()
                    .addProxyRule(normalized)
                    .addBypassRule("localhost")
                    .addBypassRule("127.0.0.1")
                    .addDirect()
                    .build();
            ProxyController.getInstance().setProxyOverride(config, executor,
                    () -> Log.i(TAG, "proxy set to " + normalized));
        } catch (Exception e) {
            Log.e(TAG, "failed to set proxy", e);
        }
    }

    /** 接受 127.0.0.1:7890 / http://host:port / socks5://host:port 等写法。 */
    private static String normalize(String raw) {
        String s = raw.trim();
        if (!s.contains("://")) s = "http://" + s;
        return s;
    }

    @PluginMethod
    public void getConfig(PluginCall call) {
        SharedPreferences p = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSObject ret = new JSObject();
        ret.put("enabled", p.getBoolean(KEY_ENABLED, true));
        ret.put("url", p.getString(KEY_URL, DEFAULT_PROXY));
        ret.put("supported", WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE));
        call.resolve(ret);
    }

    @PluginMethod
    public void setConfig(PluginCall call) {
        boolean enabled = call.getBoolean("enabled", true);
        String url = call.getString("url", DEFAULT_PROXY);
        getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
                .putBoolean(KEY_ENABLED, enabled).putString(KEY_URL, url).apply();
        apply(getContext(), enabled, url);
        JSObject ret = new JSObject();
        ret.put("enabled", enabled);
        ret.put("url", url);
        ret.put("applied", WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE));
        call.resolve(ret);
    }
}
