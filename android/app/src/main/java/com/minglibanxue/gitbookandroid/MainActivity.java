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
    }
}
