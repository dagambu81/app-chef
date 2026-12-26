# Lo Chèf Bry

App per lo chef: scorte con scadenze, ricette, proposta di menu e lista della spesa.

- **Tablet Android:** app installabile (`ChefBryApp.apk`), funziona anche senza internet.
- **PC Windows:** la stessa app da Chrome o Edge, installabile come programma.
- **Dati:** salvati sul dispositivo e allineati tramite un repository GitHub privato.
- **Aggiornamenti:** a ogni modifica su `main` GitHub crea la nuova versione. Il PC la prende da solo, il tablet mostra "Scarica e installa".

## Installazione (una volta sola)

### 1. Crea due repository su GitHub
- `app-chef`, **pubblico**: contiene solo il codice. Mai dati, token o chiavi.
- `app-chef-dati`, **privato**: contiene scorte, ricette e menu. Lascialo vuoto.

### 2. Crea la chiave di firma, sul PC
Estrai il progetto, apri PowerShell nella sua cartella ed esegui:

    powershell -ExecutionPolicy Bypass -File strumenti\crea-chiave.ps1

Si apre la cartella `Documenti\App Chef chiave`. Nel repository `app-chef` vai in **Settings > Secrets and variables > Actions > New repository secret** e crea due segreti, incollando il contenuto dei file:
- `CHIAVE_BASE64`
- `CHIAVE_PASSWORD`

Fai una copia di sicurezza della cartella. Se la perdi, il tablet non accetta più gli aggiornamenti: devi disinstallare e reinstallare l'app.

### 3. Attiva la versione PC
In `app-chef`: **Settings > Pages > Source: GitHub Actions**.

### 4. Carica il progetto nel ramo `main`
Dopo qualche minuto, in **Actions** i lavori devono essere verdi. L'APK è in **Releases**.

### 5. Crea il token per i dati
Su GitHub: **Settings (del tuo profilo) > Developer settings > Personal access tokens > Fine-grained tokens**.
- Repository access: **Only select repositories**, solo `app-chef-dati`
- Permissions > Contents: **Read and write**
- Fai un token per ogni dispositivo: se perdi il tablet, revochi solo il suo.

Alla scadenza del token l'app avvisa e continua a salvare sul dispositivo.

### 6. Installa e collega
- **Tablet:** apri la pagina Releases, scarica `ChefBryApp.apk`, aprilo e consenti l'installazione dal browser.
- **PC:** apri `https://TUO-UTENTE.github.io/app-chef/` e scegli "Installa app" nel browser.
- Su entrambi: **Impostazioni**, poi scrivi `TUO-UTENTE/app-chef-dati` e incolla il token.

## Come funziona la sincronizzazione
L'app invia le modifiche dopo pochi secondi e controlla le novità ogni minuto mentre è aperta. Se due dispositivi cambiano la stessa scheda, vince la modifica più recente: due scarichi dello stesso ingrediente fatti offline non si sommano. Il file `app-chef.json` conserva nello storico dei commit ogni versione dei dati.

## Ricette da foto
Sul tablet, **Ricette > Da foto**: si scatta la pagina, si racchiudono in un riquadro ingredienti, preparazione e nome, poi si controlla e si salva. Il testo viene letto sul tablet con ML Kit di Google, senza internet; la foto non viene inviata né salvata. ML Kit può mandare a Google statistiche tecniche d'uso, non le immagini.

## Foto del piatto finito
In una ricetta, **Foto del piatto**: si scatta o si sceglie una foto. L'app la riduce (1600 pixel al massimo) e la tiene sul dispositivo, così si vede anche senza rete; poi la invia nella cartella `foto/` del repository privato dei dati. Togliendola dalla ricetta il file resta su GitHub.

## Voce
Sul tablet l'app usa le voci italiane di Google (o quelle del sistema, se mancano), sul PC quelle del browser: in Microsoft Edge sono le più naturali. Con "Usa le voci via internet" il testo della ricetta passa dai server di Google o Microsoft; senza rete legge la voce del dispositivo.

## Novità
Ogni versione pubblicata si descrive in `app/src/main/assets/www/novita.js`: l'app la mostra in Impostazioni > Novità.

## Per chi sviluppa
L'interfaccia è in `app/src/main/assets/www`, usata sia dall'APK sia dal PC. Il progetto si apre con Android Studio. Prove della sincronizzazione: `node test/sync.test.js`. Prove della lettura foto: `node test/foto.test.js`. La prova su emulatore Android parte da sola quando cambia il codice Java.
