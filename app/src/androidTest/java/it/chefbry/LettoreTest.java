package it.chefbry;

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

/** Prova l'app vera: apre la pagina, disegna una ricetta, la fa leggere e controlla la risposta. */
@RunWith(AndroidJUnit4.class)
public class LettoreTest {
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

    private String attendi(String codice, String atteso) throws Exception {
        String r = "";
        for (int i = 0; i < 60; i++) {
            r = js(codice);
            if (r != null && r.toLowerCase().contains(atteso)) return r;
            Thread.sleep(1000);
        }
        throw new AssertionError(codice + " = " + r);
    }

    @Test
    public void leggeUnaRicetta() throws Exception {
        Intent i = new Intent(in.getTargetContext(), MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        MainActivity a = (MainActivity) in.startActivitySync(i);
        web = (WebView) ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        attendi("String(document.readyState+!!window.Lettore+!document.getElementById('bFoto').hidden)", "completetruetrue");
        js("{const c=document.createElement('canvas');c.width=1000;c.height=300;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1000,300);"
                + "x.fillStyle='#000';x.font='48px serif';x.fillText('Ingredienti per 4 persone:',30,80);x.fillText('320 g di riso, 2 cipolle, sale',30,160);"
                + "window.fotoLetta=(n,r)=>{window.ESITO=n+JSON.stringify(Foto2Ricetta.ingredienti(JSON.parse(r)))};Lettore.leggi('prova',c.toDataURL('image/jpeg',.92).split(',')[1])}");
        String r = attendi("String(window.ESITO)", "riso");
        assertTrue(r, r.contains("320") && r.contains("cipolle"));
    }
}
