'use strict';

async function today(restart = false) {
  const token = round;
  const deck = await api('/api/deck');
  if (token !== round) return;
  const scope = ['additional', 'favorites'].includes(plantScope) ? plantScope : 'school';
  const candidates = deck.filter(plant => inScope(plant, scope));
  const available = new Map(candidates.map(plant => [plant.id, plant]));
  const lessons = progress.todayByScope ??= {};
  if (!lessons.school && progress.today?.ids?.every(id => deck.some(plant => plant.id === id && inScope(plant, 'school')))) {
    lessons.school = progress.today;
  }
  delete progress.today;
  let lesson = lessons[scope];
  if (restart || !lesson || !lesson.ids.length || lesson.ids.some(id => !available.has(id))) {
    const ranked = shuffleHerbItems(candidates).sort((a, b) =>
      skillLevel(a.id, 'recognize') + skillLevel(a.id, 'write') -
      skillLevel(b.id, 'recognize') - skillLevel(b.id, 'write'));
    const picks = [];
    for (const section of ['Bäume', 'Beeren & Sträucher, Wildfrüchte']) {
      const index = ranked.findIndex(plant => plant.sections?.includes(section));
      if (index >= 0) picks.push(ranked.splice(index, 1)[0]);
    }
    lesson = lessons[scope] = {ids: shuffleHerbItems([...picks, ...ranked.slice(0, 5 - picks.length)])
      .map(plant => plant.id), step: 0, scope};
    save();
  }
  async function render() {
    const size = lesson.ids.length;
    const pass = Math.floor(lesson.step / size);
    const plant = available.get(lesson.ids[lesson.step % size]);
    const headings = ['Anschauen', 'Namen erkennen', 'Namen schreiben'];
    view.innerHTML = `<div class="workspace"><h1>Heute lernen</h1><div class="toolbar">
      <label>Pflanzenauswahl <select id="today-scope">
        <option value="school">Pflanzenliste</option><option value="additional">Weitere Pflanzen</option><option value="favorites">Favoriten</option>
      </select></label>${restartSetButton}</div><div id="lesson" aria-live="polite"></div></div>`;
    const selector = view.querySelector('#today-scope');
    selector.value = scope;
    selector.onchange = () => {
      rememberScope(selector.value);
      go('today').catch(fail);
    };
    view.querySelector('[data-restart-set]').onclick = () => {
      lesson.step = 0;
      save();
      render().catch(fail);
    };
    const panel = view.querySelector('#lesson');
    panel.addEventListener('favoriteschange', () => {
      if (scope === 'favorites') go('today').catch(fail);
    });
    if (!size) {
      panel.textContent = scope === 'favorites' ? 'Markiere zuerst Pflanzen im Karteikasten als Favoriten.'
        : scope === 'school' ? 'Für diese Einheit benötigst du Pflanzenliste.pdf in der Bibliothek.' : 'Für diese Auswahl sind noch keine weiteren Pflanzen vorhanden.';
      return;
    }
    if (!plant || pass >= headings.length) {
      panel.innerHTML = `<h2>${size === 5 ? 'Fünf' : size} Pflanzen geübt</h2><button class="primary" id="next-lesson">Neue Einheit</button>`;
      panel.querySelector('button').onclick = () => today(true).catch(fail);
      return;
    }
    function next() {
      lesson.step++;
      save();
      render().catch(fail);
    }
    const image = boot.plants.find(item => item.id === plant.id)?.recognition_image || plant.image;
    panel.innerHTML = `<p>${headings[pass]} · Pflanze ${lesson.step % size + 1} von ${size}</p>
      ${image ? `<img class="test-plant-image" src="${esc(image)}" alt="Pflanzenbild">` : `<p>Deutscher Hinweis · ${esc(plant.de)}</p>`}
      <div id="lesson-task"></div>`;
    const task = panel.querySelector('#lesson-task');
    if (pass === 0) {
      task.innerHTML = `<h2>${esc(plant.de)} · <i>${esc(plant.latin)}</i></h2>
        ${photoCredit(plant.photo)}<div class="row">${favoriteButton(plant)}<button class="primary" id="lesson-next">Weiter</button></div>`;
      task.querySelector('#lesson-next').onclick = next;
      return;
    }
    const challenge = await api('/api/challenge?' + new URLSearchParams({id: plant.id, scope: scope === 'favorites' ? 'all' : scope, text: image ? '0' : '1'}));
    if (token !== round || !task.isConnected) return;
    task.innerHTML = pass === 1
      ? `<h2>Welcher lateinische Name passt?</h2><div class="choices">${challenge.options.map(option =>
          `<button data-lesson-answer="${esc(option.id)}"><i>${esc(option.label)}</i></button>`).join('')}</div>`
      : '<form><label for="lesson-name">Lateinischer Name</label><input id="lesson-name" autocomplete="off" spellcheck="false" required><button class="primary">Antwort prüfen</button></form>';
    async function answer(value) {
      const controls = task.querySelectorAll('button,input');
      controls.forEach(control => { control.disabled = true; });
      try {
        const result = await api('/api/answer', {challenge: challenge.challenge, mode: pass === 1 ? 'choice' : 'latin', answer: value});
        if (token !== round || !task.isConnected) return;
        rate(result.plant, result.correct, pass === 1 ? 'choice' : 'write');
        task.innerHTML = `<div class="result ${result.correct ? '' : 'wrong'}">
          <strong>${result.correct ? 'Richtig' : 'Noch üben'}</strong>
          <p>${esc(result.plant.de)} · <i>${esc(result.plant.latin)}</i></p>${photoCredit(result.plant.photo)}</div>
          <div class="row">${favoriteButton(result.plant)}<button class="primary" id="lesson-next">Weiter</button></div>`;
        task.querySelector('#lesson-next').onclick = next;
        task.querySelector('#lesson-next').focus();
      } catch (error) {
        if (token === round && task.isConnected) {
          fail(error);
          render().catch(fail);
        }
      }
    }
    task.querySelectorAll('[data-lesson-answer]').forEach(button => {
      button.onclick = () => answer(button.dataset.lessonAnswer);
    });
    const form = task.querySelector('form');
    if (form) {
      form.onsubmit = event => { event.preventDefault(); answer(form.querySelector('input').value.trim()); };
      form.querySelector('input').focus();
    }
  }
  await render();
}

function schoolAudit() {
  const audit = boot.schoolAudit;
  const list = names => names.length
    ? `<ul>${names.map(name => `<li><i>${esc(name)}</i></li>`).join('')}</ul>` : '<p>Keine.</p>';
  const source = boot.documents.find(doc => doc.title.toLowerCase() === 'pflanzenliste.pdf');
  view.innerHTML = `<div class="workspace"><h1>Abgleich mit der Pflanzenliste</h1>
    <p>80 nummerierte Steckbriefe behandeln 81 Taxa. Der Veilchen-Steckbrief enthält zwei Arten.</p>
    <p>${audit.matched} Taxa im Kursstapel. Der Abgleich verwendet wissenschaftliche Namen und hinterlegte Synonyme.</p>
    ${source ? sources([{doc: source.id, title: source.title, page: 1}]) : ''}
    <details class="folder"><summary>Fehlende Kurstaxa · ${audit.missing.length}</summary>${list(audit.missing)}</details>
    ${audit.restored.length ? `<details class="folder"><summary>Ergänzte Kurstaxa · ${audit.restored.length}</summary>${list(audit.restored)}</details>` : ''}
    <details class="folder"><summary>Bisherige Kurstaxa ausserhalb der Pflanzenliste · ${audit.extra.length}</summary>${list(audit.extra)}</details>
    <details class="folder"><summary>Weitere Taxa der Pflanzenliste · ${audit.otherSchool.length}</summary>${list(audit.otherSchool)}</details>
    <details class="folder"><summary>Taxa der Pflanzenliste ohne Karte · ${audit.missingSchool.length}</summary>${list(audit.missingSchool)}</details></div>`;
}
