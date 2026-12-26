package it.chefbry;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.Instrumentation;
import android.content.Intent;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.WebView;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Ricetta letta a voce: il ponte risponde (voce italiana trovata, oppure avviso che manca) e lo schermo resta acceso. */
@RunWith(AndroidJUnit4.class)
public class VoceTest {
    private final Instrumentation in = InstrumentationRegistry.getInstrumentation();
    private WebView web;

    private String js(String codice) throws Exception {
        CountDownLatch fine = new CountDownLatch(1);
        String[] r = new String[1];
        in.runOnMainSync(() -> web.evaluateJavascript(codice, v -> {
            r[0] = v;
            fine.countDown();
        }));
        fine.await(10, TimeUnit.SECONDS); // come in StampaTest
        return String.valueOf(r[0]);
    }

    private static boolean acceso(MainActivity a) {
        return (a.getWindow().getAttributes().flags & WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) != 0;
    }

    @Test
    public void leggeLaRicetta() throws Exception {
        MainActivity a = (MainActivity) in.startActivitySync(new Intent(in.getTargetContext(), MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        web = (WebView) ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        for (int i = 0; i < 60 && !js("String(document.readyState+!!window.Voce)").contains("completetrue"); i++) Thread.sleep(1000);
        js("document.querySelector('[data-tab=frigo]').click()");
        js("if(document.querySelector('[data-a=demo]'))document.querySelector('[data-a=demo]').click()");
        js("document.querySelector('[data-tab=ricette]').click()");
        js("document.querySelector('.rc').click()");
        js("document.querySelector('[data-a=voApri]').click()");
        String esito = "";
        for (int i = 0; i < 30; i++) {
            Thread.sleep(1000);
            if (Boolean.TRUE.equals(a.voce.italiano)) esito = "voce";
            else if (js("document.getElementById('voErr').textContent").length() > 5) esito = "manca";
            if (!esito.isEmpty()) break;
        }
        android.util.Log.i("VoceTest", "esito=" + esito);
        assertTrue("nessuna risposta dalla voce", !esito.isEmpty());
        js("Lettura.voci(l=>{window.VOCI=l.map(v=>v.id+'='+v.nome+(v.soloRete?' (rete)':'')).join('; ')||'nessuna'})");
        String voci = "";
        for (int i = 0; i < 20 && (voci = js("window.VOCI||''")).length() < 4; i++) Thread.sleep(1000);
        assertTrue("elenco delle voci senza risposta", voci.length() > 3);
        if (esito.equals("voce")) assertTrue("nessuna voce nell'elenco", !voci.contains("nessuna"));
        for (int i = 0; i < 10 && a.voce.inUso == null; i++) Thread.sleep(500);
        android.util.Log.i("VoceTest", "in uso=" + a.voce.inUso + " voci=" + voci);
        if (esito.equals("voce")) assertTrue("letta con la voce predefinita: " + a.voce.inUso, a.voce.inUso != null && a.voce.inUso.contains("-x-"));
        assertTrue("schermo non tenuto acceso", acceso(a));
        js("document.querySelector('#voAvanti').click()");
        assertTrue(js("document.getElementById('voN').textContent").contains("Passaggio 1"));
        assertEquals("true", js("indietro()"));
        Thread.sleep(1500);
        assertTrue("schermo rimasto acceso", !acceso(a));
    }
}
