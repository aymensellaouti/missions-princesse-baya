package APP_ID;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.widget.Toast;
import com.getcapacitor.BridgeActivity;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

// La WebView ignore les liens « télécharger » : on copie le fichier embarqué (les PDF des bandes
// dessinées) dans le dossier Téléchargements de l'appareil. Aucune permission, aucun réseau.
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getBridge().getWebView().setDownloadListener((url, agent, disposition, type, taille) -> enregistrer(Uri.parse(url)));
    }

    private void enregistrer(Uri url) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            annoncer("Cette version d'Android ne permet pas d'enregistrer le PDF. Il est aussi sur le site du jeu.");
            return;
        }
        String nom = url.getLastPathSegment();
        ContentValues fiche = new ContentValues();
        fiche.put(MediaStore.Downloads.DISPLAY_NAME, nom);
        fiche.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
        fiche.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        ContentResolver depot = getContentResolver();
        Uri cible = depot.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, fiche);
        if (cible == null) {
            annoncer("Le PDF n'a pas pu être enregistré.");
            return;
        }
        try (InputStream entree = getAssets().open("public" + url.getPath()); OutputStream sortie = depot.openOutputStream(cible)) {
            byte[] bloc = new byte[65536];
            for (int n = entree.read(bloc); n > 0; n = entree.read(bloc)) sortie.write(bloc, 0, n);
            annoncer("PDF enregistré dans Téléchargements : " + nom);
        } catch (IOException e) {
            depot.delete(cible, null, null);
            annoncer("Le PDF n'a pas pu être enregistré.");
        }
    }

    private void annoncer(String message) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }
}
