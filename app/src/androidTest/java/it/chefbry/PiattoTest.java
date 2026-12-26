package it.chefbry;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.app.Instrumentation;
import android.content.Intent;
import android.view.ViewGroup;
import android.webkit.WebView;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.junit.Test;
import org.junit.runner.RunWith;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Foto del piatto finito: si riduce, si salva sul tablet e c'e' ancora dopo la riapertura. */
@RunWith(AndroidJUnit4.class)
public class PiattoTest {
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

    private String attendi(String codice, String atteso) throws Exception {
        String r = "";
        for (int i = 0; i < 40; i++) {
            r = js(codice);
            if (r.contains(atteso)) return r;
            Thread.sleep(1000);
        }
        throw new AssertionError(codice + " = " + r);
    }

    @Test
    public void salvaLaFotoDelPiatto() throws Exception {
        MainActivity a = (MainActivity) in.startActivitySync(new Intent(in.getTargetContext(), MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        web = (WebView) ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        attendi("String(document.readyState+(typeof Piatto!=='undefined'&&Piatto.pronto()))", "completetrue");
        js("{const c=document.createElement('canvas');c.width=4000;c.height=3000;const x=c.getContext('2d');x.fillStyle='#386';x.fillRect(0,0,4000,3000);"
                + "c.toBlob(b=>Piatto.nuova(b,'provafoto1').then(()=>Piatto.b64('provafoto1')).then(t=>{window.FATTO=t.slice(0,4)},e=>{window.FATTO='errore '+e}),'image/jpeg',.9)}");
        attendi("String(window.FATTO)", "/9j/");
        js("window.VECCHIA=1;location.reload()");
        attendi("String(window.VECCHIA)+(typeof Piatto!=='undefined'&&Piatto.qui('provafoto1')&&Piatto.mini.has('provafoto1'))", "undefinedtrue");
        js("Piatto.grande('provafoto1').then(b=>createImageBitmap(b)).then(i=>{window.MISURA=i.width+'x'+i.height},e=>{window.MISURA='errore '+e})");
        attendi("String(window.MISURA)", "1600x1200");
        // la foto fatta con la fotocamera passa da qui: il campo deve chiedere la fotocamera
        assertEquals("true", js("!document.getElementById('pScatta').parentNode.hidden&&document.getElementById('pScatta').hasAttribute('capture')"));
    }
}
