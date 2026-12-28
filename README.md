# Easynews Ultra

An add-on for Stremio, Nuvio and AIOStreams that plays films and series from your own Easynews account. Written from scratch, without any dependencies.

[Deutsch weiter unten](#deutsch)

## What it does differently

| | Easynews++ 2.6.3 | Easynews Ultra |
|---|---|---|
| Results read per search | first 250 | 1000 per page, further pages while they bring matches |
| Titles with a colon ("Dune: Part Two") | Easynews sends an empty answer | colon is removed |
| Translated titles | only with a TMDB key, one language | Wikidata, no key, up to 8 titles in one search, including US, UK and original titles |
| Episode check | title only in strict mode | season and episode, also `1x02`, `S5 VOL2 E01`, absolute anime numbers |
| Unreadable file names | dropped | title is taken from the post subject |
| Searches | one after another | two at a time, which is the Easynews limit per account |
| Search cache | created anew for every request, so never used | shared, 6 hours |
| Files that Easynews lists but no longer has | shown, playback fails | checked and hidden for your first language. Any other dead file is replaced by the most similar one when you play it |
| Login in links | readable (Base64) | encrypted (AES-256-GCM) |

Measured on answers recorded from Easynews in December 2026. The rules of Easynews++ were rebuilt from its source for this.

| Title | Easynews++ shown | of these correct | Easynews Ultra |
|---|---|---|---|
| Breaking Bad S01E02 | 220 | 47 | 77 |
| The Matrix (1999) | 1 | 1 | 26 or more |
| Manitou's Shoe (Der Schuh des Manitu) | 0 | 0 | 23 |

## Run it

Docker, ready-made image for PCs and ARM servers:

```sh
docker run -d --name easynews-ultra --restart unless-stopped \
  -p 127.0.0.1:7000:7000 -v easynews-ultra:/data \
  ghcr.io/consti75/easynews-ultra:latest
```

or built from source:

```sh
git clone https://github.com/consti75/easynews-ultra.git
cd easynews-ultra
docker compose up -d --build
```

or with Node.js 20 or newer:

```sh
npm start
```

Then open `http://localhost:7000/configure`, enter your login and install the link.

Stremio needs HTTPS for every address other than `localhost`. Put a reverse proxy in front, for example Caddy:

```
easynews.example.org {
    reverse_proxy 127.0.0.1:7000
}
```

### Update

Ready-made image: load the new one, then create the container again. Use the same options as the first time, including `SECRET` if you set it. Your link stays valid, because the key is kept in the volume.

```sh
docker pull ghcr.io/consti75/easynews-ultra:latest
docker rm -f easynews-ultra
docker run -d --name easynews-ultra --restart unless-stopped \
  -p 127.0.0.1:7000:7000 -v easynews-ultra:/data \
  ghcr.io/consti75/easynews-ultra:latest
```

Built from source:

```sh
git pull
docker compose up -d --build
```

### AIOStreams

Add the copied address as a custom add-on. Language, resolution and year are passed on in a form that AIOStreams understands, so its own filters and sorting work. No NNTP access or API key is needed for this.

AIOStreams stops waiting for an add-on after 7 seconds by default. If results are missing the first time you open a title, raise the timeout of the add-on there, or set `CHECK_MS=1000`.

**No results next to other Usenet add-ons?** AIOStreams removes duplicates and applies its result limits by the order of your *services*, not of your add-ons. Without Easynews in that list, this add-on always loses against the others. Any one of these helps:

- Enable Easynews under *Services* and move it up.
- Select Easynews Ultra under *Filters → Deduplicator → Addon Exclusions*. This keeps duplicates, but result limits still apply.
- Turn on *Result Passthrough* in the settings of the custom add-on. Its results then skip the filters of AIOStreams as well.

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `7000` | Port |
| `PUBLIC_URL` | from the request | Public address, if the proxy does not pass it on |
| `SECRET` | generated | Key for the links. Changing it makes all links invalid |
| `DATA_DIR` | `data` | Where the generated key is stored |
| `TRUST_PROXY` | `false` | Take the visitor's address from the proxy (last `X-Forwarded-For` entry) |
| `MAX_PAGES` | `3` | Most pages of 1000 results per search |
| `CACHE_ENTRIES` | `150` | Searches kept in memory |
| `CHECK_FILES` | `20` | How many files in your first language are checked in advance per title |
| `CHECK_MS` | `4000` | How long to wait for this check, less after a slow search. The rest goes on in the background, `0` turns the check in advance off |
| `PREFETCH` | `false` | `true` prepares the next episode, which means more requests |

## Good to know

- **Rules of Easynews:** the [terms of service](https://www.easynews.com/agreement/) only allow newsreaders and the Easynews website, unless Easynews has agreed to something else in writing. An add-on like this one is probably not covered, so Easynews could restrict or close your account. Use it at your own risk. The add-on keeps the number of requests low, but that does not change the rules.
- Your add-on link gives access to your Easynews account. Do not share it.
- Whoever runs a server can technically read the logins entered there. Host it yourself, or only use a server you trust.
- The video goes straight from Easynews to your player. The server only passes on the address.
- "Try a search" on the set-up page shows what was found, what was sorted out and why. Its report contains no login and helps with bug reports.

## Problems

- **A changed setting has no effect:** the settings are part of the link. After changing something on the set-up page, install the new link and remove the old one, also in AIOStreams.
- **"The add-on cannot save its key"**: the container may not write to `/data`, which happens with folders of your own (`-v /my/folder:/data`), for example on a NAS. Add `-e SECRET=a-long-random-text` and create the container again, or run `chown 1000:1000 /my/folder`. A named volume as in the command above needs neither.
- **"Could not reach Easynews"**: the reason is in brackets. `ENOTFOUND` and `EAI_AGAIN` mean that DNS does not work in the container, `timeout` that a firewall or VPN blocks the connection.
- Everything else: `docker logs easynews-ultra`.

## Known limits

- Easynews answers the first request even for files it no longer has. The add-on therefore asks several times, so opening a title can take up to 4 seconds longer the first time.
- Files in other languages are not checked before you play them. If one is gone, the most similar file plays instead: same language, same resolution if possible, about the same size. The start then takes a few seconds longer.
- If no working file exists in that language, playback still fails.
- Series with the same name are told apart by year, episode title and running time. A file whose name has none of these stays in the list.

What is new in each version: [CHANGELOG.md](CHANGELOG.md).

## Development

`npm test` runs without network access. `src/match.js` decides what matches, `src/streams.js` builds the searches, `src/easynews.js` talks to Easynews.

Not affiliated with Easynews or Stremio. MIT licence.

## Support

If you like this project and would like to support my work, feel free to leave a small tip — completely optional, of course:

<a href="https://ko-fi.com/consti75"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support on Ko-fi"/></a>

## Deutsch

Add-on für Stremio, Nuvio und AIOStreams, das Filme und Serien aus deinem eigenen Easynews-Account abspielt.

**Was es kann**

- Sucht gleichzeitig mit deutschen, englischen und Originaltiteln, ohne TMDB-Key.
- Zeigt nur die richtige Folge und hält Serien mit gleichem Namen auseinander.
- Deine Sprachen stehen immer oben und sind mit einem Stern markiert.
- Treffer in deiner ersten Sprache werden vorab geprüft, höchstens 20 pro Titel. Tote werden ausgeblendet.
- Alle anderen werden erst beim Abspielen geprüft. Ist eine Datei tot, startet eine möglichst ähnliche: gleiche Sprache, wenn möglich gleiche Auflösung und etwa gleiche Größe.

**Installieren**

1. Den `docker run`-Befehl [von oben](#run-it) ausführen, oder das Repository klonen und `npm start` mit Node.js ab Version 20 starten.
2. `http://localhost:7000/configure` öffnen. Die Seite ist auch auf Deutsch.
3. Zugang eingeben, Sprachen antippen, Link installieren.

Auf einem Server braucht Stremio HTTPS, siehe das Caddy-Beispiel oben. Den Link nicht weitergeben, er öffnet deinen Easynews-Account.

**Aktualisieren**

Die Befehle stehen oben unter [Update](#update): neues Image laden, den alten Container entfernen und mit denselben Angaben neu erstellen. Dein Link bleibt gültig.

**AIOStreams**

Den kopierten Link als Custom Add-on einfügen. Sprache, Auflösung und Jahr werden so übergeben, dass die Filter und die Sortierung von AIOStreams funktionieren. Ein NNTP-Zugang oder API-Key ist nicht nötig. AIOStreams wartet standardmäßig nur 7 Sekunden. Fehlen beim ersten Öffnen Ergebnisse, dort die Wartezeit für das Add-on erhöhen oder `CHECK_MS=1000` setzen.

Fehlen die Ergebnisse nur zusammen mit anderen Usenet-Add-ons, sortiert AIOStreams sie als Duplikate oder wegen eines Limits aus. Dabei zählt die Reihenfolge der *Services*, nicht die der Add-ons. Eines davon hilft: Easynews unter *Services* aktivieren und nach oben schieben, Easynews Ultra unter *Filters → Deduplicator → Addon Exclusions* auswählen (Limits gelten dann weiter), oder beim Custom Add-on *Result Passthrough* einschalten (dann gelten auch die Filter von AIOStreams nicht mehr).

**Regeln von Easynews**

Die [Regeln](https://www.easynews.com/agreement/) erlauben nur Newsreader und die eigene Website, solange Easynews nichts anderes schriftlich genehmigt. Ein Add-on ist davon wahrscheinlich nicht abgedeckt, im schlimmsten Fall kann der Account gesperrt werden. Nutzung auf eigenes Risiko.

**Probleme**

- Eine geänderte Einstellung wirkt nicht: Die Einstellungen stecken im Link. Nach einer Änderung den neuen Link installieren und den alten entfernen, auch in AIOStreams.
- Der Schlüssel kann nicht gespeichert werden: Der Container darf nicht in `/data` schreiben. `-e SECRET=ein-langer-zufälliger-Text` ergänzen und den Container neu erstellen.
- Easynews ist nicht erreichbar: Der Grund steht in Klammern. `ENOTFOUND` und `EAI_AGAIN` bedeuten, dass DNS im Container nicht funktioniert, `timeout`, dass eine Firewall oder ein VPN die Verbindung blockiert.
- Alles andere: `docker logs easynews-ultra`.

**Projekt unterstützen**

Wenn dir dieses Projekt gefällt und du meine Arbeit unterstützen möchtest, freue ich mich über eine kleine Spende – das ist natürlich komplett freiwillig und absolut kein Muss:

<a href="https://ko-fi.com/consti75"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support on Ko-fi"/></a>
