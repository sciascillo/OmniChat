# OmniChat

**Tutti i tuoi account Telegram e WhatsApp in un'unica app Windows.**
Una sola finestra, profili isolati.

OmniChat unisce **Telegram normale** e **WhatsApp personale** — con **più
account di entrambi** aperti contemporaneamente. Niente bot, niente WhatsApp
Business API: dentro l'app vivono i client web ufficiali (Telegram Web e
WhatsApp Web), ognuno nel suo profilo isolato e persistente, così le sessioni
restano collegate senza scollegarsi a vicenda.

![Schermata reale di OmniChat](docs/prototype-screenshot.png)

> Progetto non ufficiale, non affiliato a Telegram o a Meta. Le chat restano
> quelle dei due servizi: OmniChat le affianca e le organizza, non le mescola
> in un'inbox unica.

## Funzioni del prototipo (0.1.2)

- Sidebar con account raggruppati per servizio (Telegram / WhatsApp), nome e
  colore personalizzabili, badge dei messaggi non letti quando il servizio li
  espone nel titolo della pagina.
- Vista a **1, 2 o 4 pannelli** in qualsiasi combinazione: Telegram + WhatsApp,
  due Telegram, due WhatsApp, o misti.
- **Profili isolati e persistenti**: ogni account ha cookie e sessione propri,
  salvati solo sul tuo PC. Rimozione account con cancellazione della sessione.
- Login nelle pagine ufficiali: QR per WhatsApp, numero e codice per Telegram.
  OmniChat non raccoglie né memorizza credenziali.
- Account sospendibili per liberare risorse, sidebar collassabile, ricerca
  account (Ctrl+K), totale non letti, icona nella tray.
- **Auto-aggiornamento**: l'app installata controlla le
  [release GitHub](https://github.com/sciascillo/OmniChat/releases) all'avvio,
  scarica la nuova versione in background e propone il riavvio per
  installarla. Controllo manuale dalle impostazioni.

## Sviluppo

Richiede [Node.js](https://nodejs.org/) 18 o superiore.

```bash
npm install
npm start        # avvia l'app in sviluppo
npm run check    # controllo sintassi
npm run dist     # installer Windows (NSIS) in dist/
```

L'installer Windows viene costruito anche dalla GitHub Action
`.github/workflows/build-windows.yml`: avvio manuale per un installer di prova
(artifact), tag `v*` per pubblicare la release che alimenta
l'auto-aggiornamento delle copie installate.

## Privacy

Le sessioni degli account restano sul tuo computer, in profili Electron
separati. Nel repository c'è solo il codice: nessun dato personale, nessuna
credenziale, nessun tracciamento.

## Stato

Prototipo in costruzione. Direzione visiva e specifiche in
[`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md).

## Code signing policy

Free code signing provided by SignPath.io, certificate by SignPath Foundation.

OmniChat è software open source con licenza [MIT](LICENSE). Gli installer
Windows delle release ufficiali sono costruiti automaticamente da GitHub
Actions dal codice di questa repository e firmati tramite SignPath
Foundation dopo approvazione manuale del manutentore.

- Autore, revisore e approvatore delle release: **sciascillo**
- Repository e build: https://github.com/sciascillo/OmniChat
- Dettagli e procedura: [`docs/SIGNING.md`](docs/SIGNING.md)

## Licenza

MIT — vedi [`LICENSE`](LICENSE).
