package com.ximath.analysis;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.IOException;
import java.util.Collections;
import java.util.regex.Pattern;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ENTRY = "/assets/index.html";
    private static final int BACKGROUND = 0xfff8f7fc;
    private static final Pattern SPLASH_IMAGE = Pattern.compile("/assets/splash/[a-z-]+\\.jpg");
    private WebView webView;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BACKGROUND);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets safeArea = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(safeArea.left, safeArea.top, safeArea.right, safeArea.bottom);
                return WindowInsets.CONSUMED;
            });
        }

        webView = new WebView(this);
        webView.setBackgroundColor(BACKGROUND);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        webView.setWebViewClient(new CourseClient());

        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);

        if (state == null || webView.restoreState(state) == null) {
            webView.loadUrl("https://" + HOST + ENTRY);
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBackOrFinish);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        webView.saveState(state);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        goBackOrFinish();
    }

    private void goBackOrFinish() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            finish();
        }
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getEncodedAuthority());
    }

    private final class CourseClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (isLocal(uri) && ENTRY.equals(uri.getEncodedPath())) {
                return false;
            }
            if (request.isForMainFrame() && !isLocal(uri) && "https".equals(uri.getScheme())) {
                Intent open = new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE);
                try {
                    startActivity(open);
                } catch (ActivityNotFoundException error) {
                    Toast.makeText(MainActivity.this, "请安装浏览器以打开延伸阅读。", Toast.LENGTH_SHORT).show();
                }
            }
            return true;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            String path = uri.getEncodedPath();
            if (isLocal(uri) && path != null && "GET".equals(request.getMethod())) {
                String type;
                switch (path) {
                    case ENTRY:
                        type = "text/html";
                        break;
                    case "/assets/syllabus.js":
                    case "/assets/lesson-aids.js":
                    case "/assets/integral-syllabus.js":
                    case "/assets/knowledge-search.js":
                    case "/assets/dan-shufen.js":
                    case "/assets/flashcards.js":
                    case "/assets/lesson-motion.js":
                    case "/assets/cmc-practice.js":
                    case "/assets/putnam-practice.js":
                    case "/assets/cmc-expanded-practice.js":
                    case "/assets/imc-practice.js":
                    case "/assets/practice-revisions.js":
                    case "/assets/worked-examples.js":
                    case "/assets/ai-tutor.js":
                    case "/assets/tutor-study.js":
                    case "/assets/tutor-workspace.js":
                    case "/assets/dan-shufen-compact.js":
                    case "/assets/dan-shufen-workspace.js":
                        type = "text/javascript";
                        break;
                    case "/assets/ai-tutor.css":
                    case "/assets/dan-shufen-workspace.css":
                        type = "text/css";
                        break;
                    case "/assets/dan-shufen-mascot.svg":
                        type = "image/svg+xml";
                        break;
                    default:
                        type = SPLASH_IMAGE.matcher(path).matches() ? "image/jpeg" : null;
                }
                if (type != null) {
                    try {
                        String encoding = "image/jpeg".equals(type) ? null : "UTF-8";
                        return new WebResourceResponse(type, encoding,
                                getAssets().open(path.substring("/assets/".length())));
                    } catch (IOException error) {
                        // A missing bundled asset returns the local 404 below.
                    }
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                    Collections.emptyMap(), null);
        }
    }
}
