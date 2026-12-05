'use strict';

const herbTopics = {
  features: ['Botanische Merkmale', 'Woran erkennst du diese Pflanze?'],
  habitat: ['Vorkommen', 'Wo wächst diese Pflanze typischerweise?'],
  parts: ['Verwendete Teile', 'Welche Pflanzenteile nennt das Skript als verwendet?'],
  contents: ['Inhaltsstoffe', 'Welche Inhaltsstoffe nennt das Skript?'],
  effects: ['Beschriebene Heilwirkung', 'Welche Wirkungen schreibt das Skript der Pflanze zu?'],
  applications: ['Volksmedizinische Anwendungen', 'Welche traditionellen Anwendungsgebiete nennt das Skript?']
};

function herbQuestion(plant, topic) {
  const prompts = {
    features: 'Welche Merkmale beschreibt das Skript für',
    habitat: 'Welche Standorte nennt das Skript für',
    parts: 'Welche verwendeten Pflanzenteile nennt das Skript für',
    contents: 'Welche Inhaltsstoffe nennt das Skript für',
    effects: 'Welche Wirkungen beschreibt das Skript für',
    applications: 'Welche traditionellen Anwendungen beschreibt das Skript für'
  };
  return `${prompts[topic]} ${plant.de}?`;
}

function herbCaption(plant) {
  return `<h2>${esc(plant.de)} <small><i>${esc(plant.latin)}</i></small></h2>`;
}

function herbPicture(plant) {
  const pictures = plant.pictures || [];
  return pictures.length ? `<div class="herb-pictures">${pictures.map(picture => `<figure>
    <a href="${esc(picture.image)}" target="_blank" rel="noopener" aria-label="Bild vergrössern · ${esc(picture.de)}">
      <img loading="lazy" src="${esc(picture.image)}" alt="${esc(picture.de)}">
    </a><figcaption>${pictures.length > 1 ? esc(picture.de) : ''}${photoCredit(picture.photo)}</figcaption>
  </figure>`).join('')}</div>` : '';
}

function herbProfileFields(plant) {
  const refs = Object.keys(herbTopics).filter(id => plant.fields[id]).map(id => herbSource(plant, id));
  const unique = refs.filter((ref, i) => refs.findIndex(other => other.doc === ref.doc && other.page === ref.page) === i);
  return `<section class="herb-fields">
    ${Object.entries(herbTopics).map(([id, [label]]) => `<h3>${label}</h3>
      <p>${esc(plant.fields[id] || 'Im Steckbrief des Skripts nicht separat ausgewiesen.')}</p>`).join('')}
    <p class="sub">Heilwirkungen und volksmedizinische Anwendungen sind Angaben aus den Kursunterlagen.</p>
    ${sources(unique)}
    <button class="secondary" data-herb-test="${esc(plant.number)}">Zu dieser Pflanze testen</button>
    <button class="secondary" data-go="chat" data-tutor-topic="${esc(plant.latin)}">Tutor zu dieser Pflanze</button>
  </section>`;
}

function herbQuiz(plants, topic) {
  const options = plants.map(plant => ({
    plant,
    topics: Object.keys(herbTopics).filter(id => (topic === 'all' || topic === id) && plant.fields[id])
  })).filter(entry => entry.topics.length);
  const queue = [];
  while (queue.length < 5 && options.length) {
    const [entry] = options.splice(Math.floor(Math.random() * options.length), 1);
    queue.push({plant: entry.plant, topic: entry.topics[Math.floor(Math.random() * entry.topics.length)]});
  }
  const total = queue.length;
  let index = 0;
  function render() {
    const current = queue[index];
    view.innerHTML = `<div class="workspace"><h1>Schnellfragen</h1>
      <button class="secondary" data-go="deck">← Zum Karteikasten</button> ${restartSetButton}
      <div id="herb-question" aria-live="polite"></div></div>`;
    view.querySelector('[data-restart-set]').onclick = () => {
      queue.length = total;
      index = 0;
      render();
    };
    const panel = document.querySelector('#herb-question');
    if (!current) {
      panel.innerHTML = total ? '<p>Runde abgeschlossen.</p>' : '<p>Für dieses Thema gibt es noch keine Fragen.</p>';
      return;
    }
    const {plant, topic: id} = current;
    panel.innerHTML = `<p>${index < total ? `Frage ${index + 1} von ${total}` : `Wiederholung ${index - total + 1} von ${queue.length - total}`} · ${herbTopics[id][0]}</p>
      <div class="herb-layout ${plant.pictures?.length ? '' : 'herb-without-image'}">${herbPicture(plant)}<div>
      ${herbCaption(plant)}<p>${esc(herbQuestion(plant, id))}</p>
      <div id="herb-answer"><button class="primary" id="herb-reveal">Antwort aufdecken</button></div></div></div>`;
    document.querySelector('#herb-reveal').onclick = () => {
      document.querySelector('#herb-answer').innerHTML = `<p>${esc(plant.fields[id])}</p>${sources([herbSource(plant, id)])}
        <div class="row">${index < total ? '<button class="secondary" id="herb-again">Unsicher</button>' : ''}
        <button class="primary" id="herb-next">${index < total ? 'Gewusst' : 'Weiter'}</button></div>`;
      const again = document.querySelector('#herb-again');
      if (again) again.onclick = () => { queue.push(current); index++; render(); };
      document.querySelector('#herb-next').onclick = () => { index++; render(); };
    };
  }
  render();
}

function herbSource(plant, topic) {
  return topic === 'applications' ? plant.application_source || plant.source : plant.source;
}

function herbTest(plants, selectedTopic, singlePlant) {
  const availableTopics = plant => Object.keys(herbTopics).filter(id =>
    (selectedTopic === 'all' || id === selectedTopic) && plant.fields[id]);
  const questions = singlePlant
    ? availableTopics(singlePlant).map(topic => ({plant: singlePlant, topic}))
    : plants.flatMap(plant => {
      const topics = availableTopics(plant);
      return topics.length ? [{plant, topic: topics[Math.floor(Math.random() * topics.length)]}] : [];
    });
  if (!singlePlant) shuffleHerbItems(questions);
  let index = 0;
  let correct = 0;
  const mistakes = [];
  view.innerHTML = `<div class="workspace"><h1>${singlePlant ? 'Pflanzentest' : 'Kurspflanzen-Test'}</h1>
    <button class="secondary" data-go="deck">← Zum Karteikasten</button> ${restartSetButton}<div id="herb-test-task"></div></div>`;
  const panel = document.querySelector('#herb-test-task');
  view.querySelector('[data-restart-set]').onclick = () => {
    index = 0;
    correct = 0;
    mistakes.length = 0;
    showQuestion();
  };
  function showQuestion() {
    const entry = questions[index];
    if (!entry) {
      panel.innerHTML = questions.length ? `<h2>${correct} von ${questions.length} richtig</h2>
        ${mistakes.length ? `<details class="folder"><summary>Fehler ansehen</summary>
        ${mistakes.map(({plant, topic}) => `<p><strong>${esc(plant.de)} · ${herbTopics[topic][0]}</strong><br>
        ${esc(plant.fields[topic])}</p>${sources([herbSource(plant, topic)])}`).join('')}</details>` : ''}`
        : '<p>Für diese Pflanze ist zu diesem Thema keine Testfrage verfügbar.</p>';
      return;
    }
    const {plant, topic} = entry;
    const answer = plant.fields[topic];
    const alternatives = [...new Set(plants.filter(other => !other.plant_ids.some(id => plant.plant_ids.includes(id)))
      .map(other => other.fields[topic]).filter(value => value && value !== answer))];
    shuffleHerbItems(alternatives);
    const options = shuffleHerbItems([answer, ...alternatives.slice(0, 2)]);
    panel.innerHTML = `<p>Frage ${index + 1} von ${questions.length} · ${herbTopics[topic][0]}</p>
      <div class="herb-layout ${plant.pictures?.length ? '' : 'herb-without-image'}">${herbPicture(plant)}<div>
      ${herbCaption(plant)}<p>${esc(herbQuestion(plant, topic))}</p>
      <div class="choices herb-test-options">${options.map((option, i) => `<button data-herb-option="${i}">${esc(option)}</button>`).join('')}</div>
      <div id="herb-test-feedback" aria-live="polite"></div></div></div>`;
    const buttons = [...panel.querySelectorAll('[data-herb-option]')];
    buttons.forEach((button, i) => {
      button.onclick = () => {
        const right = options[i] === answer;
        correct += Number(right);
        if (!right) mistakes.push(entry);
        buttons.forEach(control => { control.disabled = true; });
        document.querySelector('#herb-test-feedback').innerHTML = `<div class="result ${right ? '' : 'wrong'}">
          <strong>${right ? 'Richtig' : 'Richtige Antwort'}</strong><p>${esc(answer)}</p>
          ${sources([herbSource(plant, topic)])}</div>
          <button class="primary herb-next" id="herb-test-next">${index + 1 === questions.length ? 'Ergebnis anzeigen' : 'Weiter'}</button>`;
        const next = document.querySelector('#herb-test-next');
        next.onclick = () => { index++; showQuestion(); };
        next.focus();
      };
    });
  }
  showQuestion();
}

function shuffleHerbItems(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function supplementaryFields(fields = {}) {
  if (!Object.keys(fields).length) return '';
  const labels = {
    features: 'Botanische Merkmale', habitat: 'Vorkommen', parts: 'Verwendung',
    contents: 'Inhaltsstoffe', comparison: 'Verwechslung'
  };
  return `<section class="herb-fields"><h3>Weitere botanische Quellen</h3>
    ${Object.entries(labels).filter(([id]) => fields[id]?.length).map(([id, label]) =>
      `<h4>${label}</h4>${fields[id].map(item =>
        `<p class="course-excerpt">${esc(item.text)}</p>${sources([item.source])}`).join('')}`).join('')}
  </section>`;
}

async function featurePractice() {
  const token = round;
  const [deck, profiles] = await Promise.all([api('/api/deck'), api('/api/herb-profiles')]);
  if (token !== round) return;
  const ids = new Set(boot.featureIds);
  const cards = deck.filter(plant => ids.has(plant.id) && inScope(plant, plantScope)).map(plant => {
    const entries = profiles.filter(profile => profile.plant_ids.includes(plant.id) && profile.fields.features)
      .map(profile => ({text: profile.fields.features, source: profile.source}));
    return {plant, entries: [...entries, ...(plant.supplementary?.features || [])]};
  });
  shuffleHerbItems(cards);
  let index = 0;
  function render(reveal = false) {
    const card = cards[index];
    view.innerHTML = `<div class="workspace"><h1>Botanische Merkmale</h1>
      <div class="toolbar">${restartSetButton}${resetSkillButton('features')}
      <button class="secondary" data-go="botany">Zu den Botanikbegriffen</button></div>
      <div id="feature-task"></div></div>`;
    view.querySelector('[data-restart-set]').onclick = () => { index = 0; render(); };
    const panel = view.querySelector('#feature-task');
    panel.addEventListener('favoriteschange', () => {
      if (plantScope === 'favorites' && card && !isFavorite(card.plant.id)) {
        cards.splice(index, 1);
        render();
      }
    });
    if (!card) {
      panel.textContent = cards.length ? `Set abgeschlossen · ${cards.length} Karten geübt.` : 'Für diesen Bereich sind noch keine Merkmale hinterlegt.';
      return;
    }
    const {plant, entries} = card;
    panel.innerHTML = `<p role="status">Karte ${index + 1} von ${cards.length}</p>
      ${herbCaption(plant)}
      ${favoriteButton(plant)}
      ${plant.image ? `<img class="test-plant-image" src="${esc(plant.image)}" alt="${esc(plant.de)}">` : ''}
      <p>Welche botanischen Merkmale erkennst du oder erinnerst du?</p>
      ${reveal ? entries.map(item => `<p class="course-excerpt">${esc(item.text)}</p>${sources([item.source])}`).join('') +
        '<div class="row"><button class="primary" data-feature-answer="true">Gewusst</button><button class="secondary" data-feature-answer="false">Noch üben</button></div>'
        : '<button class="primary" id="reveal-features">Merkmale aufdecken</button>'}`;
    const button = panel.querySelector('#reveal-features');
    if (button) button.onclick = () => render(true);
    for (const option of panel.querySelectorAll('[data-feature-answer]')) {
      option.onclick = () => {
        recordSkill(plant.id, 'features', option.dataset.featureAnswer === 'true');
        index++;
        save();
        render();
      };
    }
  }
  render();
}
