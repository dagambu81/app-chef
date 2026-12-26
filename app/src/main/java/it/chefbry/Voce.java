package it.chefbry;

import android.app.Activity;
import android.speech.tts.TextToSpeech;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import java.util.Locale;

/** Ponte per la pagina: legge la ricetta con la voce del tablet, anche senza rete, e tiene acceso lo schermo. */
public class Voce {
    private final Activity app;
    private final WebView web;
    private TextToSpeech tts;
    /** null = in avvio, poi se c'e' una voce italiana. Usati solo dal thread principale. */
    volatile Boolean italiano;
    private String attesa;
    private float velocita = 1f;

    Voce(Activity app, WebView web) {
        this.app = app;
        this.web = web;
    }

    /** Una frase per riga. */
    @JavascriptInterface
    public void parla(String testo, float vel) {
        app.runOnUiThread(() -> {
            attesa = testo;
            velocita = vel;
            if (tts == null) avvia();
            else if (italiano != null) leggi();
        });
    }

    @JavascriptInterface
    public void ferma() {
        app.runOnUiThread(() -> {
            attesa = null;
            if (tts != null) tts.stop();
        });
    }

    @JavascriptInterface
    public void schermo(boolean acceso) {
        app.runOnUiThread(() -> {
            if (acceso) app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else app.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

    private void avvia() {
        tts = new TextToSpeech(app, esito -> web.post(() -> { // post: senza motore di voce la risposta arriva prima che tts sia assegnato
            if (tts == null) return;
            italiano = esito == TextToSpeech.SUCCESS && tts.setLanguage(Locale.ITALY) >= TextToSpeech.LANG_AVAILABLE;
            leggi();
        }));
    }

    private void leggi() {
        if (attesa == null) return;
        String t = attesa;
        attesa = null;
        if (!italiano) {
            // riprova la prossima volta: la voce potrebbe essere stata scaricata nel frattempo
            chiudi();
            web.evaluateJavascript("window.voceManca && voceManca()", null);
            return;
        }
        tts.setSpeechRate(velocita);
        int modo = TextToSpeech.QUEUE_FLUSH;
        for (String f : t.split("\\n")) {
            tts.speak(f, modo, null, "f");
            modo = TextToSpeech.QUEUE_ADD;
        }
    }

    void chiudi() {
        if (tts != null) tts.shutdown();
        tts = null;
        italiano = null;
    }
}
