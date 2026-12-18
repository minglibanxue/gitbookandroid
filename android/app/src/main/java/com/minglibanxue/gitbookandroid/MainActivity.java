package com.minglibanxue.gitbookandroid;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // 必须在 super.onCreate 之前注册插件并恢复代理，
        // 这样 WebView 首次加载页面时代理已经生效。
        registerPlugin(AppProxyPlugin.class);
        AppProxyPlugin.restore(this);
        super.onCreate(savedInstanceState);

        // 固定网页缩放为 100%，避免继承系统字体缩放导致“字太大、排版被撑开”。
        getBridge().getWebView().getSettings().setTextZoom(100);
    }
}
