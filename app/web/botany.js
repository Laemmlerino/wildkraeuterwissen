'use strict';

const berryScript = '08_1_';
const botanyScript = '02_Botanik 1_Skript';
const flowerScript = '02_Botanik 2_Skript';
const fruitScript = '02_Botanik 3_Skript';
const substanceScript = '05_Sekunda';
const profiles = {
  'hippophae-rhamnoides': {
    leaf: 'Schmale, lanzettliche Blätter mit silbriger Unterseite.',
    features: 'Dorniger Strauch. Die orangen Früchte sitzen dicht entlang der Zweige.',
    contents: 'Die Früchte enthalten Vitamin C. In den Ölen kommen Tocopherole (Vitamin E) vor.',
    comparison: 'Beim Feuerdorn stehen die Früchte in Büscheln. Seine Blätter sind dicker und glänzen.',
    source: [berryScript, 4]
  },
  'berberis-vulgaris': {
    leaf: 'Kleine, elliptische Blätter in Büscheln an den Kurztrieben.',
    features: 'Häufig dreiteilige Dornen, hängende Trauben aus gelben Blüten und längliche rote Beeren.',
    contents: 'Die Früchte enthalten Vitamin C und Carotinoide.',
    comparison: 'Die Mahonie hat ledrige, gefiederte Blätter und dunkle Früchte.',
    source: [berryScript, 6]
  },
  holunder: {
    leaf: 'Gegenständig und unpaarig gefiedert, meist mit fünf bis sieben gesägten Fiederblättchen.',
    features: 'Verholzender Strauch mit flachen, weissen Blütenständen. Reife Fruchtstände hängen nach unten.',
    contents: 'Das Skript nennt unter anderem Vitamin C und Beta-Carotin.',
    comparison: 'Der Rote Holunder hat aufrechte rote Fruchtstände. Der Zwergholunder verholzt nicht.',
    source: [berryScript, 8]
  },
  'rosa-canina': {
    leaf: 'Unpaarig gefiedert, mit gesägten, elliptischen Fiederblättchen.',
    features: 'Bogig wachsende Zweige, gebogene Stacheln und eiförmige, rote Hagebutten.',
    contents: 'Die Fruchtschale enthält Vitamin C und verschiedene Carotinoide.',
    comparison: 'Weitere Wildrosen haben ähnliche Hagebutten. Fruchtmerkmale allein genügen häufig nicht zur exakten Artbestimmung.',
    source: [berryScript, 15]
  },
  'sorbus-aucuparia': {
    leaf: 'Unpaarig gefiedert mit neun bis siebzehn länglichen Fiederblättchen.',
    features: 'Kleiner Baum oder Strauch mit weissen Blütenständen und orangeroten Früchten.',
    contents: 'Die Früchte enthalten Vitamin C und Beta-Carotin.',
    source: [berryScript, 20]
  },
  'vaccinium-myrtillus': {
    leaf: 'Kleine, elliptische Blätter mit fein gesägtem Rand.',
    features: 'Niedriger Strauch mit grünen kantigen Stängeln und dunkelblauen Früchten.',
    contents: 'Das Skript nennt Vitamin C und Vitamin E.',
    comparison: 'Die Rauschbeere hat im Gegensatz zur Heidelbeere helles Fruchtfleisch.',
    source: [berryScript, 24]
  }
};

const leafDiagrams = {
  'Gegenständig': {
    leaves: [[110, 65, -1], [110, 65, 1], [110, 115, -1], [110, 115, 1]],
    description: 'Zwei Paare grüner Blätter sitzen an einem senkrechten Stängel. In jedem Paar stehen die Blätter auf gleicher Höhe.'
  },
  'Wechselständig': {
    leaves: [[110, 48, -1], [110, 82, 1], [110, 116, -1], [110, 150, 1]],
    description: 'Vier Blätter sitzen in unterschiedlicher Höhe am Stängel, von oben nach unten abwechselnd links und rechts.'
  },
  'Unpaarig gefiedert': {
    leaves: [[110, 66, -1], [110, 66, 1], [110, 112, -1], [110, 112, 1], [110, 66, 0]],
    description: 'Eine Blattachse trägt je zwei seitliche Blättchen links und rechts und ein einzelnes Blättchen an der Spitze.'
  },
  'Paarig gefiedert': {
    leaves: [[110, 66, -1], [110, 66, 1], [110, 112, -1], [110, 112, 1]],
    description: 'Eine Blattachse trägt vier seitliche Blättchen. Die Achse endet über dem letzten Paar ohne einzelnes Endblättchen.'
  }
};

function drawLeafDiagrams(root) {
  for (const canvas of root.querySelectorAll('canvas[data-leaf-diagram]')) {
    const {leaves} = leafDiagrams[canvas.dataset.leafDiagram];
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#45593a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(110, leaves.some(leaf => leaf[2] === 0) ? 66 : 34);
    ctx.lineTo(110, 178);
    ctx.stroke();
    ctx.fillStyle = '#37462d';
    ctx.font = '13px sans-serif';
    ctx.fillText(canvas.dataset.leafDiagram.includes('gefiedert') ? 'Blattstiel' : 'Stängel', 122, 177);

    for (const [x, y, side] of leaves) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(side === 0 ? -Math.PI / 2 : side < 0 ? Math.PI + .35 : -.35);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(24, -20, 62, 0);
      ctx.quadraticCurveTo(24, 20, 0, 0);
      ctx.fillStyle = '#719a5b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.moveTo(0, 0);
      ctx.lineTo(53, 0);
      ctx.stroke();
      ctx.restore();
    }
  }
}

const botanyCards = [
  ['Gegenständig', 'Blattstellung', 'Zwei Blätter sitzen auf gleicher Höhe einander gegenüber.',
    'Welche Blattstellung zeigt die Zeichnung?', ['Quirlig', 'Wechselständig', 'Gegenständig'], 2, [berryScript, 8]],
  ['Unpaarig gefiedert', 'Blatttyp', 'Seitliche Fiederblättchen stehen entlang einer Achse, an der Spitze sitzt ein einzelnes Endblättchen.',
    'Welchen Blatttyp zeigt die Zeichnung?', ['Unpaarig gefiedert', 'Paarig gefiedert', 'Einfach'], 0, [berryScript, 8]],
  ['Wechselständig', 'Blattstellung', 'An jedem Stängelknoten sitzt ein Blatt. Das nächste Blatt steht versetzt darüber.',
    'Welche Blattstellung zeigt die Zeichnung?', ['Gegenständig', 'Wechselständig', 'Quirlig'], 1, [botanyScript, 5]],
  ['Paarig gefiedert', 'Blatttyp', 'Das zusammengesetzte Blatt trägt seitliche Paare von Fiederblättchen. Die Blattachse trägt kein einzelnes Endblättchen.',
    'Welchen Blatttyp zeigt die Zeichnung?', ['Paarig gefiedert', 'Unpaarig gefiedert', 'Einfach'], 0, null],
  ['Lanzettlich', 'Blattform', 'Das Blatt ist länglich und schmal. Es verjüngt sich gegen beide Enden.',
    'Welche Form beschreiben die schmalen, spitz zulaufenden Blätter des Sanddorns?', ['Rundlich', 'Lanzettlich', 'Herzförmig'], 1, [berryScript, 4], 'hippophae-rhamnoides'],
  ['Gesägt', 'Blattrand', 'Der Rand trägt zugespitzte Zähne, ähnlich den Zähnen einer Säge.',
    'Welchen Blattrand hat die Heidelbeere laut Skript?', ['Fein gesägt', 'Tief gelappt', 'Glatt'], 0, [berryScript, 24], 'vaccinium-myrtillus'],
  ['Stacheln und Dornen', 'Spross', 'Stacheln entstehen an der Oberfläche. Dornen sind umgebildete Organe und am Ansatz fest verwachsen.',
    'Welche Struktur sitzt an den Zweigen der Hundsrose?', ['Dornen', 'Stacheln', 'Ranken'], 1, ['02_Botanik 2_Skript', 2], 'rosa-canina'],
  ['Lippenblütler', 'Pflanzenfamilie', 'Typisch sind Lippenblüten, gegenständige Blätter und häufig vierkantige Stängel.',
    'Welche Familie hat typischerweise Lippenblüten, gegenständige Blätter und häufig vierkantige Stängel?', ['Rosaceae', 'Fagaceae', 'Lamiaceae'], 2, [botanyScript, 4]],
  ['Schleimstoffe', 'Pflanzenstoffe', 'Schleimstoffe bestehen aus langen Zuckerketten (Polysacchariden). Mit Wasser quellen sie und bilden eine gelartige Schicht. In Pflanzen übernehmen sie Schutzfunktionen, etwa indem sie Wasser binden.',
    'Zu welcher Stoffgruppe gehören Schleimstoffe biochemisch?', ['Polysaccharide', 'Ätherische Öle', 'Proteine'], 0, [substanceScript, 10]],
  ['Primäre Pflanzenstoffe', 'Pflanzenstoffe', 'Primäre Pflanzenstoffe erfüllen Grundfunktionen im Stoffwechsel. Stärke speichert Energie, während Cellulose den Zellwänden Festigkeit gibt.',
    'Welcher Stoff zählt zu den primären Pflanzenstoffen?', ['Stärke', 'Ein ätherisches Öl', 'Ein Alkaloid'], 0, [substanceScript, 3]],
  ['Inulin', 'Pflanzenstoffe', 'Inulin besteht überwiegend aus verknüpften Fruktosebausteinen. Pflanzen wie die Wegwarte speichern damit Kohlenhydrate.',
    'Welche Funktion hat Inulin in der Pflanze?', ['Kohlenhydrate speichern', 'Licht aufnehmen', 'Wasser verdunsten'], 0, [substanceScript, 8]],
  ['Terpene und ätherische Öle', 'Pflanzenstoffe', 'Viele Terpene sind Bestandteile ätherischer Öle. Kleine Terpene sind oft flüchtig und tragen zum Duft bei. Ein ätherisches Öl ist ein Gemisch mehrerer Stoffe.',
    'Welche Stoffgruppe trägt häufig zum Duft ätherischer Öle bei?', ['Cellulose', 'Terpene', 'Stärke'], 1, [substanceScript, 18]],
  ['Flavonoide', 'Pflanzenstoffe', 'Flavonoide gehören zu den Polyphenolen. Einige färben Blüten oder Früchte, andere schützen Pflanzengewebe vor UV-Strahlung. Anthocyane sind eine Gruppe der Flavonoide.',
    'Zu welcher Stoffgruppe gehören Flavonoide?', ['Polyphenole', 'Mineralstoffe', 'Eiweisse'], 0, [substanceScript, 28]],
  ['Gerbstoffe', 'Pflanzenstoffe', 'Gerbstoffe, auch Tannine genannt, können sich an Proteine binden. Der trockene, zusammenziehende Eindruck von herbem Tee ist ein Beispiel für ihre Wirkung auf Speichelproteine.',
    'Wie heissen die Stoffe, die in herbem Tee dieses trockene Mundgefühl auslösen können?', ['Gerbstoffe', 'Schleimstoffe', 'Mineralsalze'], 0, [substanceScript, 30]],
  ['Senfölglykoside', 'Pflanzenstoffe', 'Diese schwefelhaltigen Stoffe kommen besonders bei Kreuzblütlern vor. Beim Zerreiben des Gewebes können Enzyme daraus scharf schmeckende Senföle bilden, etwa bei Ackersenf.',
    'Wann können aus Senfölglykosiden scharf schmeckende Senföle entstehen?', ['Beim Zerreiben des Gewebes', 'Beim Reifen zu Stärke', 'Beim Aufnehmen von Licht'], 0, [substanceScript, 33]],
  ['Blütenkörbchen', 'Pflanzenfamilie', 'Bei Korbblütlern sitzen viele kleine Einzelblüten dicht auf einem gemeinsamen Blütenboden. Beim Gänseblümchen bilden weisse Zungenblüten den Rand und gelbe Röhrenblüten die Mitte.',
    'Was sind die weissen Zungen am Rand eines Gänseblümchen-Körbchens?', ['Kelchblätter', 'Einzelne Zungenblüten', 'Samenanlagen'], 1, [botanyScript, 5]],
  ['Kreuzblütler', 'Pflanzenfamilie', 'Vier kreuzförmig angeordnete Kronblätter sind typisch für Kreuzblütler. Viele Arten tragen vier längere und zwei kürzere Staubblätter.',
    'Welche Familie passt zu vier kreuzförmigen Kronblättern und sechs Staubblättern, von denen zwei kürzer sind?', ['Apiaceae', 'Asteraceae', 'Brassicaceae'], 2, [botanyScript, 7]],
  ['Doppeldolde', 'Blütenstand', 'Bei einer Dolde entspringen die Blütenstiele etwa am selben Punkt. Bei einer Doppeldolde trägt jeder Hauptstrahl eine kleine Dolde.',
    'Die Hauptstrahlen eines Blütenstands enden jeweils in einer kleinen Dolde. Wie heisst dieser Blütenstand?', ['Doppeldolde', 'Traube', 'Ähre'], 0, [botanyScript, 9]],
  ['Bestäubung', 'Blüte', 'Bei der Bestäubung gelangt Pollen auf die Narbe. Für die Befruchtung muss anschliessend eine männliche Keimzelle über den Pollenschlauch zur Samenanlage gelangen und mit der Eizelle verschmelzen.',
    'Ein Insekt überträgt Pollen auf die Narbe einer Blüte. Welcher Vorgang hat damit stattgefunden?', ['Samenreife', 'Bestäubung', 'Befruchtung'], 1, [flowerScript, 3]],
  ['Perigon', 'Blüte', 'Als Perigon bezeichnet man eine Blütenhülle, deren Blätter sich nicht in Kelch- und Kronblätter unterscheiden lassen.',
    'Wie heisst eine Blütenhülle ohne Unterscheidung in Kelch und Krone?', ['Blütenboden', 'Nektarium', 'Perigon'], 2, [flowerScript, 4]],
  ['Fruchtknoten', 'Blüte', 'Der Fruchtknoten ist der Teil des Stempels, in dem die Samenanlagen sitzen. Bei der Fruchtentwicklung bildet seine Wand die Fruchtwand.',
    'In welchem Teil der Blüte liegen die Samenanlagen?', ['Fruchtknoten', 'Staubbeutel', 'Narbe'], 0, [fruitScript, 7]],
  ['Öffnungsfrucht', 'Frucht', 'Öffnungsfrüchte geben ihre Samen bei der Reife frei. Die reife Erbsenhülse öffnet sich beispielsweise entlang ihrer beiden Nähte.',
    'Warum zählt die Erbsenhülse zu den Öffnungsfrüchten?', ['Sie besitzt einen Steinkern', 'Sie springt bei der Reife auf und gibt die Samen frei', 'Die Samen bleiben dauerhaft in der Fruchtwand eingeschlossen'], 1, [fruitScript, 8]],
  ['Sammelnussfrucht', 'Frucht', 'Die kleinen Nüsschen auf der Erdbeere entstehen aus mehreren Fruchtknoten einer einzigen Blüte. Der rote, fleischige Teil entsteht aus dem Blütenboden.',
    'Was sind die kleinen Punkte auf der Oberfläche einer Erdbeere botanisch?', ['Kleine Nussfrüchte', 'Sporen', 'Nektardrüsen'], 0, [fruitScript, 10]],
  ['Keimblätter', 'Keimung', 'Keimblätter sind bereits im Embryo angelegt. Die später gebildeten Laubblätter können ganz anders aussehen.',
    'Ein Keimling trägt zuerst zwei rundliche Blätter. Später erscheinen gezähnte Blätter. Wie heisst das erste Blattpaar?', ['Nebenblätter', 'Keimblätter', 'Kelchblätter'], 1, null],
  ['Wurzelhaare', 'Wurzel', 'Wurzelhaare vergrössern die Oberfläche der Wurzel und erleichtern die Aufnahme von Wasser und Mineralstoffen.',
    'Warum sind die vielen feinen Haare an jungen Wurzeln für die Wasseraufnahme hilfreich?', ['Sie vergrössern die Kontaktfläche zum Boden', 'Sie verhindern jede Verdunstung', 'Sie leiten Zucker aus dem Boden in die Pflanze'], 0, null],
  ['Pfahlwurzel', 'Wurzel', 'Bei einer Pfahlwurzel dominiert eine kräftige Hauptwurzel, von der seitlich feinere Wurzeln abzweigen.',
    'Du siehst eine dicke, senkrechte Hauptwurzel mit vielen dünnen Seitenwurzeln. Welches Wurzelsystem liegt vor?', ['Büschelwurzelsystem', 'Flaches Rhizom', 'Pfahlwurzel'], 2, null],
  ['Rhizom', 'Spross', 'Ein Rhizom ist ein meist unterirdischer Spross. Knoten mit Knospen und austreibende Sprosse helfen, es als Spross zu erkennen.',
    'Ein unterirdisches Organ hat Knoten und Knospen und wächst waagrecht. Was ist es am ehesten?', ['Rhizom', 'Wurzelhaar', 'Pfahlwurzel'], 0, null],
  ['Spaltöffnungen', 'Blatt', 'Über Spaltöffnungen tauscht das Blatt Gase mit der Luft aus. Beim Schliessen sinkt meist auch der Wasserverlust.',
    'Eine Pflanze schliesst bei Trockenheit ihre Spaltöffnungen. Welcher unmittelbare Vorteil ergibt sich?', ['Sie nimmt mehr CO₂ auf', 'Sie verliert weniger Wasser', 'Ihre Wurzeln wachsen sofort tiefer'], 1, null],
  ['Xylem', 'Leitgewebe', 'Das Xylem transportiert vor allem Wasser und gelöste Mineralstoffe von der Wurzel in den Spross.',
    'In welchem Leitgewebe gelangt aufgenommenes Wasser hauptsächlich zu den Blättern?', ['Phloem', 'Blattepidermis', 'Xylem'], 2, null],
  ['Phloem', 'Leitgewebe', 'Das Phloem transportiert beim Stoffwechsel gebildete Zucker von Lieferorganen zu verbrauchenden oder speichernden Organen.',
    'Welches Gewebe transportiert Zucker aus einem ausgewachsenen Blatt zu einem wachsenden Trieb?', ['Phloem', 'Xylem', 'Kork'], 0, null],
  ['Kreuzgegenständig', 'Blattstellung', 'Bei kreuzgegenständiger Blattstellung stehen benachbarte gegenständige Blattpaare ungefähr rechtwinklig zueinander.',
    'Je zwei Blätter stehen sich gegenüber. Jedes nächste Paar ist um ungefähr 90 Grad gedreht. Wie nennt man das?', ['Quirlig', 'Kreuzgegenständig', 'Zweizeilig wechselständig'], 1, null],
  ['Quirlig', 'Blattstellung', 'Bei quirliger Blattstellung gehen drei oder mehr Blätter vom gleichen Stängelknoten aus.',
    'An einem Knoten setzen vier Blätter an. Welche Blattstellung liegt vor?', ['Gegenständig', 'Wechselständig', 'Quirlig'], 2, null],
  ['Blatt oder Fiederblättchen', 'Blatttyp', 'Eine Achselknospe sitzt am Ansatz des ganzen Blattes am Spross. Die einzelnen Fiederblättchen besitzen dort keine eigenen Achselknospen.',
    'Woran erkennst du am Spross den Ansatz eines ganzen gefiederten Blattes?', ['An einer Achselknospe', 'An gezähnten Rändern', 'An einer helleren Unterseite'], 0, null],
  ['Rosette', 'Blattstellung', 'Bei einer Grundrosette sitzen die Blätter an einem stark verkürzten Spross dicht beieinander in Bodennähe.',
    'Bei einer Pflanze sind die bodennahen Blätter dicht um einen kurzen Spross angeordnet. Wie heisst diese Anordnung?', ['Ähre', 'Grundrosette', 'Doppeldolde'], 1, null],
  ['Traube und Ähre', 'Blütenstand', 'In einer Traube sind die Einzelblüten gestielt. In einer Ähre sitzen sie direkt auf der verlängerten Hauptachse.',
    'Die Einzelblüten sitzen ohne Stiele an einer länglichen Hauptachse. Welcher Blütenstand passt dazu?', ['Traube', 'Dolde', 'Ähre'], 2, null],
  ['Zweiseitige Blütensymmetrie', 'Blüte', 'Eine zygomorphe Blüte lässt sich durch genau eine Ebene in zwei spiegelbildliche Hälften teilen.',
    'Die Blüte lässt sich nur entlang einer Linie in spiegelgleiche Hälften teilen. Wie nennt man diese Symmetrie?', ['Zygomorph', 'Radiärsymmetrisch', 'Asymmetrisch'], 0, null],
  ['Staubbeutel', 'Blüte', 'Der Staubbeutel sitzt am Staubfaden und beherbergt die Pollensäcke, in denen Pollen gebildet wird.',
    'An welchem Teil der Blüte entsteht Pollen?', ['An der Narbe', 'Im Staubbeutel', 'Im Fruchtknoten'], 1, null],
  ['Kelchblätter', 'Blüte', 'Kelchblätter bilden häufig die äussere Blütenhülle und umgeben die empfindlichen inneren Teile der Knospe.',
    'Welcher Blütenteil umschliesst bei vielen Pflanzen die Knospe von aussen?', ['Staubblätter', 'Griffel', 'Kelchblätter'], 2, null],
  ['Steinfrucht', 'Frucht', 'Die harte innere Fruchtwand einer Steinfrucht bildet den Stein, der den Samen umschliesst.',
    'Welcher Teil einer Kirsche bildet den harten Stein um den Samen?', ['Die innere Fruchtwand', 'Die Samenschale', 'Der Blütenstiel'], 0, null],
  ['Pappus', 'Frucht', 'Beim Löwenzahn sitzt auf jeder Frucht ein Haarkranz. Er vergrössert den Luftwiderstand und unterstützt die Ausbreitung durch Wind.',
    'Welche Funktion hat der Haarschirm an der Löwenzahnfrucht?', ['Er lockt Bestäuber an', 'Er erleichtert das Verwehen der Frucht', 'Er hält die Frucht im Boden fest'], 1, null],
  ['Handförmig zusammengesetzt', 'Blatttyp', 'Bei einem handförmig zusammengesetzten Blatt gehen die einzelnen Blättchen von einem gemeinsamen Punkt aus.',
    'Bei der Rosskastanie setzen alle Blättchen am selben Punkt des Blattstiels an. Welcher Blatttyp liegt vor?', ['Einfach', 'Handförmig zusammengesetzt', 'Gefiedert'], 1, null],
  ['Gebuchteter Blattrand', 'Blattrand', 'Bei einem gebuchteten Blattrand bilden abgerundete Einbuchtungen und Vorsprünge einen welligen Umriss.',
    'Wie heisst ein Blattrand mit tiefen, abgerundeten Einbuchtungen wie bei der Stieleiche?', ['Ganzrandig', 'Fein gesägt', 'Gebuchtet'], 2, null],
  ['Parallelnervatur', 'Blatt', 'Bei der Parallelnervatur verlaufen die auffälligen Blattadern in Längsrichtung nebeneinander.',
    'Welche Nervatur zeigen die langen, nebeneinander verlaufenden Adern eines Grasblatts?', ['Parallelnervatur', 'Fiedernervatur', 'Handnervatur'], 0, null],
  ['Kutikula', 'Blatt', 'Die Kutikula ist eine wasserabweisende Schicht auf der Epidermis. Sie begrenzt den Wasserverlust über die Blattoberfläche.',
    'Welche Schicht vermindert den Wasserverlust direkt über die Oberfläche eines Blattes?', ['Mark', 'Kutikula', 'Kambium'], 1, null],
  ['Internodium', 'Spross', 'Ein Internodium ist der Sprossabschnitt zwischen zwei aufeinanderfolgenden Knoten.',
    'Wie heisst der Abschnitt eines Stängels zwischen zwei Blattansätzen an benachbarten Knoten?', ['Achselknospe', 'Blattstiel', 'Internodium'], 2, null],
  ['Ausläufer', 'Spross', 'Ausläufer ermöglichen vegetative Vermehrung. Bei der Erdbeere können sich an den Knoten eines oberirdischen Ausläufers Tochterpflanzen bewurzeln.',
    'Eine Erdbeerpflanze bildet lange oberirdische Triebe, an denen sich Tochterpflanzen bewurzeln. Wie heissen diese Triebe?', ['Ausläufer', 'Pfahlwurzeln', 'Blütenstiele'], 0, null],
  ['Sprossknolle', 'Spross', 'Die Kartoffel ist eine verdickte Sprossknolle. Ihre Augen sind Knospen, aus denen neue Triebe wachsen können.',
    'Was sind die Augen einer Kartoffel botanisch?', ['Wurzelhaare', 'Knospen', 'Samenanlagen'], 1, null],
  ['Wurzelhaube', 'Wurzel', 'Die Wurzelhaube umgibt und schützt das empfindliche Wachstumsgewebe an der Wurzelspitze.',
    'Welche Struktur schützt die wachsende Wurzelspitze beim Eindringen in den Boden?', ['Wurzelhals', 'Seitenwurzel', 'Wurzelhaube'], 2, null],
  ['Kambium', 'Leitgewebe', 'Das Kambium bildet beim Dickenwachstum nach innen neues Holz und nach aussen neuen Bast.',
    'Welches Gewebe bildet bei einem verholzenden Spross neues Holz und neuen Bast?', ['Kambium', 'Kutikula', 'Mark'], 0, null],
  ['Rispe', 'Blütenstand', 'Bei einer Rispe trägt die Hauptachse verzweigte Seitenachsen, an denen mehrere Einzelblüten sitzen.',
    'Wie heisst ein traubenähnlicher Blütenstand mit verzweigten, mehrblütigen Seitenachsen?', ['Körbchen', 'Rispe', 'Einfache Traube'], 1, null],
  ['Radiärsymmetrie', 'Blüte', 'Eine radiärsymmetrische Blüte hat mehrere Symmetrieebenen durch ihre Mitte.',
    'Mehrere Ebenen durch die Blütenmitte ergeben jeweils spiegelgleiche Hälften. Welche Symmetrie liegt vor?', ['Zygomorphie', 'Asymmetrie', 'Radiärsymmetrie'], 2, null],
  ['Griffel', 'Blüte', 'Bei einer Blüte mit ausgebildetem Griffel verbindet dieser die Narbe mit dem Fruchtknoten. Der Pollenschlauch kann durch ihn zur Samenanlage wachsen.',
    'Wie heisst der Teil des Stempels zwischen Narbe und Fruchtknoten?', ['Griffel', 'Staubfaden', 'Kelch'], 0, null],
  ['Nektarium', 'Blüte', 'Nektarien sind Drüsen, die eine zuckerhaltige Flüssigkeit absondern. In Blüten dient diese oft als Nahrung für Bestäuber.',
    'Wie heisst eine Drüse in der Blüte, die Nektar absondert?', ['Pollensack', 'Nektarium', 'Samenanlage'], 1, null],
  ['Einhäusigkeit', 'Blüte', 'Bei einhäusigen Pflanzen mit getrenntgeschlechtlichen Blüten befinden sich männliche und weibliche Blüten auf demselben Individuum.',
    'Eine Hasel trägt männliche Kätzchen und weibliche Blüten auf derselben Pflanze. Welcher Begriff passt?', ['Zweihäusig', 'Steril', 'Einhäusig'], 2, null],
  ['Windbestäubung', 'Blüte', 'Frei hängende Staubbeutel können Pollen leicht an die Luft abgeben. Grosse, aufgefiederte Narben fangen Pollen aus der Luft auf.',
    'Welche Bestäubungsart begünstigen frei hängende Staubbeutel und federartige Narben bei vielen Gräsern?', ['Windbestäubung', 'Bestäubung durch Käfer', 'Bestäubung durch Bienen'], 0, null],
  ['Fruchtbildung', 'Frucht', 'Nach der Befruchtung entwickelt sich die Samenanlage zum Samen. Aus der Wand des Fruchtknotens entsteht die Fruchtwand.',
    'Welche Struktur entwickelt sich nach der Befruchtung zum Samen?', ['Die Narbe', 'Die Samenanlage', 'Die Wand des Fruchtknotens'], 1, null],
  ['Beere', 'Frucht', 'Bei einer botanischen Beere bleibt die Fruchtwand bei der Reife weitgehend fleischig und enthält keinen verholzten Steinkern.',
    'Welche dieser Früchte ist botanisch eine Beere?', ['Kirsche', 'Haselnuss', 'Tomate'], 2, null],
  ['Kapselfrucht', 'Frucht', 'Eine Kapselfrucht öffnet sich bei der Reife beispielsweise durch Klappen, Spalten oder Poren. Beim Mohn fallen die Samen durch Poren nahe der Spitze heraus.',
    'Die trockene Mohnfrucht gibt ihre Samen durch kleine Poren frei. Zu welchem Fruchttyp gehört sie?', ['Kapselfrucht', 'Steinfrucht', 'Nussfrucht'], 0, null],
  ['Wasseraufnahme bei der Keimung', 'Keimung', 'Ein trockener Samen nimmt Wasser auf und quillt. Diese Wasseraufnahme ermöglicht, dass Stoffwechselvorgänge der Keimung in Gang kommen.',
    'Welcher Vorgang lässt einen trockenen Bohnensamen zu Beginn der Keimung anschwellen?', ['Die Abgabe von Wasser', 'Die Aufnahme von Wasser', 'Die Bildung von Blütenknospen'], 1, null],
  ['Keimwurzel', 'Keimung', 'Die Keimwurzel tritt bei vielen Arten zuerst aus dem Samen aus. Sie verankert den Keimling und beginnt, Wasser aufzunehmen.',
    'Welches Organ tritt bei einem keimenden Bohnensamen gewöhnlich zuerst aus der Samenschale aus?', ['Ein Laubblatt', 'Der Blütenstiel', 'Die Keimwurzel'], 2, null],
  ["Blattspreite", "Blatt", "Die Blattspreite ist der flächige Teil des Blattes.",
    "Wie heisst der flächige Teil eines Laubblatts?", ["Blattstiel", "Blattspreite", "Blattscheide"], 1, null],
  ["Sitzendes Blatt", "Blatt", "Sitzende Blätter setzen mit ihrer Spreite direkt am Spross an.",
    "Was fehlt einem sitzenden Blatt?", ["Der Blattstiel", "Das Leitgewebe", "Die Blattspitze"], 0, null],
  ["Blattscheide", "Blatt", "Eine Blattscheide umschliesst den Spross am Blattgrund, etwa bei vielen Gräsern.",
    "Welcher Teil eines Grasblatts umschliesst den Halm?", ["Blattspitze", "Blatthäutchen", "Blattscheide"], 2, null],
  ["Nebenblätter", "Blatt", "Nebenblätter stehen am Blattgrund und treten häufig paarweise auf.",
    "Wo sitzen Nebenblätter typischerweise?", ["An der Spitze der Blattspreite", "Am Blattgrund", "Am Fruchtstiel"], 1, null],
  ["Netznervatur", "Blatt", "Bei einer Netznervatur verzweigen und verbinden sich die Blattadern zu einem Netz.",
    "Welche Nervatur bilden verzweigte, miteinander verbundene Blattadern?", ["Netznervatur", "Parallelnervatur", "Gabelnervatur ohne Verbindungen"], 0, null],
  ["Glatter Blattrand", "Blattrand", "Ein ganzrandiges Blatt hat einen Rand ohne Zähne, Buchten oder Lappen.",
    "Wie bezeichnet man eine Blattspreite mit durchgehend glattem Rand?", ["Gesägt", "Gelappt", "Ganzrandig"], 2, null],
  ["Fiederspaltiges Blatt", "Blatttyp", "Bei einem fiederspaltigen Blatt liegen die Einschnitte beidseits der Mittelrippe. Die Spreite bleibt zusammenhängend.",
    "Wie heisst ein Blatt mit tiefen seitlichen Einschnitten und durchgehender Spreite an der Mittelrippe?", ["Unpaarig gefiedert", "Fiederspaltig", "Handförmig zusammengesetzt"], 1, null],
  ["Achselknospe", "Spross", "Eine Achselknospe sitzt im Winkel zwischen Blatt und Spross und kann zu einem Seitentrieb werden.",
    "Wo suchst du am Spross nach einer Achselknospe?", ["Zwischen Blattgrund und Spross", "Am Ende der Hauptwurzel", "Auf der Unterseite der Blattspitze"], 0, null],
  ["Endknospe", "Spross", "Die Endknospe sitzt an der Spitze eines Triebs.",
    "Welche Knospe sitzt ganz oben am Ende eines unverzweigten Triebs?", ["Achselknospe", "Adventivknospe", "Endknospe"], 2, null],
  ["Zwiebel", "Spross", "Eine Zwiebel besitzt eine kurze Sprossachse und fleischige Speicherblätter.",
    "In welchen Organen speichert eine Küchenzwiebel vorwiegend ihre Reserven?", ["In verdickten Seitenwurzeln", "In fleischigen Blättern", "In verholzten Blütenstielen"], 1, null],
  ["Sprossranke", "Spross", "Eine Sprossranke ist ein umgebildeter Spross, der sich um eine Stütze winden kann.",
    "Was ermöglicht einer Kletterpflanze eine Ranke?", ["Das Festhalten an einer Stütze", "Die Aufnahme von Wasser durch den Boden", "Die Bildung der Samenwand"], 0, null],
  ["Faserwurzelsystem", "Wurzel", "Ein Faserwurzelsystem besteht aus vielen etwa gleich starken Wurzeln und ist bei Gräsern häufig.",
    "Welche Wurzelform erkennst du an vielen ähnlich dicken Wurzeln ohne dominante Hauptwurzel?", ["Pfahlwurzel", "Speicherknolle", "Faserwurzelsystem"], 2, null],
  ["Adventivwurzeln", "Wurzel", "Adventivwurzeln entstehen beispielsweise am Spross, etwa an einem feucht gehaltenen Steckling.",
    "Wie nennt man Wurzeln, die sich neu an einem Sprosssteckling bilden?", ["Seitenwurzeln der Keimwurzel", "Adventivwurzeln", "Wurzelhaare"], 1, null],
  ["Speicherwurzel", "Wurzel", "Eine Speicherwurzel lagert Reservestoffe ein. Die Süsskartoffel besitzt verdickte Speicherwurzeln.",
    "Zu welchem Organ gehört die Knolle einer Süsskartoffel?", ["Zur Wurzel", "Zum Spross", "Zum Blatt"], 0, null],
  ["Palisadengewebe", "Blatt", "Das Palisadengewebe vieler Laubblätter liegt unter der oberen Epidermis und enthält zahlreiche Chloroplasten.",
    "Welches Gewebe ist bei vielen Laubblättern besonders reich an Chloroplasten?", ["Korkgewebe", "Wurzelhaut", "Palisadengewebe"], 2, null],
  ["Schwammgewebe", "Blatt", "Das Schwammgewebe besitzt viele luftgefüllte Zwischenräume, die den Gasaustausch im Blatt erleichtern.",
    "Welches Blattgewebe hat besonders auffällige luftgefüllte Zwischenräume?", ["Leitbündelscheide", "Schwammgewebe", "Obere Epidermis"], 1, null],
  ["Transpiration", "Stoffwechsel", "Transpiration ist die Abgabe von Wasser als Dampf, bei Laubblättern vorwiegend über die Spaltöffnungen.",
    "Wie nennt man die Abgabe von Wasserdampf durch eine Pflanze?", ["Transpiration", "Bestäubung", "Keimung"], 0, null],
  ["Photosynthese", "Stoffwechsel", "Pflanzen gewinnen bei der Photosynthese mit Licht aus Wasser und Kohlendioxid energiereiche Kohlenhydrate.",
    "Welches Gas liefert bei der Photosynthese den Kohlenstoff für die Zuckerbildung?", ["Stickstoff", "Sauerstoff", "Kohlendioxid"], 2, null],
  ["Chlorophyll", "Pflanzenstoffe", "Chlorophyll ist ein grüner Farbstoff, der Lichtenergie für die Photosynthese aufnimmt.",
    "Welcher Farbstoff ist wesentlich für die Lichtaufnahme bei der Photosynthese?", ["Anthocyan", "Chlorophyll", "Cellulose"], 1, null],
  ["Cellulose", "Pflanzenstoffe", "Cellulose besteht aus verknüpften Glucosebausteinen und ist ein wichtiger Bestandteil pflanzlicher Zellwände.",
    "Welcher Stoff bildet zugfeste Fasern in pflanzlichen Zellwänden?", ["Cellulose", "Inulin", "Chlorophyll"], 0, null],
  ["Stärke", "Pflanzenstoffe", "Pflanzen speichern Glucose in Form von Stärke, etwa in Kartoffelknollen oder Getreidekörnern.",
    "Welcher Reservestoff kommt in Kartoffelknollen reichlich vor?", ["Chlorophyll", "Cellulose", "Stärke"], 2, null],
  ["Dolde", "Blütenstand", "Bei einer einfachen Dolde entspringen die Stiele der Einzelblüten ungefähr an derselben Stelle.",
    "Welcher Blütenstand hat mehrere Blütenstiele, die ungefähr an einem Punkt ansetzen?", ["Ähre", "Dolde", "Traube"], 1, null],
  ["Kolben", "Blütenstand", "Ein Kolben trägt ungestielte Blüten an einer verdickten Hauptachse.",
    "Welcher Blütenstand hat eine verdickte Achse mit ungestielten Blüten?", ["Kolben", "Rispe", "Dolde"], 0, null],
  ["Hüllblätter", "Blütenstand", "Beim Blütenkörbchen umgeben Hüllblätter den gemeinsamen Blütenboden aussen.",
    "Welche Blätter bilden den äusseren Kranz um ein Blütenkörbchen?", ["Keimblätter", "Kronblätter einer Einzelblüte", "Hüllblätter"], 2, null],
  ["Narbe", "Blüte", "Die Narbe nimmt Pollen auf und ist häufig klebrig oder fein behaart.",
    "Auf welchem Teil des Stempels landet der Pollen bei der Bestäubung?", ["Auf dem Griffel", "Auf der Narbe", "Auf der Fruchtwand"], 1, null],
  ["Staubfaden", "Blüte", "Der Staubfaden trägt den Staubbeutel. Zusammen bilden sie ein Staubblatt.",
    "Wie heisst der Teil des Staubblatts, der den Staubbeutel trägt?", ["Staubfaden", "Griffel", "Kelchblatt"], 0, null],
  ["Kronblätter", "Blüte", "Kronblätter bilden bei gegliederter Blütenhülle den inneren Hüllkreis. Auffällige Farben können Bestäuber anlocken.",
    "Welche Blätter liegen bei einer gegliederten Blütenhülle innerhalb der Kelchblätter?", ["Keimblätter", "Nebenblätter", "Kronblätter"], 2, null],
  ["Zwittrige Blüte", "Blüte", "Zwittrige Blüten besitzen sowohl funktionsfähige Staubblätter als auch Fruchtblätter.",
    "Welche beiden Strukturen sind in einer zwittrigen Blüte vorhanden?", ["Nur Kelch und Krone", "Staubblätter und Fruchtblätter", "Nur Nektarium und Kelch"], 1, null],
  ["Zweihäusigkeit", "Blüte", "Bei zweihäusigen Arten sitzen männliche und weibliche Blüten auf verschiedenen Individuen.",
    "Wie heisst es, wenn männliche und weibliche Blüten auf getrennten Pflanzen derselben Art sitzen?", ["Zweihäusigkeit", "Einhäusigkeit", "Selbstbestäubung"], 0, null],
  ["Fremdbestäubung", "Blüte", "Bei der Fremdbestäubung stammt der Pollen von einem anderen Individuum derselben Art.",
    "Was geschieht bei einer Fremdbestäubung?", ["Pollen gelangt auf dieselbe Blüte zurück", "Der Same verlässt die Frucht", "Pollen gelangt zur Blüte eines anderen Individuums derselben Art"], 2, null],
  ["Pollenschlauch", "Blüte", "Ein Pollenkorn kann auf der Narbe keimen. Der Pollenschlauch führt die männlichen Keimzellen zur Samenanlage.",
    "Wodurch gelangen bei Blütenpflanzen die männlichen Keimzellen zur Samenanlage?", ["Durch einen Nektarkanal", "Durch den Pollenschlauch", "Durch das Xylem"], 1, null],
  ["Hülsenfrucht", "Frucht", "Eine Hülse entsteht aus einem Fruchtblatt und öffnet sich typischerweise an zwei Nähten.",
    "Welche Frucht hat eine Erbse?", ["Hülse", "Schote", "Kapsel"], 0, null],
  ["Schote", "Frucht", "Die Schote der Kreuzblütler öffnet sich mit zwei Klappen. Dazwischen bleibt ein Rahmen mit einer Scheidewand stehen.",
    "Welche Frucht zeigt nach dem Öffnen die typische Scheidewand eines Kreuzblütlers?", ["Nüsschen", "Steinfrucht", "Schote"], 2, null],
  ["Nussfrucht", "Frucht", "Bei einer echten Nuss ist die Fruchtwand trocken und hart. Die reife Frucht bleibt geschlossen.",
    "Welches Beispiel ist botanisch eine Nussfrucht?", ["Kirsche", "Haselnuss", "Tomate"], 1, null],
  ["Flügelfrucht", "Frucht", "Ein flügelartiger Fortsatz erhöht den Luftwiderstand. Die Teilfrüchte des Ahorns können dadurch langsam zu Boden sinken.",
    "Wodurch breiten sich die geflügelten Ahornfrüchte hauptsächlich aus?", ["Durch Wind", "Durch Ameisen", "Durch Selbstbestäubung"], 0, null],
  ["Klettfrucht", "Frucht", "Haken können Früchte oder ganze Fruchtstände vorübergehend im Fell von Tieren festhalten.",
    "Welcher Mechanismus ermöglicht die Ausbreitung der Klette im Tierfell?", ["Ein Haarkranz für den Wind", "Ein verholzter Steinkern", "Haken am Fruchtstand"], 2, null],
  ["Samenschale", "Keimung", "Die Samenschale umgibt und schützt den Embryo und die Vorräte des Samens.",
    "Welche Schicht schützt den Embryo eines Bohnensamens von aussen?", ["Fruchtwand der Hülse", "Samenschale", "Wurzelhaube"], 1, null],
  ["Samenruhe", "Keimung", "Bei Samenruhe keimt ein lebensfähiger Same selbst unter sonst günstigen Bedingungen erst nach dem Abbau der Keimhemmung.",
    "Wie nennt man eine vorübergehende Keimhemmung eines lebensfähigen Samens?", ["Samenruhe", "Bestäubung", "Transpiration"], 0, null],
  ["Doldenblütler", "Pflanzenfamilie", "Bei vielen Doldenblütlern, etwa der Wilden Möhre, bilden kleine Dolden gemeinsam eine Doppeldolde.",
    "Zu welcher Familie gehört die Wilde Möhre?", ["Korbblütler", "Kreuzblütler", "Doldenblütler"], 2, null],
  ["Schmetterlingsblüte", "Pflanzenfamilie", "Bei einer Schmetterlingsblüte bilden Fahne, Flügel und Schiffchen die Krone. Erbsen und viele andere Hülsenfrüchtler zeigen diesen Typ.",
    "Welche Struktur beschreibt die Krone einer typischen Erbsenblüte?", ["Ein Kranz aus Zungenblüten", "Fahne, Flügel und Schiffchen", "Vier kreuzförmig angeordnete Kronblätter"], 1, null]
];

botanyCards.push(
  ['Anthocyane', 'Pflanzenstoffe', 'Anthocyane sind wasserlösliche Farbstoffe aus der Gruppe der Flavonoide. Sie tragen zu roten, violetten und blauen Farben von Blüten und Früchten bei.',
    'Welche Pflanzenstoffe tragen zur blauen Farbe vieler Heidelbeeren bei?', ['Anthocyane', 'Cellulose', 'Inulin'], 0, null],
  ['Carotinoide', 'Pflanzenstoffe', 'Carotinoide sind gelbe, orangefarbene oder rötliche Pigmente. In Blättern wirken sie bei der Lichtaufnahme und beim Schutz des Photosyntheseapparats mit.',
    'Welche Pigmentgruppe verleiht Karotten häufig ihre orange Farbe?', ['Tannine', 'Carotinoide', 'Senfölglykoside'], 1, null],
  ['Sammelsteinfrucht', 'Frucht', 'Die Himbeere besteht aus vielen kleinen Steinfrüchtchen. Jedes entsteht aus einem eigenen Fruchtknoten derselben Blüte und enthält einen kleinen Steinkern.',
    'Was sind die einzelnen Kügelchen einer Himbeere?', ['Einzelne Steinfrüchtchen', 'Blosse Samen', 'Blütenknospen'], 0, null],
  ['Heidelbeere', 'Beeren', 'Die Heidelbeere ist eine botanische Beere. Ihre fleischige Fruchtwand umschliesst mehrere kleine Samen.',
    'Was findest du im Innern einer Heidelbeere?', ['Einen einzigen verholzten Stein', 'Mehrere kleine Samen', 'Trockene Samenkapseln'], 1, null],
  ['Beere und Steinfrucht', 'Beeren', 'Weintrauben sind botanische Beeren. Bei der Kirsche bildet die innere Fruchtwand einen harten Steinkern, der den Samen umschliesst.',
    'Welche Frucht bildet einen verholzten Steinkern?', ['Weintraube', 'Tomate', 'Kirsche'], 2, null],
  ['Steinkern und Samen', 'Samen & Kerne', 'Bei der Kirsche gehört die harte Schicht des Steinkerns zur Fruchtwand. Der Samen liegt innerhalb dieser Schicht.',
    'Was umschliesst bei der Kirsche den Samen unmittelbar?', ['Der harte Steinkern', 'Die Kelchblätter', 'Die Fruchthaut'], 0, null],
  ['Wurzelhals', 'Wurzel', 'Der Wurzelhals ist der Übergangsbereich zwischen Wurzel und Spross.',
    'Wie heisst der Übergang zwischen Wurzel und oberirdischem Spross?', ['Wurzelhaube', 'Wurzelhals', 'Seitenwurzel'], 1, null]
);
