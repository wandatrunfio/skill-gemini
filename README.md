# Gem e skill di Gemini: guida completa per la scuola

Guida interattiva per docenti: che cosa sono i Gem e le skill di Gemini, come cambiano a fine 2026 e come crearli passo passo per la didattica, con modelli pronti da copiare o scaricare.

A cura di Wanda Trunfio, formatrice AI. Innovazione didattica e intelligenza artificiale. Aggiornata a dicembre 2026.

Quest'opera è distribuita con licenza [Creative Commons Attribuzione – Non commerciale – Non opere derivate 4.0 (CC BY-NC-ND 4.0)](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.it).

## Cosa contiene

- Selettore "Che account usi?" con indicazioni personalizzate
- Linea del tempo della transizione dai Gem alle skill
- Sezione sulla valenza pedagogica delle skill, con evidenze di ricerca e cursore sulla zona di sviluppo prossimale
- Costruttore di istruzioni che compone il testo di un Gem o un file SKILL.md completo, con controllo delle regole
- Tutorial passo passo con caselle da spuntare (restano salvate nel browser)
- Quattro Gem pronti, personalizzabili con materia, classe e argomento
- Cinque skill pronte da copiare o scaricare come SKILL.md
- Scaletta proporzionale per una lezione di 2 ore
- Sezione Approfondimenti da ampliare nel tempo
- Sfondo animato a rete di nodi, come un cielo stellato (fermo per chi preferisce ridurre il movimento)
- Tema chiaro e scuro, stampa pulita, uso da tastiera e da telefono

## Struttura dei file

```text
index.html                    la guida
assets/css/style.css          aspetto grafico (colori, caratteri, impaginazione)
assets/js/app.js              interattività
assets/js/approfondimenti.js  elenco degli approfondimenti (da aggiornare)
approfondimenti/modello.html  modello per un nuovo approfondimento
skill/<nome>/SKILL.md         le cinque skill pronte, da caricare in Gemini
assets/img/                   logo
.nojekyll                     dice a GitHub Pages di pubblicare i file così come sono
```

## Pubblicare su GitHub Pages

1. Accedi a [github.com](https://github.com) e clicca su **New repository**. Dai un nome, per esempio `gem-skill-gemini`, scegli **Public** e clicca su **Create repository**.
2. Nella pagina del repository vuoto clicca su **uploading an existing file**.
3. Trascina nella finestra **tutto il contenuto** della cartella (non la cartella stessa): `index.html`, `README.md`, `.nojekyll` e le cartelle `assets`, `approfondimenti`, `skill`. Il file `.nojekyll` è nascosto: se il computer non lo mostra, puoi saltarlo.
4. In fondo clicca su **Commit changes**.
5. Vai in **Settings → Pages**. In **Build and deployment** scegli **Deploy from a branch**, poi il ramo **main** e la cartella **/(root)**. Clicca su **Save**.
6. Dopo uno o due minuti in cima alla stessa pagina compare l'indirizzo del sito, del tipo `https://tuo-nome.github.io/gem-skill-gemini/`.

Per vedere la guida prima di pubblicarla basta aprire `index.html` con un doppio clic.

## Aggiungere un approfondimento

1. Copia `approfondimenti/modello.html` e rinomina la copia, per esempio `approfondimenti/descrizione-perfetta.html`. Usa minuscole e trattini.
2. Apri il file con un editor di testo (per esempio Visual Studio Code, o direttamente su GitHub con l'icona della matita) e sostituisci titolo, introduzione e sezioni. Il modello contiene già tutti i blocchi disponibili: riquadri, passi da spuntare, file SKILL.md con copia e download, tabelle, domande frequenti.
3. Apri `assets/js/approfondimenti.js` e aggiungi una voce nell'elenco:

```js
window.APPROFONDIMENTI = [
  {
    titolo: "Scrivere la descrizione perfetta",
    descrizione: "Come far attivare una skill al momento giusto, con esempi da correggere.",
    url: "approfondimenti/descrizione-perfetta.html",
    data: "2027-01-10",
    durata: "10 minuti"
  },
];
```

4. Carica i due file su GitHub (**Add file → Upload files**, oppure modificali online) e fai **Commit changes**. La scheda compare nella sezione Approfondimenti della guida, la più recente per prima.

## Modificare i modelli di Gem e skill

I testi dei Gem e delle skill sono in fondo a `index.html`, nei blocchi `<script type="text/plain" id="tpl-...">`. Se modifichi una skill lì, aggiorna anche il file corrispondente in `skill/<nome>/SKILL.md`.

Nei Gem, le parti tra parentesi quadre come `[MATERIA]` o `[CLASSE]` vengono riempite dal pannello "Personalizza i modelli".

## Fonti

Le fonti sono elencate in fondo alla guida. Le funzioni di Gemini cambiano spesso: ricontrolla le guide ufficiali Google prima di ogni aggiornamento.

Gemini, Google Workspace e Google Classroom sono marchi di Google LLC; questa guida non è affiliata a Google.
