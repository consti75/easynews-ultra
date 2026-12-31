# Changelog

## 1.6.0

- **Much better search coverage for anime, packs and localized releases.**
  - Duplicate localized IMDb entries for the same anime (for example US dubs sharing TVDB ids, air dates or overlapping run years) are no longer treated as other shows, and bogus runtimes under 5 minutes (series) or 20 minutes (movies) are ignored. True reboots stay separate.
  - Named anime seasons and manga adaptations are loaded in the same Wikidata request (for example *Sailor Moon R / S / SuperS / Sailor Stars*, *Pretty Guardian Sailor Moon*, *High School DxD New / BorN / Hero*), while generic Wikipedia season labels (`Staffel 1`, `season 1`, `liste des épisodes`) are skipped.
  - Three-digit anime episode numbers (`001`, `E001`, `090`, `167`) are searched in file names (`fil`) instead of post subjects, alongside season-title queries, dual spellings for apostrophes (`Don't` / `Dont` / `Don t`) and hyphens (`Spider-Man` / `SpiderMan`), and `S01E106`/`S03E106` numbering.
  - Conditional `extra` searches (loose word order for joined titles and a primary-language query such as `(German | Deutsch)`) only run when fewer than 20 matches in the first language are found.
  - Movies missing a title in your first language on Wikidata can now be found via embedded IMDb IDs (for example `[tt13701202]`) or via a strict franchise prefix + year + tight runtime + subtitle word-stem match (for example *Miraculous World: London, at the Edge of Time*).
- **Better matching of Usenet packs and release names.**
  - Handles `AutoUnRAR` subject suffixes, show-level RAR archives with bare `S01_E01` file names, leading episode numbers inside verified season/complete packs, dotted/hyphenated anime episode numbers (`Name.-.15.-.1080p`), `[tmdbid=...]` tags, `tvarchiv.`/`Uploader.Presents-`/`Season 1 [...]_` prefixes, mixed-case scene names, `German ver.`, `Part Two` ↔ `2` (`dune2`), stripped umlauts (`Trkisch fr Anfnger`), and `Extended` / `SEE` / `Director's Cut` movie runtimes up to +38%.
  - Rejects `Special` episodes when looking for regular season episodes, filters plural `Trailers`, `NCOP`/`NCED` and `Textless Opening`/`Ending` clips as samples, and prevents multi-episode RAR subjects from matching unrelated files.
- **Cleaner decoding, language detection and playback.**
  - Decodes Latin-1/numeric HTML entities and repairs double/multi-pass UTF-8 mojibake in Easynews titles and subjects, strips Perl `ARRAY(0x...)` leaks, and ignores non-video/split-archive extensions (`.ezset`, `.webp`, `.001`, `.r00`, etc.).
  - Reads audio languages from post subjects as well (including `Staffel` and `Englisch`), excludes `zxx`, guards both before and after `sub`/`subs`/`subtitles`, ignores apostrophe titles containing language words, and prefers alive reposts when deduplicating.
  - Recognises `UHDBD`, `UHDRemux`, `HDR10P`, `HLG`, `AC3D`, `DTSD` tags (without mistaking `DTS-HD` for HD video), expands title lookup languages (including `nb` → `no`), looks up namesakes in parallel with translated titles, and renews expired signatures during on-play checks instead of marking live files as gone.

## 1.5.1

- **Fixed: "Hide files that are only in other languages" let many files through** ([#8](https://github.com/consti75/easynews-ultra/issues/8), thanks to Screamio). Files whose audio language Easynews does not know were always shown. The add-on now recognises 26 languages in the file name instead of 6. If the name says nothing either, the file is treated as English, unless its title is the one in your language.
- "The Italian Job" and similar titles are no longer taken for Italian files.
- The README explains what to do if AIOStreams hides the results next to other Usenet add-ons ([#7](https://github.com/consti75/easynews-ultra/issues/7)).

## 1.5.0

- **Far fewer requests to Easynews.** Only files in your first language are checked in advance, at most 20 per title. Before, every match was checked.
- **Dead files in other languages are replaced when you play them** by the most similar one: same language, same resolution if possible, about the same size.
- The next episode is no longer prepared in advance. `PREFETCH=true` turns this on again.
- New setting `CHECK_FILES`.
- **Works properly with AIOStreams** (all reported by Don-Zee, thank you!):
  - Streams are marked as Easynews and playable at once, so "Exclude uncached" no longer removes them ([#2](https://github.com/consti75/easynews-ultra/issues/2)).
  - Audio languages have a flag, so the language filter recognises them ([#3](https://github.com/consti75/easynews-ultra/issues/3)).
  - The resolution is passed on if the file name does not contain it ([#4](https://github.com/consti75/easynews-ultra/issues/4)).
  - The year of a film is passed on if the file name has none and the running time fits. The check in advance is cut short after a slow search, because AIOStreams stops waiting after 7 seconds ([#5](https://github.com/consti75/easynews-ultra/issues/5)).
- The README explains how to use the add-on in AIOStreams ([#6](https://github.com/consti75/easynews-ultra/issues/6)).
- The README now explains what the terms of Easynews mean for add-ons.

## 1.4.3

- **Fixed: series with the same name were mixed up** ([#1](https://github.com/consti75/easynews-ultra/issues/1), thanks to Don-Zee). "Merlin" from 1998 showed the episodes of the BBC series from 2008. The add-on now looks up other series with the same name and compares the year, the title of the episode and the running time.
- **Fixed: miniseries** posted as "Merlin.Episode.1.1998" or "Part 1" are now found.
- A series that ran for only one year is no longer treated as still running.

## 1.4.2

- **Fixed: misleading message on the set-up page.** If the add-on cannot save its key in the data folder, the page now says so and how to solve it. Before, it said that Easynews did not answer.
- If Easynews cannot be reached, the reason is shown (for example `ENOTFOUND` or `timeout`).
- The login check is repeated once if it fails for a technical reason.
- New section "Problems" in the README.

## 1.4.1

- First public version.
