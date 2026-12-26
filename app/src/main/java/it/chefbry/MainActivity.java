package it.chefbry;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.content.FileProvider;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;

/** Mostra l'interfaccia inclusa nell'APK (assets/www): funziona anche senza rete. */
public class MainActivity extends Activity {
    /** Dominio riservato da Google alle risorse locali: non va mai in rete. */
    private static final String HOST = "appassets.androidplatform.net";
    private static final int FOTO = 1;
    private WebView web;
    Stampante stampante;
    Voce voce;
    /** Richiesta di foto in corso e file dove la fotocamera la salva. */
    private ValueCallback<Uri[]> scelta;
    private Uri scatto;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF052019); // stesso scuro della firma d'apertura, niente lampo bianco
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
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                return scegliFoto(cb, p.isCaptureEnabled());
            }
        });
        // solo le pagine incluse nell'APK vengono caricate qui: vedi shouldOverrideUrlLoading
        web.addJavascriptInterface(new Lettore(web), "Lettore");
        stampante = new Stampante(this, web);
        web.addJavascriptInterface(stampante, "Stampante");
        voce = new Voce(this, web);
        web.addJavascriptInterface(voce, "Voce");
        web.loadUrl("https://" + HOST + "/index.html");
    }

    /** Apre l'app Fotocamera (nessun permesso richiesto) oppure la galleria. */
    private boolean scegliFoto(ValueCallback<Uri[]> cb, boolean fotocamera) {
        if (scelta != null) scelta.onReceiveValue(null);
        scelta = cb;
        scatto = null;
        Intent i;
        if (fotocamera) {
            File dir = new File(getCacheDir(), "foto");
            dir.mkdirs();
            File[] vecchie = dir.listFiles();
            if (vecchie != null) for (File f : vecchie) f.delete();
            scatto = FileProvider.getUriForFile(this, "it.chefbry.foto", new File(dir, System.currentTimeMillis() + ".jpg"));
            i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, scatto)
                    .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } else {
            i = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
        }
        try {
            startActivityForResult(i, FOTO);
            return true;
        } catch (ActivityNotFoundException e) {
            scelta = null;
            return false;
        }
    }

    @Override
    protected void onActivityResult(int req, int esito, Intent dati) {
        super.onActivityResult(req, esito, dati);
        if (req != FOTO || scelta == null) return;
        Uri u = esito != RESULT_OK ? null : scatto != null ? scatto : dati != null ? dati.getData() : null;
        scelta.onReceiveValue(u == null ? null : new Uri[]{u});
        scelta = null;
    }

    private WebResourceResponse asset(String path) {
        try {
            if (path == null || path.contains("..")) throw new IOException();
            InputStream in = getAssets().open("www" + path);
            String mime = path.endsWith(".html") ? "text/html"
                    : path.endsWith(".js") ? "text/javascript"
                    : path.endsWith(".css") ? "text/css"
                    : path.endsWith(".png") ? "image/png"
                    : path.endsWith(".woff") ? "font/woff" : "application/json";
            return new WebResourceResponse(mime, path.endsWith(".png") || path.endsWith(".woff") ? null : "utf-8", in);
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
        voce.ferma();
        web.onPause();
        super.onPause();
    }

    /** Indietro chiude prima la finestra aperta, poi torna a Oggi, poi mette l'app in secondo piano. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.indietro ? indietro() : false", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        voce.chiudi();
        web.destroy();
        super.onDestroy();
    }
}
