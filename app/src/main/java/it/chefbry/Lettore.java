package it.chefbry;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Rect;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Ponte per la pagina: legge il testo di un'immagine sul dispositivo e risponde con fotoLetta(id, righe). */
public class Lettore {
    private final WebView web;
    private final TextRecognizer ocr = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);

    Lettore(WebView web) {
        this.web = web;
    }

    @JavascriptInterface
    public void leggi(String id, String base64) {
        try {
            byte[] b = Base64.decode(base64, Base64.DEFAULT);
            Bitmap foto = BitmapFactory.decodeByteArray(b, 0, b.length);
            ocr.process(InputImage.fromBitmap(foto, 0))
                    .addOnSuccessListener(t -> rispondi(id, righe(t)))
                    .addOnFailureListener(e -> rispondi(id, null));
        } catch (RuntimeException e) {
            rispondi(id, null);
        }
    }

    private static String righe(Text testo) {
        JSONArray out = new JSONArray();
        try {
            for (Text.TextBlock blocco : testo.getTextBlocks()) {
                for (Text.Line r : blocco.getLines()) {
                    Rect q = r.getBoundingBox();
                    if (q == null) continue;
                    out.put(new JSONObject().put("t", r.getText())
                            .put("x", q.left).put("y", q.top).put("w", q.width()).put("h", q.height()));
                }
            }
        } catch (JSONException e) {
            return null;
        }
        return out.toString();
    }

    private void rispondi(String id, String righe) {
        String js = "window.fotoLetta&&fotoLetta(" + JSONObject.quote(id) + ","
                + (righe == null ? "null" : JSONObject.quote(righe)) + ")";
        web.post(() -> web.evaluateJavascript(js, null));
    }
}
