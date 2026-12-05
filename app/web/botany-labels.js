'use strict';

const labelDiagrams = [
  {title: 'Pflanzenteile', ref: ['10_Wurzel Skript', 3], labels: [['Blüte', 132, 35], ['Laubblatt', 177, 92], ['Stängel', 132, 122, 'Sprossachse'], ['Hauptwurzel', 132, 177], ['Seitenwurzel', 158, 182]],
    draw({line, ellipse}) {
      line([[20, 143], [240, 143]], '#ae8562');
      line([[132, 35], [132, 143]], '#368052', 5);
      ellipse(156, 97, 27, 11, '#68a96d', -.5);
      ellipse(108, 115, 26, 10, '#68a96d', .45);
      for (const [x, y] of [[118, 28], [145, 28], [132, 19], [140, 43], [122, 43]]) ellipse(x, y, 10, 10, '#bb6f9b');
      ellipse(132, 35, 7, 7, '#e2ae45');
      line([[132, 143], [132, 205]], '#86583e', 6);
      line([[132, 154], [113, 166], [97, 188]], '#86583e', 3);
      line([[132, 166], [151, 174], [167, 196]], '#86583e', 3);
    }},
  {title: 'Blüte im Längsschnitt', ref: [fruitScript, 7], labels: [['Kronblatt', 66, 70], ['Kelchblatt', 84, 137], ['Staubbeutel', 101, 56], ['Narbe', 132, 41], ['Fruchtknoten', 132, 137, 'Ovar']],
    draw({line, ellipse}) {
      ellipse(75, 90, 23, 62, '#d68bb7', -.47);
      ellipse(185, 90, 23, 62, '#d68bb7', .47);
      ellipse(93, 142, 27, 9, '#77a769', .4);
      ellipse(171, 142, 27, 9, '#77a769', -.4);
      line([[132, 148], [132, 193]], '#368052', 7);
      line([[132, 129], [132, 42]], '#729749', 7);
      ellipse(132, 41, 11, 5, '#729749');
      ellipse(132, 137, 21, 18, '#9fb86a');
      line([[115, 130], [101, 57]], '#a16b29', 3);
      line([[149, 130], [163, 57]], '#a16b29', 3);
      ellipse(101, 56, 9, 6, '#dfa83f');
      ellipse(163, 56, 9, 6, '#dfa83f');
    }},
  {title: 'Frucht · Kirsche im Querschnitt', ref: [fruitScript, 9], labels: [['Fruchthaut', 69, 63, 'Exokarp', 'Exocarp'], ['Fruchtfleisch', 79, 116, 'Mesokarp', 'Mesocarp'], ['Steinkern', 122, 76, 'verholztes Endokarp', 'Endokarp', 'Endocarp'], ['Samen', 132, 104]],
    draw({ellipse, line}) {
      line([[131, 46], [126, 20], [151, 9]], '#52854d', 5);
      ellipse(132, 107, 78, 69, '#9c394d');
      ellipse(132, 107, 72, 63, '#e78190');
      ellipse(132, 107, 31, 41, '#a9714b');
      ellipse(132, 107, 14, 26, '#f2cf94');
    }},
  {title: 'Beere · Tomate im Querschnitt', ref: [fruitScript, 8], labels: [['Fruchthaut', 69, 61, 'Exokarp', 'Exocarp'], ['Fruchtwand', 130, 46, 'Perikarp'], ['Samenkammer', 102, 98], ['Samen', 149, 113]],
    draw({ellipse}) {
      ellipse(132, 104, 80, 72, '#aa3b36');
      ellipse(132, 104, 74, 66, '#ef7661');
      ellipse(98, 106, 28, 43, '#af514b');
      ellipse(166, 106, 28, 43, '#af514b');
      for (const [x, y] of [[93, 82], [113, 121], [90, 127], [149, 113], [165, 82], [174, 126]]) ellipse(x, y, 5, 9, '#fee2a2', .4);
    }},
  {title: 'Samen · Bohne im Längsschnitt', ref: [flowerScript, 3], labels: [['Samenschale', 72, 54], ['Keimblatt', 112, 80, 'Kotyledon', 'Kotyledonen', 'Keimblätter'], ['Keimwurzel', 171, 139]],
    draw({ellipse, line}) {
      ellipse(134, 105, 88, 69, '#946247', .2);
      ellipse(134, 105, 82, 63, '#f2d2a1', .2);
      ellipse(113, 94, 57, 43, '#e7ac72', .2);
      line([[143, 130], [155, 121], [164, 129], [180, 151]], '#537b47', 8);
    }},
  {title: 'Typische Blüte der Kreuzblütler', term: 'Kreuzblütler', ref: [botanyScript, 7],
    note: 'Bei den Kreuzblütlern (Brassicaceae, früher Cruciferae) bilden vier Kronblätter ein Kreuz. In der Mitte stehen vier lange und zwei kurze Staubblätter.',
    labels: [['Kronblatt', 132, 47], ['Langes Staubblatt', 149, 91], ['Kurzes Staubblatt', 104, 110]],
    draw({line, ellipse}) {
      for (const [x, y, rx, ry] of [[132, 46, 24, 36], [132, 175, 24, 36], [68, 110, 36, 24], [196, 110, 36, 24]]) {
        ellipse(x, y, rx, ry, '#b885bd');
      }
      for (const [x, y] of [[115, 91], [149, 91], [115, 129], [149, 129], [104, 110], [160, 110]]) {
        line([[132, 110], [x, y]], '#69844e', 2);
        ellipse(x, y, 5, 4, '#e2a143');
      }
      ellipse(132, 110, 6, 6, '#46743d');
    }},
  {title: 'Doppeldolde', term: 'Doppeldolde', ref: [botanyScript, 9],
    note: 'Die Hauptstrahlen entspringen am selben Punkt. Jeder endet in einem Döldchen mit eigenen Blütenstielen.',
    labels: [['Gemeinsamer Ansatz der Hauptstrahlen', 132, 151], ['Hauptstrahl', 100, 115], ['Döldchen', 189, 48]],
    draw({line, ellipse}) {
      line([[132, 201], [132, 151]], '#347452', 5);
      for (const [x, y] of [[54, 67], [121, 56], [189, 72]]) {
        line([[132, 151], [x, y]], '#347452', 4);
        for (const [dx, dy] of [[-24, -8], [-13, -19], [0, -25], [14, -20], [25, -10]]) {
          line([[x, y], [x + dx, y + dy]], '#569366', 2);
          ellipse(x + dx, y + dy, 5, 4, '#d59b43');
        }
      }
    }},
  {title: 'Pfahlwurzel', term: 'Pfahlwurzel', ref: ['10_Wurzel Skript', 13],
    note: 'Die kräftige Hauptwurzel wächst nach unten. Dünnere Seitenwurzeln zweigen von ihr ab.',
    labels: [['Hauptwurzel', 131, 111], ['Seitenwurzel', 181, 103]],
    draw({line, ellipse}) {
      line([[22, 55], [244, 55]], '#a48261');
      line([[132, 26], [132, 55]], '#347452', 5);
      ellipse(107, 32, 29, 10, '#6aa370', .45);
      ellipse(156, 26, 27, 10, '#6aa370', -.45);
      for (const y of [77, 108, 139]) {
        line([[132, y], [97, y + 17], [73, y + 37]], '#9a6a4d', 3);
        line([[132, y + 8], [172, y + 12], [195, y + 34]], '#9a6a4d', 3);
      }
      line([[132, 55], [132, 108]], '#9c6241', 19);
      line([[132, 108], [134, 148]], '#9c6241', 13);
      line([[134, 148], [132, 180]], '#9c6241', 8);
      line([[132, 180], [129, 201]], '#9c6241', 4);
    }},
  {title: 'Wurzelhaare', term: 'Wurzelhaare', ref: ['10_Wurzel Skript', 6],
    note: 'Wurzelhaare sind feine Ausstülpungen einzelner Zellen hinter der Wurzelspitze. Die Wurzelhaube schützt die Spitze.',
    labels: [['Wurzelhaar', 172, 91, '', 'Wurzelhaare'], ['Wurzelhaube', 132, 191, 'Kalyptra']],
    draw({line, ellipse}) {
      line([[132, 25], [132, 171]], '#b68860', 37);
      ellipse(132, 176, 18, 24, '#b68860');
      ellipse(132, 188, 13, 12, '#986846');
      for (const y of [65, 78, 91, 104, 117, 130]) {
        line([[114, y], [95, y - 2], [82, y + 3]], '#734e39', 2);
        line([[150, y], [169, y - 2], [183, y + 3]], '#734e39', 2);
      }
    }}
];

function labelCaption([name, , , technical]) {
  return technical ? `${name} (${technical})` : name;
}

function diagramMarkup(index, reveal = false, quiz = false) {
  const {title, labels, note, ref} = labelDiagrams[index];
  return `<canvas class="label-diagram" data-diagram="${index}" width="264" height="216"
    role="img" aria-label="${quiz ? 'Botanische Zeichnung zur Frage' : esc(title)} mit ${labels.length} nummerierten Markierungen"></canvas>
    ${reveal ? `${note ? `<p>${esc(note)}</p>` : ''}
      <ol>${labels.map(label => `<li>${esc(labelCaption(label))}</li>`).join('')}</ol>
      ${ref ? courseSource(ref) : ''}` : ''}`;
}

function termDiagram(term, reveal) {
  const reuse = {'Wurzelhaube': 'Wurzelhaare'};
  const index = labelDiagrams.findIndex(diagram => diagram.term === (reuse[term] || term));
  return index < 0 ? botanicalIllustration(term, reveal) : diagramMarkup(index, reveal, !reveal);
}

function drawLabelDiagrams(root) {
  for (const canvas of root.querySelectorAll('[data-diagram]')) {
    const ctx = canvas.getContext('2d');
    const diagram = labelDiagrams[Number(canvas.dataset.diagram)];
    const ellipse = (x, y, rx, ry, fill, angle = 0) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    };
    const line = (points, color, width = 2) => {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    diagram.draw({ellipse, line});
    diagram.labels.forEach(([, x, y], number) => {
      ellipse(x, y, 10, 10, '#fff4d8');
      ellipse(x, y, 8, 8, '#234037');
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(number + 1, x, y);
    });
  }
}

function labelExercise(index = 0) {
  const {title, labels} = labelDiagrams[index];
  view.innerHTML = `<div class="workspace"><h1>Botanik beschriften</h1>
    <div class="toolbar"><button class="secondary" data-go="botany">Zu den Begriffen</button>
    ${restartSetButton}${resetSkillButton('features')}
    <label>Zeichnung <select id="label-topic">${labelDiagrams.map(({title}, i) =>
      `<option value="${i}" ${index === i ? 'selected' : ''}>${esc(title)}</option>`).join('')}</select></label></div>
    ${diagramMarkup(index)}
    <form id="diagram-answers">${labels.map((_, i) =>
      `<label>Markierung ${i + 1}<select required><option value="">Begriff wählen</option>
      ${labels.flatMap(([name, , , technical]) => [name, technical].filter(Boolean))
        .sort((a,b) => a.localeCompare(b, 'de')).map(name => `<option>${esc(name)}</option>`).join('')}</select></label>`).join('')}
      <button class="primary">Beschriftung prüfen</button></form>
    <div id="diagram-result" aria-live="polite"></div></div>`;
  drawLabelDiagrams(view);
  view.querySelector('[data-restart-set]').onclick = () => labelExercise(index);
  view.querySelector('#label-topic').onchange = event => labelExercise(Number(event.target.value));
  view.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const choices = [...event.target.querySelectorAll('select')];
    const matches = choices.map((choice, i) => {
      const [name, , , technical, ...aliases] = labels[i];
      return [name, technical, ...aliases].includes(choice.value);
    });
    const correct = matches.filter(Boolean).length;
    (progress.labels ??= {})[title] = correct === labels.length;
    save();
    view.querySelector('#diagram-result').innerHTML = `<div class="result"><strong>${correct} von ${labels.length} richtig</strong>
      <ol>${labels.map((label, i) => `<li>${esc(labelCaption(label))} · ${matches[i] ? 'richtig' : 'korrigiert'}</li>`).join('')}</ol></div>`;
  };
}
