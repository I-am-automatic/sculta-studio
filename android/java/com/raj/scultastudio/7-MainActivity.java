package com.raj.scultastudio;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.security.SecureRandom;
import java.util.Collections;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

public class MainActivity extends Activity {

    private static final String TAG = "ScultaStudio";
    private static final String HOST = "appassets.androidplatform.net";
    private static final int FILE_PICKER = 1001;

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private McpServer mcp;
    private String mcpToken;
    private int mcpPort = 0;

    private static final Map<String, String> MIME = new HashMap<>();
    static {
        MIME.put("html", "text/html");
        MIME.put("js", "application/javascript");
        MIME.put("mjs", "application/javascript");
        MIME.put("css", "text/css");
        MIME.put("json", "application/json");
        MIME.put("wasm", "application/wasm");
        MIME.put("png", "image/png");
        MIME.put("jpg", "image/jpeg");
        MIME.put("svg", "image/svg+xml");
        MIME.put("txt", "text/plain");
        MIME.put("md", "text/plain");
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFF070B10);
        web = new WebView(this);
        web.setBackgroundColor(0xFF070B10);
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setTextZoom(100);
        if (Build.VERSION.SDK_INT >= 26) {
            s.setSafeBrowsingEnabled(false);
        }
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        web.addJavascriptInterface(new Bridge(), "AndroidBridge");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (u != null && HOST.equals(u.getHost())) {
                    String path = u.getPath();
                    if (path != null && path.startsWith("/assets/www/")) {
                        String rel = path.substring("/assets/www/".length());
                        if (rel.isEmpty() || rel.endsWith("/")) rel = rel + "index.html";
                        try {
                            InputStream in = getAssets().open("www/" + rel);
                            String ext = rel.contains(".") ? rel.substring(rel.lastIndexOf('.') + 1).toLowerCase() : "";
                            String mime = MIME.containsKey(ext) ? MIME.get(ext) : "application/octet-stream";
                            String enc = ("text/html".equals(mime) || "text/css".equals(mime)
                                    || "application/javascript".equals(mime) || "application/json".equals(mime)
                                    || "text/plain".equals(mime) || "image/svg+xml".equals(mime)) ? "utf-8" : null;
                            Map<String, String> headers = new HashMap<>();
                            headers.put("Cache-Control", "no-store");
                            return new WebResourceResponse(mime, enc, 200, "OK", headers, in);
                        } catch (IOException e) {
                            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                                    new HashMap<String, String>(), new ByteArrayInputStream("missing".getBytes()));
                        }
                    }
                }
                return null;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.d(TAG, "js: " + m.message() + " @" + m.lineNumber());
                return true;
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                        "model/gltf-binary", "model/gltf+json", "application/octet-stream", "text/plain", "*/*"
                });
                try {
                    startActivityForResult(Intent.createChooser(intent, "Select a 3D file"), FILE_PICKER);
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });

        web.loadUrl("https://" + HOST + "/assets/www/index.html");
        startMcp();
    }

    /* ---------------- MCP server ---------------- */

    private void startMcp() {
        SharedPreferences prefs = getSharedPreferences("sculta", MODE_PRIVATE);
        mcpToken = prefs.getString("mcp_token", null);
        if (mcpToken == null || mcpToken.length() < 16) {
            mcpToken = randomToken();
            prefs.edit().putString("mcp_token", mcpToken).apply();
        }
        McpServer.JsCaller caller = this::callJs;
        for (int p = 8737; p < 8750; p++) {
            try {
                mcp = new McpServer(p, mcpToken, caller);
                mcp.start();
                mcpPort = p;
                Log.i(TAG, "MCP listening on " + p);
                break;
            } catch (IOException e) {
                Log.w(TAG, "port " + p + " busy");
            }
        }
        if (mcp == null) Log.e(TAG, "MCP server could not start");
    }

    private static String randomToken() {
        byte[] b = new byte[16];
        new SecureRandom().nextBytes(b);
        StringBuilder sb = new StringBuilder();
        for (byte x : b) sb.append(String.format("%02x", x));
        return sb.toString();
    }

    /** Called from the MCP server thread: runs the bridge on the UI thread and waits for its result. */
    private String callJs(String payloadJson) {
        final String[] out = new String[1];
        final CountDownLatch latch = new CountDownLatch(1);
        runOnUiThread(() -> {
            try {
                String js = "window.__scultaMcp ? JSON.stringify(window.__scultaMcp(" + payloadJson + ")) : JSON.stringify({text:'app is still starting',isError:true})";
                web.evaluateJavascript(js, value -> {
                    out[0] = decodeJsString(value);
                    latch.countDown();
                });
            } catch (Throwable t) {
                out[0] = "{\"text\":\"bridge error\",\"isError\":true}";
                latch.countDown();
            }
        });
        try {
            if (!latch.await(60, TimeUnit.SECONDS)) return "{\"text\":\"engine timeout\",\"isError\":true}";
        } catch (InterruptedException e) {
            return "{\"text\":\"interrupted\",\"isError\":true}";
        }
        return out[0] == null ? "{\"text\":\"no response\",\"isError\":true}" : out[0];
    }

    /** evaluateJavascript returns a JSON-encoded value: unwrap a string, pass objects through. */
    private static String decodeJsString(String value) {
        if (value == null) return null;
        if (value.length() >= 2 && value.startsWith("\"") && value.endsWith("\"")) {
            try {
                return new org.json.JSONArray("[" + value + "]").getString(0);
            } catch (Exception e) {
                return value;
            }
        }
        return value;
    }

    public String localIp() {
        try {
            Enumeration<NetworkInterface> ifs = NetworkInterface.getNetworkInterfaces();
            for (NetworkInterface ni : Collections.list(ifs)) {
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InetAddress addr : Collections.list(ni.getInetAddresses())) {
                    if (addr instanceof Inet4Address && addr.isSiteLocalAddress()) {
                        return addr.getHostAddress();
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return "127.0.0.1";
    }

    /* ---------------- JS bridge ---------------- */

    private class Bridge {
        @JavascriptInterface
        public String saveFile(String name, String mime, String base64) {
            try {
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                String path = writeDownload(name, mime, bytes);
                return path;
            } catch (Exception e) {
                Log.e(TAG, "save failed", e);
                return "ERR " + e.getMessage();
            }
        }

        @JavascriptInterface
        public String mcpInfo() {
            try {
                JSONObject o = new JSONObject();
                o.put("running", mcp != null);
                o.put("port", mcpPort);
                o.put("ip", localIp());
                o.put("token", mcpToken == null ? "" : mcpToken);
                o.put("url", mcpPort > 0 ? "http://" + localIp() + ":" + mcpPort + "/mcp" : "");
                return o.toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public String appVersion() {
            return "1.0.0";
        }
    }

    private String writeDownload(String name, String mime, byte[] bytes) throws IOException {
        String safe = name.replaceAll("[^A-Za-z0-9._-]", "_");
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.MediaColumns.DISPLAY_NAME, safe);
            cv.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/ScultaStudio");
            Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
            if (uri == null) throw new IOException("could not create download entry");
            try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                if (os == null) throw new IOException("no stream");
                os.write(bytes);
            }
            return "Downloads/ScultaStudio/" + safe;
        }
        File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "ScultaStudio");
        if (!dir.exists() && !dir.mkdirs()) throw new IOException("could not create folder");
        File f = new File(dir, safe);
        try (FileOutputStream fos = new FileOutputStream(f)) {
            fos.write(bytes);
        }
        return f.getAbsolutePath();
    }

    /* ---------------- lifecycle ---------------- */

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_PICKER) {
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getData() != null) {
                    result = new Uri[]{data.getData()};
                } else if (data.getClipData() != null) {
                    int n = data.getClipData().getItemCount();
                    result = new Uri[n];
                    for (int i = 0; i < n; i++) result[i] = data.getClipData().getItemAt(i).getUri();
                }
            }
            if (fileCallback != null) {
                fileCallback.onReceiveValue(result);
                fileCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && web != null && web.canGoBack()) {
            web.goBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onDestroy() {
        if (mcp != null) mcp.stop();
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
