import test from 'node:test';
import assert from 'node:assert/strict';
import { titleForms } from '../src/match.js';
import { ownTitles } from '../src/meta.js';
import { inChosenLanguage, languagesOf } from '../src/streams.js';

test('languages are read from tracks and from the name, but not from the title', () => {
  const of = (name, audio = [], titles = []) => languagesOf({ audio }, name, titles);
  assert.deepEqual(of('Show.S01E01.POLISH.1080p'), ['pl']);
  assert.deepEqual(of('Show.S01E01.Dublado'), ['pt']);
  assert.deepEqual(of('Show_S01E01_SWEDiSH'), ['sv']);
  assert.deepEqual(of('Show.S01E01.German.DL', ['eng']), ['en', 'de']);
  assert.deepEqual(of('Show.S01E01.English.Subs'), []);
  assert.deepEqual(of('The.Italian.Job.2003.720p', [], ['The Italian Job']), []);
  assert.deepEqual(of('The.German.Doctor.2013.German.DL.1080p', [], ['The German Doctor']), ['de']);
  assert.deepEqual(of('The.German.Doctor.2013.1080p', [], ['The German Doctor']), []);
  assert.deepEqual(of('Show.S01E01.GERMAN.SUBBED.720p', ['jpn']), ['ja'], 'subtitles are not audio');
  assert.deepEqual(of('Show.S01E01.FRENCH.SUBFORCED'), ['fr']);
  assert.deepEqual(of('Show.S01E01', ['bul']), ['bul']);
});

test('hide files that are only in other languages (issue 8)', () => {
  const rows = [
    { title: 'Der Schuh des Manitu', lang: 'de', kind: 'label' },
    { title: "Manitou's Shoe", lang: 'en', kind: 'label' },
  ];
  const keep = (label, languages, chosen = ['de'], more = {}) =>
    inChosenLanguage({ label, name: label, languages }, { languages: chosen }, { ownForms: titleForms(ownTitles("Manitou's Shoe", rows, chosen)), ...more });
  assert.equal(keep('Manitous.Shoe.2001', ['en']), false);
  assert.equal(keep('Manitous.Shoe.2001', ['en', 'de']), true);
  assert.equal(keep('Manitous.Shoe.2001', []), false, 'unknown language, English title');
  assert.equal(keep('Der.Schuh.des.Manitu.DVDRip', []), true, 'unknown language, German title');
  assert.equal(keep('Manitous.Shoe.2001', [], ['de', 'en']), true, 'unknown means English as a rule');
  assert.equal(keep('Dark.S01E01', [], ['de'], { originalIsChosen: true }), true);
  assert.deepEqual(ownTitles('Battlestar Galactica', [{ title: 'Battlestar', lang: 'de', kind: 'alias' }, { title: 'Kampfstern Galactica', lang: 'de', kind: 'label' }], ['de']), ['Kampfstern Galactica']);
  assert.deepEqual(ownTitles('Merlin', [{ title: 'Merlin', lang: 'de', kind: 'label' }], ['de']), [], 'the same title everywhere proves nothing');
});
