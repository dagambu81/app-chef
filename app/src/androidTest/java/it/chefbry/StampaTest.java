package it.chefbry;

import static org.junit.Assert.assertTrue;

import android.app.Instrumentation;
import android.content.Intent;
import android.print.PrintJob;
import android.view.ViewGroup;
import android.webkit.WebView;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Crea un menu, apre il menu per il cliente e avvia la stampa di Android. Lo schermo finisce in Download/stampa.png. */
@RunWith(AndroidJUnit4.class)
public class StampaTest {
    private final Instrumentation in = InstrumentationRegistry.getInstrumentation();
    private WebView web;

    private String js(String codice) throws Exception {
        CountDownLatch fine = new CountDownLatch(1);
        String[] r = new String[1];
        in.runOnMainSync(() -> web.evaluateJavascript(codice, v -> {
            r[0] = v;
            fine.countDown();
        }));
        fine.await(10, TimeUnit.SECONDS); // se la pagina si sta caricando la risposta puo' andare persa: vale null e attendi() riprova
        return r[0];
    }

    private void attendi(String codice, String atteso) throws Exception {
        String r = "";
        for (int i = 0; i < 60; i++) {
            r = js(codice);
            if (r != null && r.contains(atteso)) return;
            Thread.sleep(1000);
        }
        throw new AssertionError(codice + " = " + r);
    }

    @Test
    public void stampaIlMenu() throws Exception {
        Intent i = new Intent(in.getTargetContext(), MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        MainActivity a = (MainActivity) in.startActivitySync(i);
        web = (WebView) ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        attendi("String(document.readyState+!!window.Stampante)", "completetrue");
        String clic = "(s=>document.querySelector(s).click())";
        js(clic + "('[data-tab=frigo]')");
        js("if(document.querySelector('[data-a=demo]'))" + clic + "('[data-a=demo]')");
        js(clic + "('[data-tab=menu]')");
        js(clic + "('#ask button.go')");
        js(clic + "('[data-a=saveMenu]')");
        js(clic + "('[data-a=carta]')");
        js(clic + "('#kMini input[value=firma]')");
        attendi("String(document.querySelectorAll('#kCarta .pia').length)+document.fonts.check('16px MHanken')", "true");
        js(clic + "('[data-a=stampa]')");
        PrintJob p = null;
        for (int n = 0; n < 30 && p == null; n++) {
            Thread.sleep(500);
            p = a.stampante.ultima;
        }
        assertTrue("stampa non avviata", p != null && !p.isFailed());
        assertTrue(p.getInfo().getLabel(), p.getInfo().getLabel().startsWith("Lo Chèf Bry - Menu"));
        Thread.sleep(12000);
        in.getUiAutomation().executeShellCommand("screencap -p /sdcard/Download/stampa.png").close();
        Thread.sleep(3000);
        assertTrue("stampa fallita", !p.isFailed());
    }
}
