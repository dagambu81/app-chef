package it.chefbry;

import android.app.Activity;
import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintJob;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

/** Ponte per la pagina: apre la stampa di Android, da cui si puo' anche salvare in PDF. */
public class Stampante {
    private final Activity app;
    private final WebView web;
    /** Ultima stampa avviata, serve alle prove. */
    volatile PrintJob ultima;

    Stampante(Activity app, WebView web) {
        this.app = app;
        this.web = web;
    }

    @JavascriptInterface
    public void stampa(String nome) {
        app.runOnUiThread(() -> {
            PrintManager pm = (PrintManager) app.getSystemService(Context.PRINT_SERVICE);
            PrintAttributes a = new PrintAttributes.Builder()
                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                    .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                    .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                    .build();
            ultima = pm.print(nome, web.createPrintDocumentAdapter(nome), a);
        });
    }
}
