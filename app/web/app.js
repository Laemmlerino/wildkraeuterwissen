'use strict';

let boot, mode = 'home', writeKind = 'latin', chatBusy = false, round = 0;
let progress = {cards: {}, seen: [], skills: {}};
try {
  progress = {...progress, ...JSON.parse(localStorage.getItem('herbarium-progress') || '{}')};
} catch {}
const view = document.querySelector('#view');
const notice = document.querySelector('#notice');
const esc = value => String(value).replace(/[&<>"']/g, char => (
  {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]
));

async function api(path, body) {
  const response = await fetch(path, body === undefined ? {} : {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'X-CSRF-Token': boot.csrf},
    body: JSON.stringify(body)
  });
  const json = await response.json();
  if (!response.ok) throw Error(json.error || 'Verbindung fehlgeschlagen');
  return json;
}

function fail(error) {
  notice.textContent = error.message;
}

function save() {
  try {
    localStorage.setItem('herbarium-progress', JSON.stringify(progress));
  } catch {
    notice.textContent = 'Fortschritt konnte nicht gespeichert werden.';
  }
}

const plantScopes = {
  school: 'Pflanzenliste', additional: 'Weitere Pflanzen', favorites: 'Favoriten', all: 'Alle Pflanzen',
  script: '80 Kurs-Steckbriefe', other: 'Übrige Karten ausserhalb der Kurs-Steckbriefe', trees: 'Bäume'
};

function scopeOptions() {
  return Object.entries(plantScopes).map(([id, label]) => `<option value="${id}">${label}</option>`).join('');
}

function inScope(plant, scope) {
  if (scope === 'favorites') return isFavorite(plant.id);
  if (scope === 'script') return plant.script_course;
  if (scope === 'other') return !plant.script_course;
  if (scope === 'school') return plant.school_listed ?? Boolean(plant.school);
  if (scope === 'additional') return !inScope(plant, 'school');
  if (scope === 'trees') return plant.sections?.includes('Bäume');
  return true;
}

function isFavorite(id) {
  return (progress.favorites || []).includes(id);
}

function favoriteButton(plant) {
  const marked = isFavorite(plant.id);
  return `<button class="secondary" type="button" data-favorite="${esc(plant.id)}" aria-pressed="${marked}"
    aria-label="${esc(plant.de)} · Favorit">${marked ? '★' : '☆'} Favorit</button>`;
}

function toggleFavorite(button) {
  const id = button.dataset.favorite;
  const marked = !isFavorite(id);
  progress.favorites = marked ? [...(progress.favorites || []), id] : progress.favorites.filter(item => item !== id);
  save();
  button.setAttribute('aria-pressed', String(marked));
  button.textContent = marked ? '★ Favorit' : '☆ Favorit';
  notice.textContent = marked ? 'Zu Favoriten hinzugefügt.' : 'Aus Favoriten entfernt.';
  button.dispatchEvent(new Event('favoriteschange', {bubbles: true}));
}

function rememberScope(scope) {
  plantScope = scope;
  try { localStorage.setItem('herbarium-learning-selection', scope); } catch {}
}

let plantScope = 'school';
try {
  const stored = localStorage.getItem('herbarium-learning-selection');
  if (Object.hasOwn(plantScopes, stored)) plantScope = stored;
} catch {}

const levels = ['Neu', 'In Übung', 'Sicher'];
const level = plant => Math.min(2, progress.cards[plant.id] ?? Number(progress.seen.includes(plant.id)));
const modes = {
  choice: ['Pflanzen erkennen', 'Wähle den passenden lateinischen Namen.'],
  write: ['Namen schreiben', 'Übe den ganzen Namen, die Gattung oder das Art-Epitheton.']
};

function sources(items) {
  return items.filter(Boolean).map(source => source.url
    ? `<a class="source" href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.title)} ↗</a>`
    : (
    `<a class="source" data-pdf-title="${esc(source.title)}" href="/documents/${esc(source.doc)}.pdf#page=${esc(source.page)}">${source.number ? `[${source.number}] ` : ''}${esc(source.title)} · PDF-Seite ${source.page}</a>`
  )).join('');
}

function updateNavigationCounts() {
  document.querySelector('[data-mode=deck]').textContent = `Karteikasten · ${boot.plants.length}`;
}

const restartSetButton = '<button class="secondary" type="button" data-restart-set>Dieses Set neu starten</button>';
const skillTitles = {recognize: 'Namen erkennen', write: 'Namen schreiben', photo: 'Fotos erkennen', features: 'Botanische Merkmale'};

function resetSkillButton(skill) {
  return `<button class="secondary" type="button" data-reset-skill="${skill}"
    aria-label="Lernfortschritt zurücksetzen · ${skillTitles[skill]}">Lernfortschritt zurücksetzen</button>`;
}

function resetSkill(skill) {
  if (!Object.hasOwn(skillTitles, skill) ||
      !window.confirm(`Lernfortschritt für «${skillTitles[skill]}» zurücksetzen?`)) return;
  for (const [id, values] of Object.entries(progress.skills)) {
    if (skill === 'photo') values.recognize ??= skillLevel(id, 'recognize');
    values[skill] = 0;
  }
  if (skill === 'features') delete progress.labels;
  if (mode === 'home') home();
  notice.textContent = `Lernfortschritt für «${skillTitles[skill]}» zurückgesetzt.`;
  save();
}

function home() {
  const specimen = boot.plants.find(plant => plant.id === 'schafgarbe')?.study_plate;
  const featureIds = new Set(boot.featureIds);
  const scope = plantScope;
  const groups = [
    ['Namen erkennen', eligiblePlantCards('choice', 'image', scope), 'choice', 'recognize'],
    ['Namen schreiben', eligiblePlantCards('write', 'image', scope, 'latin'), 'write', 'write'],
    ['Fotos erkennen', eligiblePlantCards('choice', 'photos', scope), 'photo-test', 'photo'],
    ['Botanische Merkmale', boot.plants.filter(plant => featureIds.has(plant.id) && inScope(plant, scope)), 'features', 'features']
  ];
  view.innerHTML = `<div class="hero"><div><h1>Wildkräuter<br>lernen</h1>
    <p class="sub">${boot.plants.length} Karten · ${boot.plants.filter(plant => plant.image).length} mit Bild</p>
    <button class="primary" data-go="today">Heute lernen</button></div>
    ${specimen?.image ? `<img src="${esc(specimen.image)}" alt="Botanische Tafel der Schafgarbe">` : ''}</div>
    <section aria-labelledby="progress-heading" class="learning-progress">
    <h2 id="progress-heading">Dein Lernfortschritt</h2>
    <label>Lernauswahl <select id="home-scope">${scopeOptions()}</select></label>
    <div class="progress-groups">${groups.map(([title, plants, target, skill]) => {
      const counts = levels.map((_, index) => plants.filter(plant => skillLevel(plant.id, skill) === index).length);
      return `<article class="progress-group"><h3>${title}</h3>
        ${plants.length ? `<p><strong>${counts[2]} von ${plants.length}</strong> Karten sicher</p>
        <progress max="${plants.length}" value="${counts[2]}" aria-label="${title}: sichere Karten"></progress>
        <p class="sub">${counts[0]} neu · ${counts[1]} in Übung</p>` : '<p>Für diese Auswahl sind noch keine Karten in diesem Lernbereich verfügbar.</p>'}
        <button class="secondary" data-go="${target}" ${plants.length ? '' : 'disabled'}>Üben</button>${resetSkillButton(skill)}</article>`;
    }).join('')}</div></section>
    <div class="row">
      <button class="secondary" data-go="quick">Steckbriefe im Karteikasten</button>
    </div>`;
  const selector = view.querySelector('#home-scope');
  selector.value = scope;
  selector.onchange = () => { rememberScope(selector.value); home(); };
  updateNavigationCounts();
}

async function go(next, profileId) {
  mode = next === 'photo-test' ? 'choice' : ['quick', 'school'].includes(next) ? 'deck' : next;
  round++;
  notice.textContent = '';
  document.querySelectorAll('[data-mode]').forEach(button => button.classList.toggle('active', button.dataset.mode === (mode === 'botany-test' ? 'botany' : ['missing', 'names', 'images', 'deck-study'].includes(mode) ? 'deck' : mode)));
  if (mode === 'home') return home();
  if (mode === 'today') {
    history.replaceState(null, '', '#heute-lernen');
    return today();
  }
  if (mode === 'school-audit') return schoolAudit();
  if (mode === 'features') return featurePractice();
  if (mode === 'labels') return labelExercise();
  if (mode !== 'chat' || profileId) {
    microphone?.abort();
    window.speechSynthesis?.cancel();
  }
  if (mode === 'chat') return chat(profileId);
  if (mode === 'botany') return botany(false);
  if (mode === 'botany-test') {
    history.replaceState(null, '', '#botanik-test');
    return botany(true);
  }
  if (mode === 'files') return fileManagement();
  if (mode === 'library') return library();
  if (mode === 'deck-study') {
    history.replaceState(null, '', '#karteikarten-lernen' + (profileId ? '=' + encodeURIComponent(profileId) : ''));
    return studyDeck(profileId);
  }
  if (mode === 'deck' || mode === 'missing') {
    const scope = {quick: profileId ? 'all' : 'profiles', school: 'school', missing: 'missing'}[next] || plantScope;
    return deck(scope, profileId);
  }
  if (mode === 'names') return reviewNames();
  if (mode === 'images') return reviewImages();
  return exercise(next === 'photo-test');
}

let plantExercise;
const exerciseImage = plant => plant.recognition_image || plant.image;

function eligiblePlantCards(kind, stack, scope = 'all', nameKind = 'latin') {
  return boot.plants.filter(plant =>
    inScope(plant, scope) &&
    !(plant.group && (kind === 'choice' || (kind === 'write' && nameKind !== 'genus'))) &&
    (stack === 'text' ? !exerciseImage(plant) : exerciseImage(plant)) &&
    (stack !== 'photos' || plant.has_photo));
}

function startPlantSet() {
  const stack = document.querySelector('#stack')?.value;
  const scope = document.querySelector('#deck-scope').value;
  const skill = mode === 'write' ? 'write' : stack === 'photos' ? 'photo' : 'recognize';
  const cards = eligiblePlantCards(mode, stack, scope, writeKind);
  shuffleHerbItems(cards);
  const priority = [1, 0, 2];
  cards.sort((a, b) => priority[skillLevel(a.id, skill)] - priority[skillLevel(b.id, skill)]);
  plantExercise = {cards, index: 0, answered: 0, correct: 0, skill};
  const reset = view.querySelector('[data-reset-skill]');
  reset.outerHTML = resetSkillButton(skill);
  return newTask();
}

function exercise(photosOnly) {
  const [title, description] = modes[mode];
  view.innerHTML = `<div class="workspace"><h1>${title}</h1><p class="sub">${description}</p>
    <div class="toolbar">
    ${mode === 'write' ? '<label>Abfrage <select id="kind"><option value="latin">Vollständiger Name</option><option value="genus">Gattung</option><option value="species">Art-Epitheton</option></select></label>' : ''}
    ${mode === 'choice' && boot.plants.some(plant => plant.has_photo) ? '<label>Bilder <select id="stack"><option value="image">Fotos und Tafeln</option><option value="photos">Nur echte Fotos</option></select></label>' : ''}
    ${mode !== 'choice' && boot.plants.some(plant => !plant.image) ? '<label>Stapel <select id="stack"><option value="image">Mit Bild</option><option value="text">Ohne Bild · Deutsch als Hinweis</option></select></label>' : ''}
    <label>Pflanzen <select id="deck-scope">${scopeOptions()}</select></label>
    <button class="secondary" id="next">Nächste Karte →</button>
    ${restartSetButton}${resetSkillButton('recognize')}
    </div><p id="set-position" role="status"></p><div class="plant-layout"><div class="plate" id="plate"></div><div class="panel" id="task"></div></div></div>`;
  const kind = document.querySelector('#kind');
  if (kind) {
    kind.value = writeKind;
    kind.onchange = () => { writeKind = kind.value; startPlantSet().catch(fail); };
  }
  const stack = document.querySelector('#stack');
  if (stack) {
    if (photosOnly && stack.querySelector('[value=photos]')) stack.value = 'photos';
    else if (!boot.plants.some(plant => plant.image)) stack.value = 'text';
    stack.onchange = () => startPlantSet().catch(fail);
  }
  const scope = document.querySelector('#deck-scope');
  scope.value = plantScope;
  scope.onchange = () => { rememberScope(scope.value); startPlantSet().catch(fail); };
  view.querySelector('#next').onclick = () => { plantExercise.index++; newTask().catch(fail); };
  view.querySelector('[data-restart-set]').onclick = () => {
    Object.assign(plantExercise, {index: 0, answered: 0, correct: 0});
    newTask().catch(fail);
  };
  return startPlantSet();
}

function photoCredit(photo) {
  if (!photo) return '';
  return `<p class="sub">Foto von ${esc(photo.credit)} · <a href="${esc(photo.url)}" target="_blank" rel="noopener">${esc(photo.platform || 'iNaturalist')}</a> · <a href="${esc(photo.license_url)}" target="_blank" rel="noopener">${esc(photo.license)}</a>${photo.taxon ? ` · <i>${esc(photo.taxon)}</i>` : ''}</p>`;
}

function courseSource([prefix, page]) {
  const document = boot.documents.find(doc => doc.title.startsWith(prefix));
  return document ? sources([{doc: document.id, title: document.title, page}]) : '';
}

function hasBriefProfile(id) {
  return Object.hasOwn(profiles, id);
}

function profileInfo(id) {
  const profile = profiles[id];
  return profile ? `<details class="specimen"><summary>Erkennungsmerkmale</summary>
    <p><strong>Blatt</strong> ${esc(profile.leaf)}</p>
    <p><strong>Wuchs, Blüte oder Frucht</strong> ${esc(profile.features)}</p>
    ${profile.contents ? `<p><strong>Inhaltsstoffe</strong> ${esc(profile.contents)}</p>` : ''}
    ${profile.comparison ? `<p><strong>Verwechslung</strong> ${esc(profile.comparison)}</p>` : ''}
    ${courseSource(profile.source)}</details>` : '';
}

function plantInfo(plant, showImageInfo = true, showBrief = true) {
  return `<h2><i>${esc(plant.latin)}</i></h2>
    ${showImageInfo ? `<details><summary>Deutschen Namen anzeigen</summary><p>${esc(plant.de)}</p></details>` : ''}
    ${showImageInfo && plant.image_note ? `<p class="sub">${esc(plant.image_note)}</p>` : ''}
    <p>Gattung <i>${esc(plant.latin.split(' ')[0])}</i>${plant.family ? ` · Familie <i>${esc(plant.family)}</i>` : ''}</p>
    ${plant.group ? '<p class="sub">Gattung oder Artengruppe aus der Kursliste</p>' : ''}
    ${showBrief ? profileInfo(plant.id) : ''}${sources([plant.school, plant.course, showImageInfo && plant.source])}${showImageInfo ? photoCredit(plant.photo) : ''}`;
}

function recordSkill(id, skill, correct) {
  const values = progress.skills[id] ??= {};
  values[skill] = correct ? Math.min(skillLevel(id, skill) + 1, 2) : 1;
}

function skillLevel(id, skill) {
  const state = progress.skills[id] || {};
  if (skill === 'recognize') return state.recognize ?? Math.max(state.photo ?? 0, state.plate ?? 0);
  if (skill === 'write') return state.write ?? state.name ?? 0;
  return state[skill] ?? 0;
}

function rate(plant, correct, learningMode = mode) {
  if (learningMode === 'choice') recordSkill(plant.id, 'recognize', correct);
  if (learningMode === 'photo') {
    const values = progress.skills[plant.id] ??= {};
    values.recognize ??= skillLevel(plant.id, 'recognize');
    recordSkill(plant.id, 'photo', correct);
  }
  if (learningMode === 'write') recordSkill(plant.id, 'write', correct);
  progress.cards[plant.id] = correct ? Math.min(level(plant) + 1, 2) : 1;
  save();
}

async function newTask() {
  const token = ++round;
  const active = mode;
  const textOnly = document.querySelector('#stack')?.value === 'text';
  const task = document.querySelector('#task');
  const plate = document.querySelector('#plate');
  notice.textContent = '';
  task.replaceChildren();
  plate.replaceChildren();
  const set = plantExercise;
  const plant = set.cards[set.index];
  view.querySelector('#next').disabled = !plant;
  view.querySelector('#set-position').textContent = plant ? `Karte ${set.index + 1} von ${set.cards.length}` : '';
  if (!plant) {
    task.textContent = set.cards.length
      ? `Set abgeschlossen · ${set.correct} von ${set.answered} beantworteten Karten richtig.`
      : 'Für diesen Stapel gibt es noch keine Karten.';
    return;
  }
  const image = exerciseImage(plant);
  if (image) {
    plate.innerHTML = `<a href="${esc(image)}" target="_blank" rel="noopener"><img src="${esc(image)}" alt="Bild der gesuchten Pflanze"><span>Bild vergrössern ↗</span></a>`;
  }
  const kind = active === 'choice' ? 'choice' : writeKind;
  const scope = document.querySelector('#deck-scope').value;
  const challenge = await api('/api/challenge?' + new URLSearchParams({id: plant.id, scope: scope === 'favorites' ? 'all' : scope, text: textOnly ? '1' : '0'}));
  if (token !== round) return;
  if (!image && challenge.prompt) plate.textContent = `Deutsche Vorgabe · ${challenge.prompt}`;
  const labels = {latin: 'Gattung und Art-Epitheton', genus: 'Gattung', species: 'Art-Epitheton'};
  task.innerHTML = active === 'choice'
    ? `<h2>Welche Pflanze siehst du?</h2><div class="choices">${challenge.options.map(option => `<button data-answer="${esc(option.id)}"><i>${esc(option.label)}</i></button>`).join('')}</div>`
    : `<form id="answer-form"><label for="answer">${labels[kind]}</label><input id="answer" autocomplete="off" spellcheck="false" required><button class="primary">Antwort prüfen</button></form>`;
  task.insertAdjacentHTML('beforeend', '<div id="feedback" aria-live="polite"></div>');
  async function answer(value) {
    const inputs = task.querySelectorAll('button,input');
    inputs.forEach(input => { input.disabled = true; });
    try {
      const result = await api('/api/answer', {challenge: challenge.challenge, mode: kind, answer: value});
      if (token !== round) return;
      set.answered++;
      set.correct += Number(result.correct);
      rate(result.plant, result.correct, set.skill === 'photo' ? 'photo' : active);
      document.querySelector('#feedback').innerHTML = `<div class="result ${result.correct ? '' : 'wrong'}"><strong>${result.correct ? 'Richtig' : 'Noch üben'}</strong>${plantInfo(result.plant)}${favoriteButton(result.plant)}</div>`;
    } catch (error) {
      if (token === round) {
        newTask().catch(fail);
        fail(error);
      }
    }
  }
  task.querySelectorAll('[data-answer]').forEach(button => { button.onclick = () => answer(button.dataset.answer); });
  const form = task.querySelector('form');
  if (form) form.onsubmit = event => { event.preventDefault(); answer(form.querySelector('input').value); };
}

async function deck(filterMode, profileId) {
  const token = round;
  const [plants, profiles] = await Promise.all([api('/api/deck'), api('/api/herb-profiles')]);
  const byCard = new Map();
  for (const profile of profiles) {
    for (const id of profile.plant_ids) byCard.set(id, [...(byCard.get(id) || []), profile]);
  }
  const openCard = plants.find(plant => plant.id === profileId);
  if (token !== round) return;
  view.innerHTML = `<div class="workspace"><h1>Karteikasten</h1>
    <div class="toolbar"><button class="primary" id="study-deck">Karteikarten lernen</button><button class="secondary" data-go="names">Namen prüfen</button><button class="secondary" data-go="images">Bilder prüfen</button><label>Pflanzen <select id="card-scope">${scopeOptions()}<option value="profiles">Mit Steckbrief</option></select></label><label>Rubrik <select id="school-section"><option value="">Alle Rubriken</option>${['Wildkräuter', 'Beeren & Sträucher, Wildfrüchte', 'Giftpflanzen', 'Bäume'].map(section => `<option>${esc(section)}</option>`).join('')}</select></label><label>Ansicht <select id="deck-filter"><option value="all">Alle Karten</option><option value="missing">Ohne botanische Tafel</option><option value="missing-traits">Ohne belegte Merkmale</option>
    ${levels.map((name, index) => `<option value="${index}">${name}</option>`).join('')}</select></label><label>Pflanze suchen <input id="deck-search" type="search" placeholder="Name, Familie …"></label></div>
    <div class="toolbar" ${profiles.length ? '' : 'hidden'}>
      <label>Steckbriefthema <select id="herb-topic"><option value="all">Alle Themen</option>
      ${Object.entries(herbTopics).map(([id, [label]]) => `<option value="${id}">${label}</option>`).join('')}</select></label>
      <button class="secondary" id="herb-start">Fünf Schnellfragen</button>
      <button class="secondary" id="herb-test">Kurspflanzen-Test</button>
    </div>
    <p id="deck-count" role="status"></p><div id="deck-list"></div></div>`;
  const filter = document.querySelector('#deck-filter');
  const scope = document.querySelector('#card-scope');
  const section = document.querySelector('#school-section');
  const study = document.querySelector('#study-deck');
  const topic = view.querySelector('#herb-topic');
  const search = view.querySelector('#deck-search');
  const list = view.querySelector('#deck-list');
  if (openCard) search.value = openCard.de;
  const quizProfiles = () => scope.value === 'favorites'
    ? profiles.filter(profile => profile.plant_ids.some(isFavorite)) : profiles;
  const quizButton = view.querySelector('#herb-start');
  const testButton = view.querySelector('#herb-test');
  quizButton.onclick = () => herbQuiz(quizProfiles(), topic.value);
  testButton.onclick = () => herbTest(quizProfiles(), topic.value);
  list.onclick = event => {
    const button = event.target.closest('[data-herb-test]');
    if (button) herbTest(profiles, topic.value, profiles.find(profile => profile.number === Number(button.dataset.herbTest)));
  };
  scope.value = filterMode === 'missing' ? plantScope : filterMode;
  filter.value = filterMode === 'missing' ? 'missing' : 'all';
  const hasTraits = plant => (byCard.get(plant.id) || []).some(profile => profile.fields.features) ||
    Boolean(plant.supplementary?.features?.length) || hasBriefProfile(plant.id);

  const normalizeSearch = text => text.toLocaleLowerCase('de').normalize('NFC').replace(/[‐‑–-]/g, '');

  function render() {
    const studyScope = scope.value === 'profiles' ? 'script' : scope.value;
    quizButton.disabled = testButton.disabled = !quizProfiles().length;
    const key = section.value ? `${studyScope}:${section.value}` : studyScope;
    const started = Object.keys(progress.deckStudy?.[key]?.answers || {}).length > 0;
    if (study) study.textContent = started ? 'Karteikarten weiterlernen' : 'Karteikarten lernen';
    const query = normalizeSearch(search.value.trim());
    const selected = plants.filter(plant =>
      (scope.value === 'profiles' ? (byCard.has(plant.id) || Object.keys(plant.supplementary || {}).length) : inScope(plant, scope.value)) && (!section.value || plant.sections?.includes(section.value)) && (filter.value === 'all'
        || (filter.value === 'missing' ? !plant.study_plate
          : filter.value === 'missing-traits' ? !hasTraits(plant) : level(plant) === Number(filter.value)))
      && normalizeSearch([plant.latin, plant.de, plant.family, ...(plant.sections || [])].join(' ')).includes(query));
    document.querySelector('#deck-count').textContent = `${selected.length} ${selected.length === 1 ? 'Karte' : 'Karten'}`;
    if (!selected.length && scope.value === 'favorites' && !progress.favorites?.length) {
      list.innerHTML = '<p>Markiere Pflanzen im Karteikasten mit «☆ Favorit», um deinen eigenen Lernstapel zu füllen.</p>';
      return;
    }
    list.innerHTML = selected.map(plant => `<details class="folder" ${openCard?.id === plant.id ? 'open' : ''}><summary>${esc(plant.de)} · <i>${esc(plant.latin)}</i> <span>${plant.study_plate ? 'Botanische Tafel' : plant.photo ? 'Foto' : 'Ohne Tafel'} · ${levels[level(plant)]}</span></summary>
      ${favoriteButton(plant)}
      ${plantInfo(plant, false, !byCard.has(plant.id))}
      ${(byCard.get(plant.id) || []).map(herbProfileFields).join('')}
      ${supplementaryFields(plant.supplementary)}
      ${!hasTraits(plant) ? '<h3>Botanische Merkmale</h3><p>In den abgeglichenen Bibliotheksquellen ist keine eindeutige Beschreibung hinterlegt.</p>' : ''}
      ${plant.references?.length ? `<details><summary>Weitere Fundstellen</summary>${sources(plant.references)}</details>` : ''}
      <p class="sub">Erkennen: ${levels[skillLevel(plant.id, 'recognize')]} · Schreiben: ${levels[skillLevel(plant.id, 'write')]} · Foto: ${levels[progress.skills[plant.id]?.photo ?? 0]} · Merkmale: ${levels[progress.skills[plant.id]?.features ?? 0]}</p>
      ${plant.sections?.length ? `<p>${esc(plant.sections.join(' · '))}</p>` : ''}
      ${plant.study_plate ? `<a class="source" href="${esc(plant.study_plate.image)}" target="_blank" rel="noopener">
        <img class="deck-image" src="${esc(plant.study_plate.image)}" loading="lazy" alt="Botanische Illustration · ${esc(plant.de)}">
        <span>Tafel vergrössern ↗</span></a>${sources([plant.study_plate.source])}` : ''}
      ${plant.photo ? `<a class="source" href="${esc(plant.photo.image)}" target="_blank" rel="noopener">
        <img class="deck-image" src="${esc(plant.photo.image)}" loading="lazy" alt="Foto · ${esc(plant.de)}">
        <span>Foto vergrössern ↗</span></a>${photoCredit(plant.photo)}` : ''}
      ${plant.image ? `<a class="source" href="#bilder-pruefen=${encodeURIComponent(plant.id)}">Zur Bildprüfung</a>` : ''}</details>`).join('');
  }
  study.onclick = () => {
    rememberScope(scope.value === 'profiles' ? 'script' : scope.value);
    go('deck-study', section.value).catch(fail);
  };
  list.addEventListener('favoriteschange', () => {
    if (scope.value === 'favorites') render();
  });
  section.onchange = render;
  scope.onchange = () => { if (scope.value !== 'profiles') rememberScope(scope.value); render(); };
  filter.onchange = render;
  search.oninput = render;
  render();
}

function beginReview(state, pending) {
  if (!state.retry.length) {
    state.retry = pending;
    state.reviewStart = {...state.answers};
    state.reviewOrder = [...pending];
  }
  state.reviewStart ??= {...state.answers};
  state.reviewOrder ??= [...state.retry];
  state.reviewing = true;
}

function restartStudyRound(state) {
  if (state.reviewing) {
    state.retry = [...(state.reviewOrder || state.retry)];
    if (state.reviewStart) state.answers = {...state.reviewStart};
  } else {
    Object.assign(state, {answers: {}, retry: [], reviewing: false});
    delete state.reviewOrder;
    delete state.reviewStart;
  }
  save();
}

async function studyDeck(section = '') {
  const token = round;
  const plants = await api('/api/deck');
  if (token !== round) return;
  const byId = new Map(plants.map(plant => [plant.id, plant]));
  const sessions = progress.deckStudy ??= {};
  const key = section ? `${plantScope}:${section}` : plantScope;
  const state = sessions[key] ??= {order: [], answers: {}, retry: [], reviewing: false};
  const available = plants.filter(plant => inScope(plant, plantScope) && (!section || plant.sections?.includes(section)));
  const eligible = new Set(available.map(plant => plant.id));
  const saved = new Set(state.order);
  const added = available.filter(plant => !saved.has(plant.id));
  if (added.length) {
    state.order.push(...added.map(plant => plant.id));
    save();
  }
  const order = state.order.filter(id => eligible.has(id));

  function render(revealed = false) {
    const answered = order.filter(id => Object.hasOwn(state.answers, id));
    const wrong = answered.filter(id => !state.answers[id]);
    const retry = state.retry.filter(id => eligible.has(id));
    const id = state.reviewing ? retry[0] : order.find(id => !Object.hasOwn(state.answers, id));
    const plant = byId.get(id);

    view.innerHTML = `<div class="workspace"><h1>Karteikarten lernen</h1>
      <div class="toolbar">
        <button class="secondary" data-go="deck">← Karteikasten</button>
        <label>Pflanzen <select id="study-scope">${scopeOptions()}</select></label>
        ${restartSetButton}
        ${state.reviewing ? '<button class="secondary" id="study-back">Zum Lernstapel</button>'
          : wrong.length ? `<button class="secondary" id="study-retry">${retry.length ? 'Wiederholung fortsetzen' : 'Nur falsche Karten wiederholen'}</button>` : ''}
      </div>
      ${section ? `<p>${esc(section)}</p>` : ''}
      <p role="status">${answered.length} von ${order.length} bewertet · ${answered.length - wrong.length} richtig · ${wrong.length} falsch</p>
      <progress class="botany-progress" aria-label="Bewertete Karteikarten" value="${answered.length}" max="${order.length || 1}"></progress>
      ${plant ? `<article class="result">
        <p>${state.reviewing ? `Wiederholung · ${retry.length} offen` : `Karte ${order.indexOf(id) + 1} von ${order.length}`}</p>
        ${plant.image ? `<img class="deck-image" src="${esc(plant.image)}" alt="Bild der gesuchten Pflanze">` : `<h2>${esc(plant.de)}</h2>`}
        ${revealed ? `<p><strong>Lösung</strong> ${esc(plant.de)} · <i>${esc(plant.latin)}</i></p>
          <div class="row">${favoriteButton(plant)}<button class="primary" id="study-correct">Gewusst</button>
          <button class="secondary" id="study-wrong">Nicht gewusst</button></div>`
          : '<button class="primary" id="study-reveal">Lateinischen Namen aufdecken</button>'}
        </article>`
        : `<p>${state.reviewing ? 'Wiederholung abgeschlossen.' : order.length ? 'Alle Karten in diesem Stapel bewertet.' : 'Dieser Stapel enthält noch keine Karten.'}</p>`}
      ${answered.length ? `<details class="folder"><summary>Bisherige Bewertungen</summary>
        <ul>${answered.map(id => `<li>${esc(byId.get(id).de)} · <i>${esc(byId.get(id).latin)}</i> · ${state.answers[id] ? 'Richtig' : 'Falsch'}</li>`).join('')}</ul>
      </details>` : ''}</div>`;

    view.querySelector('[data-restart-set]').onclick = () => {
      restartStudyRound(state);
      render();
    };
    view.querySelector('.workspace').addEventListener('favoriteschange', () => {
      if (plantScope === 'favorites') go('deck-study', section).catch(fail);
    }, {once: true});
    const scope = view.querySelector('#study-scope');
    scope.value = plantScope;
    scope.onchange = () => {
      rememberScope(scope.value);
      go('deck-study', section).catch(fail);
    };
    const repeat = view.querySelector('#study-retry');
    if (repeat) repeat.onclick = () => {
      beginReview(state, wrong);
      save();
      render();
    };
    const back = view.querySelector('#study-back');
    if (back) back.onclick = () => {
      state.reviewing = false;
      save();
      render();
    };
    if (!plant) return;
    const reveal = view.querySelector('#study-reveal');
    if (reveal) {
      reveal.onclick = () => {
        render(true);
        view.querySelector('#study-correct').focus();
      };
      return;
    }
    function assess(correct) {
      state.answers[id] = correct;
      if (state.reviewing) state.retry = retry.slice(1);
      rate(plant, correct);
      render();
      (view.querySelector('#study-reveal') || view.querySelector('#study-back, [data-go=deck]')).focus();
    }
    view.querySelector('#study-correct').onclick = () => assess(true);
    view.querySelector('#study-wrong').onclick = () => assess(false);
  }
  render();
}

const imageReviewLabels = {open: 'Offen', accept: 'Bestätigt', replace: 'Ersatz gewünscht'};
const imageStatus = plant => plant.image_review?.choice || 'open';

async function reviewImages() {
  const token = round;
  const plants = (await api('/api/deck')).filter(plant => plant.image);
  if (token !== round) return;
  const selectedId = new URLSearchParams(location.hash.slice(1)).get('bilder-pruefen');
  view.innerHTML = `<div class="workspace"><button class="secondary" data-go="deck">← Karteikasten</button>
    <h1>Bilder prüfen</h1>
    <div class="toolbar"><label>Ansicht <select id="image-review-filter"><option value="all">Alle Bilder</option>
    ${Object.entries(imageReviewLabels).map(([value,label]) => `<option value="${value}">${label}</option>`).join('')}</select></label>
    <label>Pflanze suchen <input id="image-review-search" type="search" placeholder="Deutsch oder Latein"></label></div>
    <p id="image-review-count" role="status"></p><div id="image-review-card"></div></div>`;
  const filter = document.querySelector('#image-review-filter');
  const search = document.querySelector('#image-review-search');
  const card = document.querySelector('#image-review-card');
  let index = Math.max(0, plants.findIndex(plant => plant.id === selectedId));
  function render() {
    const query = normalizeSearch(search.value.trim());
    const visible = plants.filter(plant => (filter.value === 'all' || filter.value === imageStatus(plant))
      && `${plant.de} ${plant.latin}`.toLocaleLowerCase('de').includes(query));
    index = Math.max(0, Math.min(visible.length - 1, index));
    const plant = visible[index];
    const replacementCount = plants.filter(item => imageStatus(item) === 'replace').length;
    document.querySelector('#image-review-count').textContent = `${visible.length} in dieser Ansicht · ${replacementCount} mit Ersatzwunsch`;
    if (!plant) {
      card.innerHTML = '<p>In dieser Ansicht sind keine Bilder.</p>';
      return;
    }
    const caption = `${plant.de} · ${plant.latin}`;
    card.innerHTML = `<div class="toolbar review-nav"><button class="secondary" id="previous-image" ${index ? '' : 'disabled'}>← Zurück</button>
      <span>${index + 1} von ${visible.length}</span>
      <button class="secondary" id="next-image" ${index + 1 < visible.length ? '' : 'disabled'}>Weiter →</button></div>
      <div class="plant-layout"><div class="plate">
      <a href="${esc(plant.image)}" target="_blank" rel="noopener"><img src="${esc(plant.image)}" alt="${esc(caption)}"><span>Bild vergrössern ↗</span></a></div>
      <div class="panel"><h2>${esc(plant.de)}</h2><p><i>${esc(plant.latin)}</i></p>
      ${photoCredit(plant.photo)}${sources([plant.source])}
      <p><strong>${imageReviewLabels[imageStatus(plant)]}</strong></p>
      <label for="replacement-note">Was soll auf dem neuen Bild besser sichtbar sein?</label>
      <input id="replacement-note" maxlength="500" placeholder="Zum Beispiel die ganze Pflanze" value="${esc(plant.image_review?.note || '')}">
      <div class="toolbar review-nav"><button class="primary" data-image-choice="accept">Bild bestätigen</button>
      <button class="secondary" data-image-choice="replace">Ersatz markieren</button>
      ${plant.image_review ? '<button class="secondary" data-image-choice="reset">Entscheidung zurücksetzen</button>' : ''}</div></div></div>`;
    document.querySelector('#previous-image').onclick = () => { index--; render(); };
    document.querySelector('#next-image').onclick = () => { index++; render(); };
    const controls = [...card.querySelectorAll('[data-image-choice]')];
    for (const control of controls) {
      control.onclick = async () => {
        controls.forEach(button => { button.disabled = true; });
        try {
          const choice = control.dataset.imageChoice;
          const note = card.querySelector('#replacement-note').value;
          const result = await api('/api/image-review', {id: plant.id, image: plant.image, choice, note});
          if (token !== round) return;
          plant.image_review = result.review;
          if (filter.value === 'all' && choice !== 'reset' && visible[index]?.id === plant.id && index + 1 < visible.length) index++;
          render();
        } catch (error) {
          if (token !== round) return;
          fail(error);
          controls.forEach(button => { button.disabled = false; });
        }
      };
    }
  }
  filter.onchange = search.oninput = () => { index = 0; render(); };
  render();
}

async function reviewNames() {
  const token = round;
  const records = await api('/api/name-review');
  if (token !== round) return;
  const pending = record => record.decision !== 'keep'
    && JSON.stringify(record.decision) !== JSON.stringify(record.version);
  let index = Math.max(0, records.findIndex(pending));
  function render() {
    const record = records[index];
    view.innerHTML = `<div class="workspace"><button class="secondary" data-go="deck">← Karteikasten</button>
      <h1>Namen prüfen</h1><p role="status">${records.filter(pending).length} offen · ${records.length} Vorschläge</p>
      ${record ? `<article class="result"><h2>Vorschlag ${index + 1} von ${records.length}</h2>
        <p><strong>Bisher</strong><br><i>${esc(record.latin)}</i> · ${esc(record.de)}${record.proposal.family && record.family ? ` · ${esc(record.family)}` : ''}</p>
        <p><strong>Vorschlag</strong><br><i>${esc(record.proposal.latin)}</i> · ${esc(record.proposal.de)}${record.proposal.family ? ` · ${esc(record.proposal.family)}` : ''}</p>
        <p>${esc(record.proposal.reason)}</p>
        <a class="source" href="${esc(record.proposal.url)}" target="_blank" rel="noopener">InfoFlora öffnen ↗</a>
        <p>${pending(record) ? 'Entscheidung offen' : record.decision === 'keep' ? 'Bisheriger Name behalten' : 'Vorschlag übernommen'}</p>
        <div class="row"><button class="primary" data-decision="accept">Vorschlag übernehmen</button>
        <button class="secondary" data-decision="keep">Bisherigen Namen behalten</button>
        ${pending(record) ? '' : '<button class="secondary" data-decision="reset">Entscheidung zurücksetzen</button>'}</div>
      </article><div class="toolbar review-nav"><button class="secondary" id="previous-name" ${index === 0 ? 'disabled' : ''}>← Zurück</button>
      <button class="secondary" id="next-name" ${index + 1 === records.length ? 'disabled' : ''}>Weiter →</button></div>`
      : '<p>Derzeit sind keine Namensvorschläge vorhanden.</p>'}</div>`;
    if (!record) return;
    document.querySelector('#previous-name').onclick = () => { index--; render(); };
    document.querySelector('#next-name').onclick = () => { index++; render(); };
    const buttons = [...view.querySelectorAll('[data-decision]')];
    for (const button of buttons) {
      button.onclick = async () => {
        buttons.forEach(control => { control.disabled = true; });
        try {
          const choice = button.dataset.decision;
          await api('/api/name-review', {id: record.id, choice});
          if (token !== round) return;
          record.decision = choice === 'accept' ? record.version
            : choice === 'keep' ? 'keep' : null;
          if (choice !== 'reset') {
            const next = records.findIndex((item, position) => position > index && pending(item));
            if (next >= 0) index = next;
          }
          render();
        } catch (error) {
          if (token === round) {
            fail(error);
            buttons.forEach(control => { control.disabled = false; });
          }
        }
      };
    }
  }
  render();
}

function leafDiagram(term) {
  const diagram = leafDiagrams[term];
  return diagram ? `<canvas class="leaf-diagram" data-leaf-diagram="${esc(term)}" width="220" height="195"
    role="img" aria-label="${esc(diagram.description)}">${esc(diagram.description)}</canvas>` : '';
}

const botanyRubrics = {
  all: ['Alle Begriffe', () => true],
  contents: ['Inhaltsstoffe', type => type === 'Pflanzenstoffe'],
  fruit: ['Früchte', type => type === 'Frucht'],
  berries: ['Beeren', (type, term) => type === 'Beeren' || term === 'Beere' || term === 'Sammelsteinfrucht'],
  seeds: ['Samen und Kerne', type => /Samen|Keimung/.test(type)],
  roots: ['Wurzeln', type => type === 'Wurzel'],
  flowers: ['Blüten', type => /Blüte/.test(type)]
};
let botanyRubric = 'all';

function botanyState() {
  const initial = () => ({order: [], answers: {}, retry: [], reviewing: false});
  if (botanyRubric === 'all') return progress.botany ??= initial();
  return (progress.botanyRubrics ??= {})[botanyRubric] ??= initial();
}

function botanyCounts(cards, answers) {
  const answered = cards.filter(([term]) => Object.hasOwn(answers, term));
  const correct = answered.filter(([term, , , , options, answer]) => answers[term] === options[answer]).length;
  return {answered, correct, wrong: answered.length - correct};
}

async function botany(test) {
  const token = round;
  const plants = test ? await api('/api/deck') : [];
  if (token !== round) return;
  const state = botanyState();
  const relevant = botanyCards.filter(([term, type]) => botanyRubrics[botanyRubric][1](type, term));
  const byTerm = new Map(relevant.map(card => [card[0], card]));
  if (test) {
    const additions = [...byTerm.keys()].filter(term => !state.order.includes(term));
    for (let i = additions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [additions[i], additions[j]] = [additions[j], additions[i]];
    }
    if (additions.length) {
      state.order.push(...additions);
      save();
    }
  }
  const cards = test ? state.order.filter(term => byTerm.has(term)).map(term => byTerm.get(term)) : relevant;

  function render(feedback) {
    const {answered, correct, wrong} = botanyCounts(cards, state.answers);
    view.innerHTML = `<div class="workspace"><h1>${test ? 'Botaniktest' : 'Botanik & Pflanzenstoffe'}</h1>
      <div class="row"><button class="secondary" data-go="${test ? 'botany' : 'botany-test'}">${test ? 'Zu den Begriffen' : answered.length ? 'Zum gespeicherten Botaniktest' : 'Botaniktest starten'}</button>
      <button class="secondary" data-go="labels">Zeichnungen beschriften</button>
      <button class="secondary" data-go="chat" data-tutor-topic="${esc(botanyRubric === 'all' ? 'Botanik' : botanyRubrics[botanyRubric][0])}">Tutor zu dieser Rubrik</button>
      <label>Rubrik <select id="botany-rubric">${Object.entries(botanyRubrics).map(([id, [name]]) =>
        `<option value="${id}" ${id === botanyRubric ? 'selected' : ''}>${name}</option>`).join('')}</select></label></div>
      <p role="status">${answered.length} von ${cards.length} beantwortet · ${correct} richtig · ${wrong} falsch</p>
      <progress class="botany-progress" aria-label="Beantwortete Fragen" value="${answered.length}" max="${cards.length}"></progress>
      <div id="botany-card"></div></div>`;
    view.querySelector('#botany-rubric').onchange = event => {
      botanyRubric = event.target.value;
      go(test ? 'botany-test' : 'botany').catch(fail);
    };
    const panel = view.querySelector('#botany-card');
    if (!test) {
      panel.innerHTML = cards.map(([term, type, definition, , , , ref]) =>
        `<details class="folder"><summary>${esc(term)} <span>${esc(type)}</span></summary><p>${esc(definition)}</p>${leafDiagram(term)}${termDiagram(term, true)}${ref ? courseSource(ref) : ''}</details>`).join('');
      const illustrations = {all: [0, 1, 2, 3, 4], flowers: [1], fruit: [2], berries: [3], seeds: [4], roots: [0]};
      for (const index of illustrations[botanyRubric] || []) {
        panel.insertAdjacentHTML('beforeend', `<details class="folder"><summary>${esc(labelDiagrams[index].title)}</summary>${diagramMarkup(index, true)}</details>`);
      }
      drawLabelDiagrams(panel);
      drawLeafDiagrams(panel);
      drawBotanicalIllustrations(panel);
      return;
    }

    const workspace = panel.parentElement;
    const retry = state.retry.filter(term => byTerm.has(term));
    const pending = state.reviewing ? byTerm.get(retry[0]) : cards.find(([term]) => !Object.hasOwn(state.answers, term));
    const card = feedback || pending;
    workspace.insertAdjacentHTML('beforeend', answered.length ? `<details class="folder"><summary>Bisherige Antworten</summary>
      <ul class="botany-results">${answered.map(([term, , , , options, answer]) => {
        const chosen = state.answers[term];
        const right = chosen === options[answer];
        return `<li><strong>${esc(term)}</strong> · ${right ? 'Richtig' : 'Falsch'} · ${esc(chosen)}
          ${right ? '' : `<small>Richtige Antwort: ${esc(options[answer])}</small>`}</li>`;
      }).join('')}</ul></details>` : '');
    panel.innerHTML = `<div class="row botany-actions">
      ${state.reviewing ? '<button class="secondary" id="botany-back">Zum Botaniktest</button>'
        : wrong ? `<button class="secondary" id="botany-retry">${retry.length ? 'Wiederholung fortsetzen' : 'Nur falsche Fragen wiederholen'}</button>` : ''}
      ${restartSetButton}${resetSkillButton('features')}
      </div>`;
    const retryButton = panel.querySelector('#botany-retry');
    if (retryButton) retryButton.onclick = () => {
      const mistakes = answered.filter(([term, , , , options, answer]) =>
        state.answers[term] !== options[answer]).map(([term]) => term);
      beginReview(state, mistakes);
      save();
      render();
    };
    const back = panel.querySelector('#botany-back');
    if (back) back.onclick = () => {
      state.reviewing = false;
      save();
      render();
    };
    panel.querySelector('[data-restart-set]').onclick = () => {
      restartStudyRound(state);
      render();
    };
    if (!card) {
      panel.insertAdjacentHTML('afterbegin', `<p>${state.reviewing ? 'Wiederholung abgeschlossen.' : 'Alle Fragen beantwortet.'}</p>`);
      return;
    }

    const [term, type, definition, question, options, answer, ref, plantId] = card;
    const photo = plants.find(plant => plant.id === plantId)?.photo;
    const right = state.answers[term] === options[answer];
    const position = state.reviewing ? 'Wiederholung' : `Frage ${cards.indexOf(card) + 1} von ${cards.length}`;
    panel.insertAdjacentHTML('beforeend', `<p>${position} · ${esc(type)}</p><h2>${esc(question)}</h2>
      ${leafDiagram(term)}${termDiagram(term, Boolean(feedback))}${photo ? `<img class="test-plant-image" src="${esc(photo.image)}" alt="Pflanzenfoto zur Botanikfrage">` : ''}
      <div class="choices">${options.map((option, n) => `<button data-option="${n}" ${feedback ? 'disabled' : ''}>${esc(option)}</button>`).join('')}</div>
      ${feedback ? `<div class="result ${right ? '' : 'wrong'}" role="status">
        <strong>${right ? 'Richtig' : 'Richtige Antwort: ' + esc(options[answer])}</strong>
        <p>${esc(definition)}</p>${ref ? courseSource(ref) : ''}${photoCredit(photo)}</div>
        <button class="secondary review-nav" id="next-botany">Weiter →</button>` : ''}`);
    drawLabelDiagrams(panel);
    drawLeafDiagrams(panel);
    drawBotanicalIllustrations(panel);
    if (feedback) {
      const next = panel.querySelector('#next-botany');
      next.onclick = () => render();
      next.focus();
      return;
    }
    for (const button of panel.querySelectorAll('[data-option]')) {
      button.onclick = () => {
        const selected = Number(button.dataset.option);
        state.answers[term] = options[selected];
        if (state.reviewing) state.retry = retry.slice(1);
        if (plantId) recordSkill(plantId, 'features', selected === answer);
        save();
        render(card);
      };
    }
  }
  render();
}

function library() {
  const sections = {
    'Hochgeladene PDFs': [],
    'Wildkräuterausbildung': [],
    'Fachliteratur': [],
    'Ergänzungen und Rezepte': []
  };
  for (const doc of boot.documents) {
    const group = doc.managed ? 'Hochgeladene PDFs'
      : (doc.title.startsWith('03_Die ') || doc.title === 'Pflanzenliste.pdf') ? 'Wildkräuterausbildung'
      : /Köhler|Artikel Uni/.test(doc.title) ? 'Fachliteratur'
      : /Rezept|Ergänzung|Anhang|geschichte|Öhrchen/u.test(doc.title) ? 'Ergänzungen und Rezepte'
      : 'Wildkräuterausbildung';
    sections[group].push(doc);
  }
  const priority = title => /^\d{2}-\d{2}_Wildkräuterskript|Modulskript|_Skript| Skript|^Pflanzenliste/u.test(title.normalize('NFC')) ? 0 : 1;
  view.innerHTML = `<div class="workspace"><h1>Bibliothek</h1><p class="sub">${boot.documents.length} Originaldokumente</p>
    <div class="row">
      ${boot.coursePackage ? '<a class="secondary" href="/api/library-package" download>Bibliothek für Neo herunterladen</a>' : ''}
      ${boot.libraryUpload && !boot.coursePackage ? '<button class="primary" id="library-upload">Bibliothek auf Neo hochladen</button><input type="file" id="library-file" accept=".zip,application/zip" hidden>' : ''}
    </div>
    <p class="sub">${boot.libraryUpload && !boot.coursePackage
      ? 'Importiere das Herbarium-ZIP für Pflanzenkarten, Quellenlinks und Kursunterlagen. Einzeln hochgeladene PDFs erscheinen in der Bibliothek.'
      : !boot.libraryUpload && boot.coursePackage ? 'Das ZIP-Paket kannst du in der Bibliothek deiner Neo-Instanz hochladen.' : ''}</p>
    <p id="library-status" role="status"></p>
    <details class="folder" id="library-pictures"><summary>Pflanzenfotos und botanische Tafeln</summary><div id="library-picture-list"></div></details>
    ${Object.entries(sections).filter(([, docs]) => docs.length).map(([group, docs]) => `<details class="folder"${group === 'Hochgeladene PDFs' ? ' open' : ''}><summary>${group} <span>${docs.length} PDFs</span></summary>
    ${docs.sort((a,b) => priority(a.title)-priority(b.title) || a.title.localeCompare(b.title, 'de')).map(doc => (
      `<a class="doc" data-pdf-title="${esc(doc.title)}" href="/documents/${esc(doc.id)}.pdf"><span>${esc(doc.title.replace(/\.pdf$/, '').replaceAll('_', ' '))}</span><span class="pill">${esc(doc.pages)} S. ↗</span></a>`
    )).join('')}</details>`).join('')}</div>`;
  const pictures = document.querySelector('#library-pictures');
  pictures.ontoggle = async () => {
    const list = pictures.querySelector('#library-picture-list');
    if (!pictures.open || list.childElementCount) return;
    try {
      const plants = (await api('/api/deck')).filter(plant => plant.study_plate || plant.photo);
      list.innerHTML = `<label>Pflanze suchen <input type="search" placeholder="Deutsch oder Latein"></label><div class="library-gallery"></div>`;
      const search = list.querySelector('input');
      const gallery = list.querySelector('.library-gallery');
      function renderPictures() {
        const query = normalizeSearch(search.value.trim());
        gallery.innerHTML = plants.filter(plant => `${plant.de} ${plant.latin}`.toLocaleLowerCase('de').includes(query))
          .map(plant => `<article><h3>${esc(plant.de)}</h3><p><i>${esc(plant.latin)}</i></p>
            <div class="library-thumbs">${[plant.photo, plant.study_plate].filter(Boolean).map(picture =>
              `<figure><a href="${esc(picture.image)}" target="_blank" rel="noopener">
              <img src="${esc(picture.image)}" loading="lazy" alt="${picture.source ? 'Botanische Tafel' : 'Foto'} · ${esc(plant.de)}"></a>
              <figcaption>${picture.source ? sources([picture.source]) : photoCredit(picture)}</figcaption></figure>`).join('')}</div></article>`).join('')
          || '<p>Keine passenden Bilder gefunden.</p>';
      }
      search.oninput = renderPictures;
      renderPictures();
    } catch (error) { fail(error); }
  };
  const upload = document.querySelector('#library-upload');
  if (upload) {
    const fileInput = document.querySelector('#library-file');
    const status = document.querySelector('#library-status');
    upload.onclick = () => fileInput.click();
    fileInput.onchange = async () => {
      const file = fileInput.files[0];
      if (!file) return;
      upload.disabled = true;
      status.textContent = 'Bibliothek wird auf Neo übertragen und geprüft …';
      try {
        const response = await fetch('/api/library-upload', {
          method: 'POST',
          headers: {'Content-Type': 'application/zip', 'X-CSRF-Token': boot.csrf},
          body: file
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw Error(result.error || `Upload fehlgeschlagen (HTTP ${response.status}).`);
        boot = await api('/api/bootstrap');
        updateNavigationCounts();
        if (!status.isConnected) return;
        library();
        document.querySelector('#library-status').textContent = `${result.documents} PDFs und ${result.plants} Pflanzenkarten sind jetzt auf Neo verfügbar.`;
      } catch (error) {
        status.textContent = error.message;
        fileInput.value = '';
        upload.disabled = false;
      }
    };
  }
}
function fileManagement(message = '') {
  const uploads = boot.documents.filter(doc => doc.managed);
  const maxPdfMb = boot.maxPdfBytes / (1024 * 1024);
  const maxImageMb = 20;
  const images = boot.managedImages || [];
  view.innerHTML = `<div class="workspace"><h1>Dateiverwaltung</h1>
    ${boot.libraryUpload ? `<form id="pdf-upload">
      <label>PDFs auswählen (bis ${maxPdfMb} MB je Datei)
        <input type="file" name="pdfs" accept=".pdf,application/pdf" multiple>
      </label>
      <label>Bilder auswählen (PNG, JPEG oder WebP, bis 20 MB je Bild)
        <input type="file" name="images" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" multiple>
      </label>
      <button class="primary">Ausgewählte Dateien hochladen</button>
    </form>` : '<p>Uploads sind auf dieser Instanz deaktiviert.</p>'}
    <p id="file-status" role="status">${esc(message)}</p>
    <h2>Hochgeladene PDFs</h2>
    <div id="uploaded-pdfs"></div><h2>Hochgeladene Bilder</h2><div id="uploaded-images"></div></div>`;
  const status = view.querySelector('#file-status');
  const form = view.querySelector('#pdf-upload');
  const list = view.querySelector('#uploaded-pdfs');
  const imageList = view.querySelector('#uploaded-images');
  const sorted = uploads.sort((a, b) => a.title.localeCompare(b.title, 'de'));
  list.innerHTML = sorted.map(doc => `<details class="folder">
    <summary>${esc(doc.title)} <span>${esc(doc.pages)} S.</span></summary>
    <a data-pdf-title="${esc(doc.title)}" href="/documents/${esc(doc.id)}.pdf">PDF öffnen</a>
    ${form ? `<form data-file-id="${esc(doc.id)}">
      <label>Dateiname <input name="title" value="${esc(doc.title)}" maxlength="255" required></label>
      <div class="row"><button class="secondary">Umbenennen</button>
      <button class="secondary" type="button" data-delete>Löschen</button></div>
    </form>` : ''}
  </details>`).join('') || '<p>Hier erscheinen deine hochgeladenen Lernmaterialien.</p>';

  imageList.innerHTML = images.map(image => `<article class="folder"><img src="${esc(image.image)}" alt="${esc(image.title)}" style="max-width:180px;max-height:140px"><p>${esc(image.title)}</p>${form ? `<button class="secondary" data-image-delete="${esc(image.id)}">Löschen</button>` : ''}</article>`).join('') || '<p>Hier erscheinen hochgeladene Bilder.</p>';
  imageList.querySelectorAll('[data-image-delete]').forEach(button => {
    button.onclick = async () => {
      if (!window.confirm('Bild aus der Dateiverwaltung löschen?')) return;
      try { await api('/api/images/delete', {id: button.dataset.imageDelete}); await refresh('Bild gelöscht.'); }
      catch (error) { status.textContent = error.message; }
    };
  });

  async function refresh(text) {
    boot = await api('/api/bootstrap');
    updateNavigationCounts();
    if (status.isConnected) fileManagement(text);
  }

  if (form) form.onsubmit = async event => {
    event.preventDefault();
    const pdfs = Array.from(form.elements.pdfs.files);
    const imageFiles = Array.from(form.elements.images.files);
    const files = [...pdfs.map(file => ({file, kind:'pdf'})), ...imageFiles.map(file => ({file, kind:'image'}))];
    if (!files.length) { status.textContent = 'Bitte Dateien auswählen.'; return; }
    const button = form.querySelector('button');
    button.disabled = true;
    let uploaded = 0;
    const errors = [];
    try {
      for (const entry of files) {
        const {file, kind} = entry;
        status.textContent = `${file.name} wird hochgeladen …`;
        try {
          const limit = kind === 'pdf' ? boot.maxPdfBytes : maxImageMb * 1024 * 1024;
          if (file.size > limit) throw Error(`Datei überschreitet das Limit von ${limit / 1024 / 1024} MB.`);
          const response = await fetch(kind === 'pdf' ? '/api/documents/upload' : '/api/images/upload', {
            method: 'POST',
            headers: {'Content-Type': file.type, 'X-CSRF-Token': boot.csrf, 'X-Filename': encodeURIComponent(file.name)},
            body: file
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok) throw Error(result.error || `Upload fehlgeschlagen (HTTP ${response.status}).`);
          uploaded++;
        } catch (error) {
          errors.push(`${file.name}: ${error.message}`);
        }
      }
      await refresh([`${uploaded} von ${files.length} Dateien hochgeladen.`, ...errors].join(' '));
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };

  for (const editor of list.querySelectorAll('form')) {
    const id = editor.dataset.fileId;
    const title = editor.elements.title;
    const initialTitle = title.value;
    async function update(action, body, success) {
      const controls = [...editor.elements];
      controls.forEach(control => { control.disabled = true; });
      try {
        await api(`/api/documents/${action}`, {id, ...body});
        await refresh(success);
      } catch (error) {
        status.textContent = error.message;
      } finally {
        controls.forEach(control => { control.disabled = false; });
      }
    }
    editor.onsubmit = event => {
      event.preventDefault();
      return update('rename', {title: title.value}, 'Datei umbenannt.');
    };
    editor.querySelector('[data-delete]').onclick = () => {
      if (window.confirm(`„${initialTitle}“ aus der Bibliothek löschen?`)) {
        return update('delete', {}, 'Datei gelöscht.');
      }
    };
  }
}

let messages = [];
let quizActive = false;
let voiceReplies = false;
let microphone;
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function drawMessages() {
  const log = document.querySelector('.messages');
  if (!log) return;
  log.innerHTML = messages.map(({who, text, refs}) =>
    `<div class="bubble ${who === 'Du' ? 'user' : ''}"><small>${who}</small>${esc(text)}${sources(refs)}</div>`).join('');
  log.scrollTop = log.scrollHeight;
}

function chat(context = '') {
  view.innerHTML = `<div class="workspace"><h1>Lerntutor</h1>
    <p class="sub">${boot.localTutor ? 'Das lokale Modell verarbeitet Fragen und PDF-Auszüge auf dem Rechner der App.' : 'Hermes sendet passende Skriptauszüge an den in Neo eingestellten Anbieter.'}</p>
    ${context ? `<p>Thema · ${esc(context)}</p>` : ''}
    <div class="row">
      <button class="secondary" id="quiz" ${boot.chat ? '' : 'disabled'}>Verständnisfrage stellen lassen</button>
      <button class="secondary" id="reset-chat">Neues Gespräch</button>
      ${boot.neoUrl && !boot.localTutor ? `<a class="source" target="_blank" rel="noopener" href="${esc(boot.neoUrl)}">Codex in Neo verbinden ↗</a>` : ''}
    </div>
    <label id="quiz-state" hidden><input id="quiz-continue" type="checkbox"> Auf die Verständnisfrage antworten</label>
    <div class="chat-shell"><div class="messages" role="log" aria-live="polite"></div>
    <form class="chat-form" id="chat-form">
      <input id="chat-input" aria-label="Nachricht an den Tutor" required maxlength="4000"
        placeholder="Zum Beispiel: Was bedeutet kreuzgegenständig?"
        value="${context ? esc(`Was steht zu «${context}» in den Kursunterlagen?`) : ''}">
      <button class="primary" id="send" ${boot.chat ? '' : 'disabled'}>Senden ↗</button>
    </form></div>
    ${Recognition || window.speechSynthesis ? `<details class="folder"><summary>Sprachchat</summary>
      <p class="sub">Die Spracherkennung hängt vom Browser ab und kann Audio an seinen Sprachdienst senden. Prüfe den erkannten Text vor dem Senden.</p>
      <div class="row">${Recognition ? '<button class="secondary" id="voice-input">Diktieren</button>' : ''}
      ${window.speechSynthesis ? `<label><input id="voice-replies" type="checkbox" ${voiceReplies ? 'checked' : ''}> Antworten vorlesen</label>` : ''}</div>
      <p id="voice-status" role="status"></p></details>` : ''}</div>`;
  drawMessages();
  if (!boot.chat) view.querySelector('.messages').textContent = 'Der Tutor wartet auf die Verbindung mit Ollama oder Hermes.';
  const input = view.querySelector('#chat-input');
  view.querySelector('#chat-form').onsubmit = event => {
    event.preventDefault();
    sendChat(input.value, quizActive && view.querySelector('#quiz-continue').checked ? 'quiz-answer' : quizActive ? 'ask' : undefined);
  };
  view.querySelector('#quiz').onclick = () => sendChat(
    context ? `Stell mir eine Verständnisfrage zu «${context}».` : 'Frage mich zu den Grundlagen aus dem Einstiegsskript ab.', 'quiz');
  view.querySelector('#reset-chat').onclick = async () => {
    if (chatBusy) return;
    try {
      await api('/api/chat/reset', {});
      messages = [];
      quizActive = false;
      window.speechSynthesis?.cancel();
      chat(context);
    } catch (error) { fail(error); }
  };
  const voice = view.querySelector('#voice-replies');
  if (voice) voice.onchange = () => {
    voiceReplies = voice.checked;
    if (!voiceReplies) window.speechSynthesis.cancel();
  };
  const dictate = view.querySelector('#voice-input');
  if (dictate) dictate.onclick = () => {
    if (microphone) {
      microphone.stop();
      return;
    }
    const status = view.querySelector('#voice-status');
    const recognition = new Recognition();
    recognition.lang = 'de-CH';
    recognition.onresult = event => {
      input.value = event.results[0][0].transcript.slice(0, 4000);
      input.focus();
    };
    recognition.onerror = () => { status.textContent = 'Spracherkennung fehlgeschlagen. Mikrofon und Browser prüfen.'; };
    recognition.onend = () => {
      if (microphone === recognition) microphone = null;
      dictate.textContent = 'Diktieren';
      if (status.textContent === 'Mikrofon aktiv') status.textContent = '';
    };
    try {
      recognition.start();
      microphone = recognition;
      dictate.textContent = 'Aufnahme beenden';
      status.textContent = 'Mikrofon aktiv';
    } catch (error) { status.textContent = error.message; }
  };
  updateQuizState();
  setChatBusy();
}

function updateQuizState() {
  const state = view.querySelector('#quiz-state');
  if (!state) return;
  state.hidden = !quizActive;
  state.querySelector('input').checked = quizActive;
}

function setChatBusy() {
  for (const id of ['send', 'quiz', 'reset-chat']) {
    const button = document.getElementById(id);
    if (button) button.disabled = chatBusy || (id !== 'reset-chat' && !boot.chat);
  }
  const send = document.querySelector('#send');
  if (send) send.textContent = chatBusy ? 'Tutor denkt …' : 'Senden ↗';
}

async function sendChat(text, action) {
  if (chatBusy || !text.trim()) return;
  chatBusy = true;
  setChatBusy();
  notice.textContent = '';
  messages.push({who: 'Du', text, refs: []});
  drawMessages();
  const input = document.querySelector('#chat-input');
  if (input) input.value = '';
  try {
    const response = await api('/api/chat', {message: text, action});
    quizActive = response.quiz;
    updateQuizState();
    messages.push({who: 'Tutor', text: response.reply, refs: response.sources});
    drawMessages();
    if (mode === 'chat' && voiceReplies) {
      const utterance = new SpeechSynthesisUtterance(response.reply.replace(/\[\d+\]/g, ''));
      utterance.lang = 'de-CH';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  } catch (error) { fail(error); }
  finally { chatBusy = false; setChatBusy(); }
}
const pdfDialog = document.querySelector('#pdf-dialog');
const pdfFrame = document.querySelector('#pdf-frame');
pdfDialog.addEventListener('close', () => pdfFrame.removeAttribute('src'));

document.addEventListener('click', event => {
  const pdf = event.target.closest('a[data-pdf-title]');
  if (!pdf || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  document.querySelector('#pdf-title').textContent = pdf.dataset.pdfTitle;
  document.querySelector('#pdf-external').href = pdf.href;
  pdfFrame.src = pdf.href;
  pdfDialog.showModal();
});

document.addEventListener('click', event => {
  const favorite = event.target.closest('[data-favorite]');
  if (favorite) {
    toggleFavorite(favorite);
    return;
  }
  const reset = event.target.closest('[data-reset-skill]');
  if (reset) {
    resetSkill(reset.dataset.resetSkill);
    return;
  }
  const button = event.target.closest('[data-mode],[data-go]');
  if (button && boot) {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (button.dataset.go === 'write') writeKind = 'latin';
    go(button.dataset.mode || button.dataset.go, button.dataset.tutorTopic).catch(fail);
  }
});
function openLocation() {
  const links = {'#heute-lernen': 'today', '#fehlende-tafeln': 'missing', '#namen-pruefen': 'names', '#pflanzenliste': 'school', '#botanik': 'botany', '#botanik-test': 'botany-test', '#karteikarten-lernen': 'deck-study', '#pflanzenwissen': 'quick'};
  const target = location.hash === '#bilder-pruefen' || location.hash.startsWith('#bilder-pruefen=')
    ? 'images' : links[location.hash] || 'home';
  if (location.hash.startsWith('#karteikarten-lernen=')) {
    go('deck-study', decodeURIComponent(location.hash.slice('#karteikarten-lernen='.length))).catch(fail);
    return;
  }
  const profileId = new URLSearchParams(location.hash.slice(1)).get('steckbrief');
  go(profileId ? 'quick' : target, profileId).catch(fail);
}
api('/api/bootstrap').then(async data => {
  boot = data;
  if (!data.featureIds?.length && data.plants.length) {
    const [deck, portraits] = await Promise.all([api('/api/deck'), api('/api/herb-profiles')]);
    data.featureIds = [...new Set([
      ...deck.filter(card => card.supplementary?.features?.length).map(card => card.id),
      ...portraits.filter(profile => profile.fields?.features).flatMap(profile => profile.plant_ids)
    ])];
  }
  window.addEventListener('hashchange', openLocation);
  openLocation();
  if (mode !== 'home') updateNavigationCounts();
}).catch(fail);
