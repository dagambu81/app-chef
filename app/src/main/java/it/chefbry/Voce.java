package it.chefbry;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TreeMap;
import java.util.function.IntConsumer;

/** Ponte per la pagina: legge la ricetta con la voce migliore del tablet, anche senza rete, e tiene acceso lo schermo. */
public class Voce {
    /** Il motore con le voci italiane piu' naturali; se non c'e' si usa quello del tablet. */
    private static final String GOOGLE = "com.google.android.tts";
    private final Activity app;
    private final WebView web;
    private TextToSpeech tts;
    private boolean conGoogle = true;
    /** null = in avvio, poi se c'e' una voce italiana. Usati solo dal thread principale. */
    volatile Boolean italiano;
    /** Voce in uso, per le prove. */
    volatile String inUso;
    private final List<Runnable> attesa = new ArrayList<>();
    private int giro;

    Voce(Activity app, WebView web) {
        this.app = app;
        this.web = web;
    }

    /** Un pezzo di testo per riga. voce = codice scelto o vuoto per la migliore; rete = si possono usare le voci via internet. */
    @JavascriptInterface
    public void parla(String testo, float vel, String voce, boolean rete) {
        quandoPronta(true, mio -> {
            if (mio != giro) return; // nel frattempo si e' fermata la lettura o ne e' partita un'altra
            if (!italiano) {
                manca();
                return;
            }
            tts.setSpeechRate(vel);
            pronta(6, mio, () -> leggi(testo.split("\n"), 0, voce, rete && inRete()));
        });
    }

    /** Manda alla pagina le voci italiane pronte: vociPronte([{id, soloRete}]). */
    @JavascriptInterface
    public void elenco() {
        elenco(6);
    }

    /** Appena avviato, il motore puo' non avere ancora le voci: si richiede fino a sei volte. */
    private void elenco(int prove) {
        quandoPronta(false, mio -> {
            if (italiano && prove > 1 && italiane().isEmpty()) {
                web.postDelayed(() -> elenco(prove - 1), 700);
                return;
            }
            JSONArray l = new JSONArray();
            TreeMap<String, Boolean> m = new TreeMap<>();
            for (Voice v : italiane()) m.merge(base(v), v.isNetworkConnectionRequired(), (a, b) -> a && b);
            try {
                for (String k : m.keySet()) l.put(new JSONObject().put("id", k).put("soloRete", m.get(k)));
            } catch (JSONException ignored) {
                // valori sempre validi
            }
            web.evaluateJavascript("window.vociPronte && vociPronte(" + l + ")", null);
        });
    }

    /** Pagina del motore di voce da cui si scaricano le altre voci. */
    @JavascriptInterface
    public void scarica() {
        app.runOnUiThread(() -> {
            for (Intent i : new Intent[]{new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA).setPackage(GOOGLE),
                    new Intent("com.android.settings.TTS_SETTINGS"), new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA)}) {
                try {
                    app.startActivity(i);
                    return;
                } catch (ActivityNotFoundException | SecurityException ignored) {
                    // si prova la successiva
                }
            }
        });
    }

    @JavascriptInterface
    public void ferma() {
        app.runOnUiThread(() -> {
            giro++;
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

    private void quandoPronta(boolean lettura, IntConsumer f) {
        app.runOnUiThread(() -> {
            int mio = lettura ? ++giro : giro;
            Runnable r = () -> f.accept(mio);
            if (tts != null && italiano != null) {
                r.run();
                return;
            }
            attesa.add(r);
            if (tts == null) avvia();
        });
    }

    private void avvia() {
        TextToSpeech.OnInitListener l = esito -> web.post(() -> { // post: senza motore di voce la risposta arriva prima che tts sia assegnato
            if (tts == null) return;
            boolean ok = esito == TextToSpeech.SUCCESS && tts.setLanguage(Locale.ITALY) >= TextToSpeech.LANG_AVAILABLE;
            if (!ok && conGoogle) { // senza Google, o senza il suo italiano, si passa al motore del tablet
                conGoogle = false;
                tts.shutdown();
                avvia();
                return;
            }
            italiano = ok;
            List<Runnable> l2 = new ArrayList<>(attesa);
            attesa.clear();
            for (Runnable r : l2) if (italiano != null) r.run();
        });
        tts = conGoogle ? new TextToSpeech(app, l, GOOGLE) : new TextToSpeech(app, l);
    }

    /** Aspetta l'elenco delle voci, cosi' la prima frase ha gia' la voce scelta. */
    private void pronta(int prove, int mio, Runnable r) {
        if (mio != giro || tts == null) return;
        if (prove > 1 && italiane().isEmpty()) web.postDelayed(() -> pronta(prove - 1, mio, r), 700);
        else r.run();
    }

    private void leggi(String[] t, int da, String voce, boolean rete) {
        int mio = ++giro;
        Voice v = scegli(voce, rete);
        if (v != null) tts.setVoice(v);
        else tts.setLanguage(Locale.ITALY);
        inUso = v == null ? "" : v.getName();
        boolean viaRete = v != null && v.isNetworkConnectionRequired();
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String id) {
            }

            @Override
            public void onDone(String id) {
            }

            @Override
            public void onError(String id) {
                // la rete e' caduta: si riprende dallo stesso punto con la voce del tablet
                if (viaRete) web.post(() -> {
                    if (mio == giro && tts != null) leggi(t, Integer.parseInt(id), voce, false);
                });
            }
        });
        int modo = TextToSpeech.QUEUE_FLUSH;
        for (int i = da; i < t.length; i++) {
            tts.speak(t[i], modo, null, String.valueOf(i));
            modo = TextToSpeech.QUEUE_ADD;
        }
    }

    /** La stessa voce puo' esserci due volte, nel tablet e via internet: il codice in comune e' il nome senza la fine. */
    private static String base(Voice v) {
        return v.getName().replaceAll("-(local|network)$", "");
    }

    private List<Voice> italiane() {
        List<Voice> l = new ArrayList<>();
        Set<Voice> tutte = tts.getVoices();
        if (tutte == null) return l;
        for (Voice v : tutte) {
            if (!"it".equals(v.getLocale().getLanguage()) && !"ita".equals(v.getLocale().getLanguage())) continue;
            if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
            l.add(v);
        }
        // «it-IT-language» e' un doppione della voce predefinita
        boolean altre = false;
        for (Voice v : l) altre |= !v.getName().endsWith("-language");
        if (altre) l.removeIf(v -> v.getName().endsWith("-language"));
        return l;
    }

    private Voice scegli(String voce, boolean rete) {
        List<Voice> l = italiane();
        l.removeIf(v -> !rete && v.isNetworkConnectionRequired());
        List<Voice> sue = new ArrayList<>(l);
        sue.removeIf(v -> !base(v).equals(voce));
        if (!sue.isEmpty()) l = sue;
        if (l.isEmpty()) return null;
        Collections.sort(l, (a, b) -> a.getQuality() != b.getQuality() ? b.getQuality() - a.getQuality()
                : a.isNetworkConnectionRequired() != b.isNetworkConnectionRequired() ? (a.isNetworkConnectionRequired() ? -1 : 1)
                : preferita(a) != preferita(b) ? preferita(a) - preferita(b) : a.getName().compareTo(b.getName()));
        return l.get(0);
    }

    private static int preferita(Voice v) {
        String n = v.getName();
        return n.contains("-kda") ? 0 : n.contains("-itb") ? 1 : 2;
    }

    private boolean inRete() {
        ConnectivityManager c = app.getSystemService(ConnectivityManager.class);
        NetworkCapabilities n = c == null ? null : c.getNetworkCapabilities(c.getActiveNetwork());
        return n != null && n.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
    }

    private void manca() {
        // riprova la prossima volta: la voce potrebbe essere stata scaricata nel frattempo
        chiudi();
        web.evaluateJavascript("window.voceManca && voceManca()", null);
    }

    void chiudi() {
        if (tts != null) tts.shutdown();
        tts = null;
        italiano = null;
        conGoogle = true;
    }
}
