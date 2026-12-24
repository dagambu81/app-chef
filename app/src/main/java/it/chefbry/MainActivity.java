package it.chefbry;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;

/** Mostra l'interfaccia inclusa nell'APK (assets/www): funziona anche senza rete. */
public class MainActivity extends Activity {
    /** Dominio riservato da Google alle risorse locali: non va mai in rete. */
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return HOST.equals(r.getUrl().getHost()) ? asset(r.getUrl().getPath()) : null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                if ("https".equals(u.getScheme())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, u));
                    } catch (ActivityNotFoundException ignored) {
                        // nessun browser installato
                    }
                }
                return true;
            }
        });
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private WebResourceResponse asset(String path) {
        try {
            if (path == null || path.contains("..")) throw new IOException();
            InputStream in = getAssets().open("www" + path);
            String mime = path.endsWith(".html") ? "text/html"
                    : path.endsWith(".js") ? "text/javascript"
                    : path.endsWith(".css") ? "text/css"
                    : path.endsWith(".png") ? "image/png" : "application/json";
            return new WebResourceResponse(mime, path.endsWith(".png") ? null : "utf-8", in);
        } catch (IOException e) {
            WebResourceResponse no = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            no.setStatusCodeAndReasonPhrase(404, "Not Found");
            return no;
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    /** Indietro chiude prima la finestra aperta, poi torna al frigo, poi mette l'app in secondo piano. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.indietro ? indietro() : false", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
