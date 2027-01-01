# Aggregatore Telegram + WhatsApp — brief di progetto

Stato al 2027-01-01: Francesco ha confermato **OmniChat**, **Windows**, **repository pubblica** (`sciascillo/OmniChat`) e avvio dal **prototipo**. Prototipo Electron 0.1.0 nel repository: sidebar per servizio, profili isolati persistenti, pannelli 1/2/4, badge non letti dal titolo pagina quando esposto, sospensione account, tray. I cinque concept PNG restano nel progetto locale di Francesco (`docs/concepts/` esclusa dal repository perché la pubblicazione via connettore GitHub accetta solo file di testo UTF-8).

## Idea

Un'unica app desktop che unisce **Telegram normale** e **WhatsApp personale**, con **più account di entrambi** aperti contemporaneamente. Niente bot, niente WhatsApp Business API: dentro l'app vivono i client web ufficiali (Telegram Web e WhatsApp Web), ognuno nel suo profilo isolato e persistente, così le sessioni restano collegate senza scollegarsi a vicenda.

Non è un'inbox unica mescolata: le chat restano quelle dei due servizi, affiancate e gestite da un'unica finestra. Le sessioni restano solo sul PC dell'utente; nella repository va solo il codice, senza dati personali.

## Interfaccia da disegnare nei concept

- **Finestra desktop 1920×1080**, tema scuro, pulita e densa come una centrale di comando, non come una landing page.
- **Sidebar sinistra** con gli account raggruppati per servizio:
  - gruppo **Telegram** (accento blu): es. Telegram Personale, Telegram Lavoro;
  - gruppo **WhatsApp** (accento verde): es. WhatsApp Personale, WhatsApp Lavoro;
  - ogni account: avatar, nome modificabile, colore, stato (online / in attesa di login), badge con messaggi non letti;
  - pulsanti «Aggiungi Telegram» e «Aggiungi WhatsApp» in fondo al gruppo.
- **Area centrale a pannelli**: vista a **1, 2 o 4 pannelli** in qualsiasi combinazione (Telegram + WhatsApp, due Telegram, due WhatsApp, misti). Ogni pannello ha una testata sottile con servizio, nome account, badge non letti e comandi (ricarica, sospendi, chiudi pannello); dentro, l'interfaccia reale di Telegram Web o WhatsApp Web.
- **Barra superiore**: logo e nome app, selettore layout (1 / 2 / 4 pannelli), ricerca rapida account (Ctrl+K), totale non letti, impostazioni, minimizza in tray.
- **Stati da mostrare in almeno un concept**: aggiungi account (scelta servizio + nome + colore), login WhatsApp con QR, login Telegram con numero e codice, account sospeso per risparmiare risorse, notifiche desktop con nome account.
- **Dettagli funzionali**: trascina per riordinare gli account, rinomina, rimuovi account, logout singolo, workspace salvati (es. «Principale», «Lavoro»), profili inattivi sospesi e riattivati al clic, icona tray con conteggio totale.

## Direzione visiva suggerita

- Base scura neutra (grafite/nero bluastro), accenti **blu Telegram** e **verde WhatsApp** usati con misura per distinguere i servizi; niente gradienti decorativi ovunque.
- Tipografia sans pulita, etichette dell'interfaccia in italiano, icone lineari coerenti.
- Logo originale da inventare: due bolle di chat che si incastrano, o un nodo/rete che unisce due punti; non copiare i loghi ufficiali di Telegram e WhatsApp.
- Concept realistici e leggibili: testo vero e coerente, niente lorem ipsum, niente numeri inventati presentati come reali.

## Concept richiesti

1. Schermata principale, 2 pannelli affiancati: un Telegram e un WhatsApp.
2. Schermata principale, matrice 2×2: due Telegram e due WhatsApp.
3. Sidebar espansa e collassata, con badge non letti.
4. Modale «Aggiungi account» + stato login QR WhatsApp / codice Telegram.
5. Logo dell'app su sfondo scuro e chiaro.

## Prompt pronto per generatore di immagini (concept principale)

```
Desktop app UI concept, 1920x1080, dark theme messaging aggregator for Windows.
Left sidebar with grouped accounts: Telegram group (blue accent) with two accounts,
WhatsApp group (green accent) with two accounts, each account row has avatar,
custom name, online status dot and unread message badge, "Add account" buttons.
Main area split into two side-by-side panels: left panel shows Telegram Web
interface, right panel shows WhatsApp Web interface, each panel with a slim
header showing service icon, account name and unread count. Top bar with app
logo, layout switcher (1 / 2 / 4 panels), quick search, total unread counter,
settings icon. Clean professional product UI, graphite dark background, blue and
green accents, Italian UI labels, realistic readable text, no lorem ipsum.
```

## Concept visivi ricevuti il 2027-01-01

Cinque concept forniti da Francesco, salvati intatti in `assets/` (1344×756):

1. `concept-01-due-pannelli.png` — schermata principale a 2 pannelli (Telegram Personale + WhatsApp Personale), sidebar con 2 account per servizio, totale non letti in barra superiore.
2. `concept-02-matrice-2x2.png` — matrice 2×2 con due Telegram e due WhatsApp, badge per account, totale 22 non letti coerente con la sidebar.
3. `concept-03-sidebar.png` — sidebar espansa e collassata, badge rossi non letti, pulsanti «Aggiungi Telegram/WhatsApp» tratteggiati nei colori dei servizi.
4. `concept-04-aggiungi-account-login.png` — modale «Aggiungi nuovo account», login WhatsApp con QR, login Telegram con numero e codice.
5. `concept-05-logo.png` — logo **OmniChat**: due bolle di chat incastrate, blu `#2481CC` e verde `#25D366`, su grafite `#1A1C1E` e su chiaro `#F5F7FA`, tagline «Tutti i tuoi account Telegram e WhatsApp in un'unica app — Una sola finestra, profili isolati», icona app su quadrato scuro arrotondato.

### Lettura dei concept (da confermare con Francesco)

- Il nome **OmniChat** e il logo a doppia bolla blu/verde sono la direzione visiva dei concept; conferma esplicita di Francesco ancora da registrare.
- Tenere: sidebar raggruppata per servizio, badge non letti per account e totale in alto, testate pannello con servizio + nome account + non letti, layout 1/2/4, sidebar collassabile, modale aggiungi account.
- Correggere in realizzazione: testi delle chat nei concept sono finti/sgrammaticati (tipico generatore immagini) e non vanno replicati; niente doppia cornice finestra dentro i pannelli; la ricerca in alto cerca **account**, non chat globali tra servizi; i login avvengono nelle pagine ufficiali Telegram Web/WhatsApp Web dentro il profilo isolato, senza form credenziali ricreati dall'app; la sessione è sempre persistente per profilo, quindi niente checkbox «mantieni sessione» nel login WhatsApp.
- Deciso il 2027-01-01: nome OmniChat e logo confermati, Windows, repository pubblica, prototipo per primo. Da verificare con Francesco sul suo PC: login di due Telegram e due WhatsApp, persistenza sessioni dopo riavvio, badge e notifiche.
