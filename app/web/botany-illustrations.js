'use strict';

// Each term shares a drawing only when the structures can be compared in the same specimen.
const botanicalIllustrations = new Map();

function botanicalPlate(draw, entries) {
  for (const [term, x, y, caption] of entries) {
    botanicalIllustrations.set(term, {draw, x, y, caption});
  }
}

botanicalPlate(({path, line}) => {
  path('M30 146 Q54 50 117 40 Q105 109 30 146Z', '#82ab67');
  line([[30,146],[107,51]]);
  path('M132 149 L141 129 L137 122 L151 113 L148 105 L163 96 L160 85 L176 78 L173 67 L190 61 L204 36 L211 63 L204 72 L209 81 L196 91 L202 100 L185 110 L189 119 L169 128 L172 136Z', '#82ab67');
  line([[132,149],[204,46]]);
}, [
  ['Lanzettlich', 76, 83, 'Die Blattspreite ist lang und läuft gegen beide Enden schmal zu.'],
  ['Glatter Blattrand', 101, 83, 'Der Rand links hat keine Zähne oder Buchten.'],
  ['Gesägt', 176, 79, 'Die spitzen, nach vorn gerichteten Zähne sitzen am Blattrand.']
]);

botanicalPlate(({path, line}) => {
  path('M36 153 C20 135 50 131 42 113 C25 95 59 93 58 74 C52 56 80 62 86 41 C103 56 96 75 110 85 C123 97 92 108 98 125 C102 140 66 146 36 153Z', '#81a85f');
  path('M153 153 L154 138 L131 143 L129 129 L165 112 L140 118 L138 99 L177 84 L151 86 L157 68 L186 64 L183 43 L205 27 L214 64 L201 82 L225 72 L230 85 L194 109 L227 104 L229 121 L182 136 L204 134 L201 148Z', '#81a85f');
  line([[38,153],[87,47]]);
  line([[153,153],[205,35]]);
}, [
  ['Gebuchteter Blattrand', 56, 92, 'Abgerundete Einbuchtungen unterbrechen den Rand links.'],
  ['Fiederspaltiges Blatt', 173, 112, 'Die Einschnitte reichen tief in die zusammenhängende Blattspreite.']
]);

botanicalPlate(({leaf, line, ellipse}) => {
  line([[124,165],[124,61]]);
  for (const [x,y] of [[58,71],[103,43],[150,43],[194,71],[57,117],[190,117]]) {
    line([[124,133],[x,y]]);
    ellipse(x,y,15,24,'#83ae65',Math.atan2(y-133,x-124)+Math.PI/2);
  }
  leaf(43,155,-1,.52);
}, [
  ['Handförmig zusammengesetzt', 124, 133, 'Alle Blättchen setzen am selben Punkt am Ende des Blattstiels an.'],
  ['Blatt oder Fiederblättchen', 103, 47, 'Das einzelne Blättchen ist Teil des zusammengesetzten Blattes. Die Achselknospe sitzt am Ansatz des ganzen Blattes.']
]);

botanicalPlate(({leaf,line,ellipse}) => {
  line([[55,162],[55,35]]);
  for (const y of [66,117]) {
    leaf(55,y,-1,.61); leaf(55,y,1,.61);
    ellipse(56,y-4,10,18,'#639f58',y===66?.25:1.03);
  }
  for (const [x,y] of [[142,122],[176,94],[210,122],[194,148],[153,148]]) {
    line([[175,133],[x,y]]); ellipse(x,y,12,21,'#7aa45d', (x-175)/22);
  }
}, [
  ['Quirlig', 55, 66, 'Mindestens drei Blätter sitzen am selben Knoten.'],
  ['Kreuzgegenständig', 57, 117, 'Das obere und das untere Blattpaar sind gegeneinander gedreht.'],
  ['Rosette', 175, 133, 'Viele Blätter stehen von einem bodennahen Zentrum ab.']
]);

botanicalPlate(({path,line,leaf,ellipse}) => {
  line([[124,164],[124,29]], '#467449', 7);
  leaf(124,67,1,.84); leaf(124,125,-1,.85);
  path('M119 136 Q102 132 110 111 Q118 118 124 124 L130 113 L132 137Z','#639953');
  ellipse(123,26,8,13,'#b0be60'); ellipse(134,80,7,9,'#c3b26a',.5);
  path('M119 129 Q101 112 95 125 L114 135Z','#b0be60');
  line([[145,72],[145,117]],'#b36c38',2);
}, [
  ['Blattspreite', 171, 54, 'Der flächige Teil oben ist die Blattspreite.'],
  ['Sitzendes Blatt', 126, 67, 'Das obere Blatt sitzt ohne eigenen Blattstiel am Spross.'],
  ['Blattscheide', 126, 136, 'Der verbreiterte Blattgrund umgreift den Stängel.'],
  ['Nebenblätter', 108, 125, 'Kleine Anhängsel stehen seitlich am Blattgrund.'],
  ['Achselknospe', 137, 77, 'Die kleine Knospe sitzt im Winkel zwischen Blatt und Spross.'],
  ['Endknospe', 123, 25, 'Die Endknospe sitzt an der Sprossspitze.'],
  ['Internodium', 145, 97, 'Die markierte Strecke liegt zwischen zwei Blattknoten.']
]);

botanicalPlate(({path,line}) => {
  path('M23 144 Q44 43 107 22 Q112 99 23 144Z','#91b368');
  for (const offset of [0,8,16]) line([[28+offset,140-offset],[55+offset,91-offset],[99+offset/2,31+offset]]);
  path('M132 147 Q131 47 221 29 Q221 113 132 147Z','#91b368');
  line([[132,147],[218,35]]);
  for (const [x,y] of [[155,114],[174,94],[190,73]]) {
    line([[x,y],[x-9,y-20],[x+5,y-38]]); line([[x,y],[x+24,y-2],[x+41,y-18]]);
    line([[x-9,y-20],[x+24,y-2]],'#557b43',1);
  }
}, [
  ['Parallelnervatur', 69, 84, 'Die Blattadern verlaufen links annähernd parallel.'],
  ['Netznervatur', 177, 85, 'Seitenadern verzweigen und verbinden sich zu einem Netz.']
]);

botanicalPlate(({path,line,ellipse}) => {
  path('M25 145 L243 104 L239 122 L27 163Z','#825535');
  path('M82 135 Q83 113 61 96 Q74 111 74 138Z','#ab7950');
  path('M154 122 L165 64 L169 119Z','#6c5937');
  line([[156,125],[163,138]],'#c99a65',3);
  ellipse(166,116,5,6,'#a6aa5a');
}, [
  ['Stacheln und Dornen', 78, 125, 'Links sitzt der Stachel oberflächlich an. Rechts ist der Dorn fest mit dem Spross verwachsen.']
]);

botanicalPlate(({path,line,ellipse,leaf}) => {
  line([[18,79],[229,79]],'#ad906d',2);
  line([[34,118],[98,119],[151,112],[199,117]],'#936644',10);
  for (const [x,y] of [[60,119],[100,118],[151,113]]) {
    line([[x,y],[x-9,y+20],[x-13,y+33]],'#936644',2);
  }
  line([[57,117],[50,61],[66,33]],'#408451',4); leaf(53,50,-1,.52);
  ellipse(202,119,24,15,'#b68658');
  for (const x of [187,203,215]) ellipse(x,115- (x%3),3,3,'#655036');
  line([[52,63],[118,62],[173,69],[197,51]],'#589658',3); leaf(196,51,1,.56);
  line([[170,69],[178,78],[175,91],[184,96]],'#8c664e',2);
}, [
  ['Rhizom', 104, 118, 'Die waagrechte Achse mit Austrieb und Wurzeln liegt unter der Bodenlinie.'],
  ['Ausläufer', 124, 64, 'Der dünne oberirdische Spross bildet in einiger Entfernung eine neue Pflanze.'],
  ['Sprossknolle', 205, 120, 'An der verdickten Sprossspitze sitzen Knospen, hier die Augen.'],
  ['Adventivwurzeln', 178, 83, 'Neue Wurzeln entstehen am Knoten eines Sprosses.']
]);

botanicalPlate(({line,ellipse,path}) => {
  path('M29 104 Q32 75 61 66 L66 41 L72 66 Q102 72 106 102 Q101 131 67 138 Q32 132 29 104Z','#bf9d5c');
  for (const [x,y] of [[65,101],[67,101],[68,100]]) ellipse(x,y,28-(x-63)*3,32-(x-63)*3,'#e8cb90');
  line([[145,147],[145,40]],'#557a45',6);
  path('M145 89 C180 89 166 43 195 47 C223 51 222 87 199 82 C182 78 191 60 205 66','', '#598b49',4);
}, [
  ['Zwiebel', 69, 99, 'Die Zwiebel besteht aus fleischigen Blattbasen um einen kurzen Spross.'],
  ['Sprossranke', 211, 70, 'Der umgebildete Spross rollt sich um eine Stütze.']
]);

botanicalPlate(({path,line}) => {
  line([[17,55],[235,55]],'#a58563',2);
  for (const x of [38,48,59,71,83,94]) line([[64,54],[x,109],[x-6,154]],'#9a6c4e',2.5);
  line([[65,29],[65,54]],'#497d46',5);
  path('M139 57 Q169 50 189 57 Q185 118 165 157 Q151 130 139 57Z','#b87945');
  line([[164,32],[164,56]],'#497d46',5);
  line([[167,103],[196,122],[204,138]],'#9a6c4e',2);
}, [
  ['Faserwurzelsystem', 58, 109, 'Viele ungefähr gleich dicke Wurzeln gehen vom Sprossgrund aus.'],
  ['Speicherwurzel', 165, 106, 'Die verdickte Wurzel speichert Reservestoffe.'],
  ['Wurzelhals', 163, 55, 'An der Bodenlinie geht der Spross in die Wurzel über.']
]);

botanicalPlate(({ellipse,line,leaf}) => {
  for (const [x,style] of [[41,'traube'],[120,'aehre'],[202,'rispe']]) {
    line([[x,157],[x,30]]);
    for (let i=0;i<4;i++) {
      const y=53+i*21;
      for (const direction of [-1,1]) {
        const dx=style==='aehre'?6:style==='rispe'?10+i*6:19;
        line([[x,y],[x+direction*dx,y-10]]);
        ellipse(x+direction*dx,y-10,4.5,4.5,'#b67ba3');
        if(style==='rispe') {
          line([[x+direction*dx*.6,y-6],[x+direction*(dx+3),y+2]]);
          ellipse(x+direction*(dx+3),y+2,4,4,'#b67ba3');
        }
      }
    }
  }
}, [
  ['Traube und Ähre', 76, 76, 'Links stehen die Blüten an Stielen. In der Mitte sitzen sie fast unmittelbar an der Achse.'],
  ['Rispe', 216, 111, 'Bei der Rispe verzweigen sich die Seitenachsen.']
]);

botanicalPlate(({line,ellipse,path}) => {
  line([[62,153],[62,97]],'#4b854b',4);
  for(const [x,y] of [[22,57],[42,45],[62,41],[82,45],[102,57]]) {
    line([[62,97],[x,y]],'#4b854b',2); ellipse(x,y,5,5,'#b87ba4');
  }
  path('M62 98 L43 79 L56 99 L80 80 L68 99Z','#6e9b57');
  line([[165,147],[165,40]],'#4b854b',4);
  ellipse(165,72,15,38,'#c09751');
  for(const x of [158,165,172]) for(const y of [51,63,75,87,99]) ellipse(x,y,2,2,'#f0cf83');
  path('M167 145 Q182 111 199 50 Q208 103 167 145Z','#6e9b57');
}, [
  ['Dolde', 63, 96, 'Die Blütenstiele entspringen an einem gemeinsamen Punkt.'],
  ['Doldenblütler', 62, 46, 'Die typische Blütenanordnung ist hier als einfache Dolde dargestellt. Viele Arten bilden Doppeldolden.'],
  ['Hüllblätter', 51, 88, 'Die grünen Hochblätter sitzen unter der Dolde.'],
  ['Kolben', 164, 72, 'Viele kleine Blüten sitzen auf einer verdickten Achse.']
]);

botanicalPlate(({ellipse,path,line}) => {
  for (let i=0;i<12;i++){
    const a=i*Math.PI/6;
    ellipse(120+51*Math.cos(a),89+51*Math.sin(a),22,8,'#e8dfb7',a);
  }
  ellipse(120,89,35,35,'#c99b46');
  for (const x of [103,113,123,133,143]) for(const y of [72,83,94,105])
    if(Math.hypot(x-120,y-89)<28) ellipse(x,y,3.9,4,'#8f632e');
  path('M73 133 Q119 159 167 133 Q135 146 120 144 Q106 145 73 133Z','#75a369');
}, [
  ['Blütenkörbchen', 122, 86, 'Viele Einzelblüten bilden zusammen den gemeinsamen Blütenkorb.']
]);

botanicalPlate(({path,line,ellipse}) => {
  path('M26 95 Q34 56 70 53 Q104 55 110 72 Q84 61 75 78 L76 92 Q102 87 110 105 Q94 127 68 106 L42 116Z','#b779a3');
  line([[29,99],[67,90],[102,87]],'#6e4774',2);
  path('M140 94 Q151 48 192 42 Q223 50 230 74 Q209 87 189 76 Q179 92 210 92 Q234 104 216 122 Q191 124 178 108 Q172 127 147 124Z','#8098ca');
  path('M163 104 Q179 89 190 91 Q200 101 185 113Z','#b3aaca');
}, [
  ['Lippenblütler', 99, 105, 'Links sind Oberlippe und Unterlippe über einer gemeinsamen Kronröhre erkennbar.'],
  ['Zweiseitige Blütensymmetrie', 83, 91, 'Die Lippenblüte lässt sich nur entlang einer Ebene in Spiegelhälften teilen.'],
  ['Schmetterlingsblüte', 192, 62, 'Rechts steht die grosse Fahne über den Flügeln und dem Schiffchen.']
]);

botanicalPlate(({ellipse,line,path}) => {
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    ellipse(124+42*Math.cos(a),86+42*Math.sin(a),29,12,'#b981ab',a);
  }
  ellipse(124,86,16,16,'#e4b962');
  line([[124,25],[124,150]],'#f4e5bb',1.5);
  line([[62,50],[186,122]],'#f4e5bb',1.5);
}, [
  ['Perigon', 164, 85, 'Alle Blütenhüllblätter sind gleichartig. Die Hülle ist nicht in Kelch und Krone gegliedert.'],
  ['Radiärsymmetrie', 124, 86, 'Mehrere Linien teilen die Blüte in spiegelgleiche Hälften.']
]);

botanicalPlate(({path,line,ellipse}) => {
  path('M130 129 Q89 125 73 84 Q49 49 42 84 Q50 138 118 147Z','#cca0b6');
  path('M130 129 Q169 125 184 84 Q209 49 216 84 Q208 138 141 147Z','#cca0b6');
  path('M127 146 L71 118 L95 151 L119 159 L171 152 L192 117 L137 145Z','#78a75f');
  line([[132,132],[132,50]],'#638444',6); ellipse(132,50,12,5,'#638444');
  ellipse(132,132,20,17,'#9cb46a');
  line([[106,130],[96,74]],'#aa7834',3); ellipse(96,74,9,5,'#d49b3d');
  line([[156,130],[168,74]],'#aa7834',3); ellipse(168,74,9,5,'#d49b3d');
  ellipse(151,144,6,4,'#e4b65a');
}, [
  ['Staubbeutel', 96, 74, 'Die verdickte Spitze des Staubblatts trägt den Pollen.'],
  ['Staubfaden', 103, 103, 'Dieser Stiel trägt den Staubbeutel.'],
  ['Kelchblätter', 90, 139, 'Die grünen Kelchblätter liegen ausserhalb der andersfarbigen Kronblätter.'],
  ['Kronblätter', 190, 105, 'Die farbigen Blätter bilden die Krone.'],
  ['Narbe', 132, 50, 'Auf der Narbe an der Spitze des Stempels landet Pollen.'],
  ['Griffel', 132, 94, 'Der Griffel verbindet Narbe und Fruchtknoten.'],
  ['Nektarium', 151, 144, 'Die kleine Drüse am Blütengrund gibt Nektar ab.'],
  ['Zwittrige Blüte', 130, 109, 'Staubblätter und Stempel befinden sich in derselben Blüte.']
]);

botanicalPlate(({ellipse,line,arrow}) => {
  for(const x of [53,174]) {
    line([[x,155],[x,78]],'#4b854d',5);
    for (let i=0;i<5;i++){
      const a=i*2*Math.PI/5;
      ellipse(x+19*Math.cos(a),68+19*Math.sin(a),11,8,x===53?'#dcb165':'#b989b1',a);
    }
    ellipse(x,68,9,8,'#997044');
  }
  for(const [x,y] of [[79,50],[102,40],[123,43],[146,49]]) ellipse(x,y,3,3,'#bd883c');
  arrow(76,40,151,41);
  ellipse(65,108,5,11,'#b89761');
  ellipse(183,106,8,11,'#a27087');
}, [
  ['Bestäubung', 173, 67, 'Der Pfeil zeigt den Transport von Pollen bis auf die Narbe.'],
  ['Windbestäubung', 117, 43, 'Der Wind trägt die kleinen Pollenkörner zwischen den Pflanzen.'],
  ['Fremdbestäubung', 134, 42, 'Pollen gelangt von einer Pflanze auf die Narbe einer anderen Pflanze derselben Art.'],
  ['Zweihäusigkeit', 174, 107, 'Männliche und weibliche Blüten sitzen auf verschiedenen Individuen.'],
  ['Einhäusigkeit', 66, 106, 'Im Schema links hat derselbe Spross oben männliche und weiter unten weibliche Blüten.']
]);

botanicalPlate(({path,ellipse,arrow,line}) => {
  line([[63,68],[63,124]],'#64844d',8);
  ellipse(63,68,17,5,'#64844d'); ellipse(63,132,25,24,'#8fb063');
  ellipse(63,130,7,9,'#e4c882'); ellipse(55,63,4,4,'#d39944');
  path('M55 66 Q66 82 63 98 Q59 112 63 125','', '#864463',3);
  arrow(96,128,146,128);
  ellipse(185,124,32,30,'#bb7c62'); ellipse(185,125,10,13,'#e9ce9c');
}, [
  ['Fruchtknoten', 72, 143, 'Im verdickten Teil des Stempels liegen die Samenanlagen.'],
  ['Pollenschlauch', 63, 101, 'Der eingezeichnete Schlauch wächst vom Pollenkorn durch den Griffel zur Samenanlage.'],
  ['Fruchtbildung', 133, 128, 'Der Fruchtknoten entwickelt sich zur Frucht. In ihr reift aus der Samenanlage ein Samen.']
]);

botanicalPlate(({line,path,ellipse}) => {
  path('M19 105 Q39 57 108 60 Q103 82 74 101 Q49 117 19 105Z','#83a464');
  path('M19 105 Q63 97 107 60 Q88 132 33 127Z','#a6b979');
  for(const [x,y] of [[36,109],[53,105],[71,98],[88,87]]) ellipse(x,y,6,5,'#d6be7c');
  path('M130 113 L161 55 L176 53 L177 63 L144 122Z','#96aa62');
  path('M163 113 L193 53 L210 53 L213 62 L182 123Z','#96aa62');
  line([[146,127],[185,51]],'#746e40',3);
  for(const [x,y] of [[153,113],[163,95],[174,76],[182,60]]) ellipse(x,y,4,4,'#e2c277');
  ellipse(220,137,14,22,'#b28d5c'); line([[211,123],[229,123]],'#705841',4);
  for(const x of [214,220,226]) ellipse(x,128,1.8,1.8,'#5f4432');
}, [
  ['Öffnungsfrucht', 61, 106, 'Die reife Hülse öffnet sich und gibt die Samen frei.'],
  ['Hülsenfrucht', 52, 114, 'Die beiden Klappen der Erbsenhülse sind an den Nähten auseinandergegangen.'],
  ['Schote', 166, 92, 'Zwischen den geöffneten Klappen bleibt die Scheidewand mit den Samen stehen.'],
  ['Kapselfrucht', 222, 128, 'Die Mohnkapsel gibt bei Reife Samen durch die kleinen Öffnungen unter dem Deckel frei.']
]);

botanicalPlate(({path,ellipse,line}) => {
  path('M30 69 Q64 47 90 71 Q99 112 62 146 Q26 125 30 69Z','#ca6665');
  for(const [x,y] of [[47,76],[70,72],[81,86],[42,100],[61,95],[68,120],[54,119]]) ellipse(x,y,3,4,'#f5cf86',.35);
  for(const [x,y] of [[117,80],[135,79],[109,98],[128,97],[145,98],[115,117],[137,117],[125,135]]) ellipse(x,y,11,11,'#b95572');
  ellipse(196,103,35,37,'#846b9b');
  ellipse(196,104,30,30,'#c1a4bc');
  for(const [x,y] of [[192,86],[206,91],[208,117],[183,103],[191,120]]) ellipse(x,y,3,5,'#806050');
}, [
  ['Sammelnussfrucht', 61, 95, 'Bei der Erdbeere sitzen die einzelnen Nüsschen aussen auf dem fleischigen Blütenboden.'],
  ['Sammelsteinfrucht', 128, 97, 'Die Himbeere setzt sich aus einzelnen kleinen Steinfrüchten zusammen.'],
  ['Heidelbeere', 203, 115, 'Im gezeichneten Anschnitt der Heidelbeere liegen mehrere kleine Samen.'],
  ['Beere', 185, 103, 'Die Samen liegen im Inneren der fleischigen Fruchtwand.']
]);

botanicalPlate(({ellipse,path,line}) => {
  ellipse(65,99,40,42,'#b95c62'); ellipse(65,99,34,35,'#e58f7e');
  ellipse(65,98,17,23,'#9e754a'); ellipse(65,98,7,14,'#edc787');
  line([[66,59],[68,41],[86,30]],'#527e47',4);
  ellipse(180,99,44,42,'#a15b60'); ellipse(180,99,38,36,'#e38c84');
  for (const [x,y] of [[164,82],[193,83],[162,111],[194,117],[182,102]]) ellipse(x,y,3,6,'#9c624b');
}, [
  ['Steinfrucht', 75, 105, 'Der Stein links entsteht aus der verholzten inneren Fruchtwand.'],
  ['Steinkern und Samen', 65, 99, 'Der helle Samen liegt innerhalb des braunen Steinkerns.'],
  ['Beere und Steinfrucht', 127, 99, 'Links liegt ein einzelner harter Stein um den Samen. Rechts liegen mehrere Samen in einer fleischigen Wand.']
]);

botanicalPlate(({ellipse,path,line}) => {
  ellipse(47,92,20,26,'#ad7d4e'); ellipse(47,94,13,19,'#ead49d');
  path('M100 115 Q104 85 151 53 Q156 88 111 122Z','#c7ab6e'); ellipse(104,117,10,12,'#92724b');
  ellipse(194,119,7,10,'#8c6c4b');
  line([[194,109],[194,79]],'#9b8866',1.5);
  for(const dx of [-19,-13,-7,0,7,13,19]){
    line([[194,80],[194+dx,64]],'#9b8866',1.5);
  }
  ellipse(217,139,18,13,'#9b8357');
  for(const [x,y] of [[207,128],[216,126],[225,128],[231,132]]) {
    path(`M${x} ${y} q0 -10 5 -7 q4 2 1 5`,'','#6f6342',1.7);
  }
}, [
  ['Nussfrucht', 52, 100, 'Die trockene harte Fruchtwand umschliesst den Samen.'],
  ['Flügelfrucht', 139, 76, 'Der flache Flügel ist mit der eigentlichen Frucht verbunden.'],
  ['Pappus', 192, 71, 'Am oberen Ende der Frucht sitzt ein Schirm aus feinen Haaren.'],
  ['Klettfrucht', 224, 125, 'Häkchen können im Fell oder an Kleidung hängen bleiben.']
]);

botanicalPlate(({ellipse,path,line,arrow,leaf}) => {
  ellipse(48,100,28,21,'#996744',.35); ellipse(48,99,23,16,'#e9ca95',.35);
  ellipse(117,100,31,24,'#ad7d56',.35);
  path('M118 104 Q116 126 136 143','', '#ddba7c',5);
  arrow(26,55,40,77); arrow(68,61,60,80);
  line([[193,139],[192,73]],'#578750',4);
  leaf(193,82,-1,.72); leaf(193,82,1,.72);
  path('M193 137 Q198 154 188 164','', '#99704f',4);
}, [
  ['Samenschale', 30, 90, 'Die dunkle äussere Schicht schützt den Samen.'],
  ['Samenruhe', 48, 102, 'Links bleibt der Keimling im geschlossenen Samen.'],
  ['Wasseraufnahme bei der Keimung', 40, 74, 'Die Pfeile zeigen die Wasseraufnahme, mit der der Samen quillt.'],
  ['Keimwurzel', 128, 136, 'Die Keimwurzel tritt zuerst aus der Samenschale aus.'],
  ['Keimblätter', 204, 76, 'Das erste Blattpaar des Keimlings sind hier die zwei Keimblätter.']
]);

botanicalPlate(({line,ellipse,path}) => {
  line([[30,46],[224,46]],'#a17a48',6);
  for(const x of [41,62,83,104,125,146,167,188,209]){
    ellipse(x,54,11,6,'#8faa67');
    ellipse(x,80,8,19,'#669255');
  }
  for(const [x,y] of [[43,112],[67,120],[94,110],[119,126],[148,112],[177,122],[208,114]]) ellipse(x,y,13,9,'#96b27c',.3);
  line([[30,141],[224,141]],'#8faa67',7);
  path('M114 141 Q123 130 129 142 Q119 157 114 141Z','#537c46');
  path('M137 141 Q130 130 127 142 Q132 157 137 141Z','#537c46');
}, [
  ['Kutikula', 147, 46, 'Die dünne Deckschicht liegt aussen auf der Blattoberfläche.'],
  ['Palisadengewebe', 150, 83, 'Unter der oberen Oberfläche liegen längliche, dicht stehende Zellen.'],
  ['Schwammgewebe', 148, 116, 'Unter der Palisadenschicht liegen locker angeordnete Zellen mit Lufträumen.'],
  ['Spaltöffnungen', 127, 145, 'Zwischen den zwei Schliesszellen liegt eine kleine Öffnung.']
]);

botanicalPlate(({ellipse,arrow,line}) => {
  ellipse(117,95,54,54,'#805c42');
  ellipse(117,95,49,49,'#a58e64');
  ellipse(117,95,42,42,'#708f57');
  ellipse(117,95,39,39,'#d9bd86');
  ellipse(117,95,28,28,'#c3a373');
  ellipse(117,95,15,15,'#ddc295');
  arrow(104,113,104,77);
  arrow(159,71,160,104);
}, [
  ['Xylem', 103, 96, 'Innen im Holz leitet das Xylem Wasser und Mineralstoffe.'],
  ['Phloem', 159, 89, 'Aussen im Bast transportiert das Phloem vor allem gelöste Zucker.'],
  ['Kambium', 87, 126, 'Die schmale Wachstumsschicht liegt zwischen Holz und Bast.']
]);

botanicalPlate(({leaf,ellipse,line,arrow}) => {
  line([[76,151],[76,76]],'#61754c',5);
  leaf(76,91,1,1.3);
  ellipse(43,47,16,16,'#d3a44d');
  arrow(64,50,111,77);
  arrow(186,125,143,101);
  arrow(131,76,163,37);
  for(const [x,y] of [[176,41],[190,53],[169,55]]) ellipse(x,y,4,6,'#86a6b3');
  for(const [x,y] of [[110,85],[124,83],[136,80]]) ellipse(x,y,3,5,'#4a7849');
}, [
  ['Transpiration', 171, 39, 'Aus dem Blatt tritt Wasserdampf in die Umgebung aus.'],
  ['Photosynthese', 112, 75, 'Das Blatt nutzt Lichtenergie, um aus Wasser und Kohlendioxid Zucker aufzubauen.'],
  ['Chlorophyll', 127, 82, 'Die grünen Punkte stehen schematisch für Chloroplasten mit dem lichtabsorbierenden Farbstoff.']
]);

function botanicalIllustration(term, reveal) {
  const item = botanicalIllustrations.get(term);
  if (!item) return '';
  return `<figure class="botanical-illustration">
    <canvas class="label-diagram" data-botanical-term="${esc(term)}" width="252" height="180"
      role="img" aria-label="${esc(reveal ? item.caption : 'Schematische Zeichnung mit markiertem Merkmal')}"></canvas>
    ${reveal ? `<figcaption>${esc(item.caption)}</figcaption>` : ''}
  </figure>`;
}

function drawBotanicalIllustrations(root) {
  for (const canvas of root.querySelectorAll('[data-botanical-term]')) {
    const {draw, x, y} = botanicalIllustrations.get(canvas.dataset.botanicalTerm);
    const ctx = canvas.getContext('2d');
    const path = (shape, fill, stroke, width=2) => {
      const outline = new Path2D(shape);
      if (fill) { ctx.fillStyle = fill; ctx.fill(outline); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(outline); }
    };
    const line = (points, color='#516d45', width=2) => {
      path(points.map(([a,b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join(' '), '', color, width);
    };
    const ellipse = (a,b,rx,ry,fill,angle=0) => {
      ctx.beginPath();
      ctx.ellipse(a,b,rx,ry,angle,0,Math.PI*2);
      ctx.fillStyle=fill;
      ctx.fill();
    };
    const leaf = (a,b,direction,scale=1) => {
      ctx.save();
      ctx.translate(a,b);
      ctx.scale(scale*direction,scale);
      path('M0 0 Q23 -40 66 -21 Q57 7 0 0Z','#8cae65');
      line([[0,0],[56,-20]]);
      ctx.restore();
    };
    const arrow = (a,b,c,d) => {
      const angle = Math.atan2(d-b,c-a);
      line([[a,b],[c,d]],'#477389',2);
      line([[c-8*Math.cos(angle-.55),d-8*Math.sin(angle-.55)],[c,d],
            [c-8*Math.cos(angle+.55),d-8*Math.sin(angle+.55)]],'#477389',2);
    };
    draw({line,path,ellipse,leaf,arrow});
    ctx.beginPath();
    ctx.arc(x,y,12,0,Math.PI*2);
    ctx.strokeStyle='#fff6d4';
    ctx.lineWidth=5;
    ctx.stroke();
    ctx.strokeStyle='#873c2a';
    ctx.lineWidth=2;
    ctx.stroke();
  }
}

botanicalPlate(({ellipse,path,line}) => {
  for (const [x,y] of [[57,60],[76,77],[50,85],[65,103],[88,101]]) {
    ellipse(x,y,14,14,'#796996');
    ellipse(x-4,y-4,3,3,'#b1a4c1');
  }
  path('M147 58 Q178 45 189 62 Q192 94 152 129 Q142 110 147 58Z','#dc9450');
  for (const [x,y] of [[162,60],[173,55],[181,60]]) line([[x,y],[x-2,y-20]],'#64874c',3);
}, [
  ['Anthocyane', 68, 77, 'Heidelbeeren veranschaulichen die blaue bis violette Färbung durch Anthocyane. Die Farbe allein ist kein Stoffnachweis.'],
  ['Carotinoide', 166, 86, 'Die orange Karotte veranschaulicht die Färbung durch Carotinoide. Die Farbe allein ist kein Stoffnachweis.']
]);

botanicalPlate(({ellipse,path,line}) => {
  for (const [x,y,rx,ry] of [[50,70,19,13],[80,93,14,21],[44,111,13,19]]) {
    for(let r=3;r>0;r--) ellipse(x,y,rx*r/3,ry*r/3,['#bd9d75','#d2b58e','#e2ccaa'][r-1],.4);
  }
  for (const y of [65,86,107,128]){
    line([[137,y],[215,y]],'#8eaa75',7);
    for (const x of [144,162,180,198,214]) ellipse(x,y,3,3,'#5e814e');
  }
  path('M128 54 H226 V138 H128Z','', '#b99764',3);
}, [
  ['Stärke', 81, 95, 'Schematische Stärkekörner links. Pflanzen lagern Stärke in solchen Körnern als Reserve ein.'],
  ['Cellulose', 179, 86, 'Schematische Cellulosefasern rechts. Solche Fasern stützen die pflanzliche Zellwand.']
]);
