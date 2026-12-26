# Changelog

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
