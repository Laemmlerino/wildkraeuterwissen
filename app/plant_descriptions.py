"""Find botanically attributed descriptions in library texts, without joining mere mentions."""
from collections import defaultdict
import re
import unicodedata

from school_curriculum import taxon


ATLAS_ALIASES = {
    'abies pectinata': 'Abies alba',
    'althea rosea': 'Alcea rosea',
    'althaea rosea': 'Alcea rosea',
    'cynanchum vincetoxicum': 'Vincetoxicum hirundinaria',
    'erythraea centaurium': 'Centaurium erythraea',
    'hippophae rhamnoides': 'Hippophae rhamnoides',
    'laburnum vulgare': 'Laburnum anagyroides',
    'picea excelsa': 'Picea abies',
    'rhamnus frangula': 'Frangula alnus',
    'tilia grandifolia': 'Tilia platyphyllos',
    'tilia ulmifolia': 'Tilia cordata',
    'triticum repens': 'Elymus repens',
}
BINOMIAL = r'[A-Z][a-z]{2,} [A-Za-z][a-z-]{2,}'
DESCRIPTION = re.compile(r'(?m)^\s*(?:Beschreibung|Botanische Beschreibung)\s*[.:]\s*')
END_DESCRIPTION = re.compile(
    r'(?mi)^\s*(?:Anatomisches|Anatomie|Verbreitung|Vorkommen|Bl[üu]thezeit|'
    r'Blütezeit|Name(?: und Geschichtliches)?|Geschichtliches|Geschichte|'
    r'Offizinell|Officinell|Anwendung|Verwendung|Bestandtheile|Bestandteile|'
    r'Inhaltsstoffe|Präparate|Verwechselung|Verwechslung)\b'
)
ATLAS_TITLE = re.compile(r'^köhlers medizinal buch v_[1-4]\.pdf$', re.I)

VERIFIED_NOTES = {
    '10_wurzel skript': {
        22: {
            'Scorzoneroides autumnalis': 'Das Wurzelskript nennt den Milchsaft im Stängel.',
            'Hypochaeris radicata': 'Das Wurzelskript beschreibt einen verzweigten Stängel mit Milchsaft und kleinen Schuppenblättern.',
            'Sonchus asper': 'Das Wurzelskript nennt Milchsaft im Stängel.',
        },
    },
    '09_samen und wildpflanzen': {
        4: {
            'Acer pseudoplatanus': 'Die geflügelte Spaltfrucht teilt sich bei Reife. Das Skript führt den Bergahorn als Beispiel für eine Doppelspaltfrucht an.',
            'Angelica sylvestris': 'Das Skript beschreibt als Fruchttyp der Wald-Engelwurz eine Doppelspaltfrucht.',
        },
    },
}

EXTERNAL_NOTES = {
    'Acer platanoides': ('Die Blattlappen laufen lang und spitz aus. Die Fruchtflügel stehen weit auseinander. '
                         'Die Blütenstände stehen aufrecht und erscheinen vor dem Laub.',
                         'In der Schweiz in Laubmisch- und Auenwäldern sowie als angepflanzter Baum.',
                         'https://www.infoflora.ch/de/flora/acer-platanoides.html'),
    'Betula pendula': ('Die jüngeren Zweige hängen oft herab. Die kahlen, lang zugespitzten Blätter sind rautenförmig bis dreieckig und doppelt gezähnt.',
                       'Ufer, Moore und Wälder.', 'https://www.infoflora.ch/de/flora/betula-pendula.html'),
    'Carpinus betulus': ('Die graue Rinde ist glatt, der Stamm oft längswulstig. Die doppelt gezähnten Blätter sind länglich-eiförmig. Die Frucht trägt ein dreilappiges Vorblatt.',
                        'Wälder tieferer bis mittlerer Lagen.', 'https://www.infoflora.ch/de/flora/carpinus-betulus.html'),
    'Fraxinus excelsior': ('Schwarze Knospen und gegenständige, unpaarig gefiederte Blätter. Die schmal geflügelten Früchte hängen in Büscheln.',
                           'Feuchte Wälder.', 'https://www.infoflora.ch/de/flora/fraxinus-excelsior.html'),
    'Pinus sylvestris': ('Die Nadeln stehen paarweise. In der Krone fällt die rostrote Rinde auf. Reife Zapfen hängen.',
                         'Wälder, Felsen und kiesige Schwemmböden.', 'https://www.infoflora.ch/de/flora/pinus-sylvestris.html'),
    'Salix caprea': ('Die ovalen bis rundlichen Blätter sind unten hellgrau und kraus behaart. Die Kätzchen erscheinen vor dem Laub.',
                     'Auenwälder, Lichtungen und Kiesgruben.', 'https://www.infoflora.ch/de/flora/salix-caprea.html'),
    'Tilia platyphyllos': ('An der Blattunterseite sitzen helle Haarbüschel in den Nervenwinkeln. Die Früchte haben ausgeprägte Längsrippen.',
                          'Wälder und buschige Hänge. In der Schweiz oft angepflanzt.',
                          'https://www.infoflora.ch/de/flora/tilia-platyphyllos.html'),
    'Ulmus glabra': ('Die rauen Blätter sind doppelt gezähnt und am Grund asymmetrisch. Die runden Flügelfrüchte haben oben eine Kerbe.',
                     'Wälder tieferer und mittlerer Lagen.', 'https://www.infoflora.ch/de/flora/ulmus-glabra.html'),
    'Calluna vulgaris': ('Die kleinen immergrünen Blätter überdecken sich dachziegelartig. Die rosa bis violetten Blüten stehen meist auf einer Seite des Blütenstands.',
                         'Heiden, Moore und magere Weiden.', 'https://www.infoflora.ch/de/flora/calluna-vulgaris.html'),
    'Acer campestre': ('Die meist kleinen Blätter haben stumpfe Lappen. Die beiden Flügel der reifen Frucht sind fast waagrecht gespreizt.',
                       None, 'https://www.infoflora.ch/de/flora/acer-campestre.html'),
}


def plant_descriptions(data):
    """Audit all cards against section headings and exact scientific names."""
    plants = data['plants']
    by_name = defaultdict(list)
    for plant in plants:
        for name in {plant['latin'], *plant.get('latin_aliases', [])}:
            by_name[taxon(name)].append(plant['id'])

    result = defaultdict(list)
    attributed = defaultdict(dict)
    for page in data.get('pages', []):
        title = unicodedata.normalize('NFC', page['title']).casefold()
        if title.startswith('pflanzenliste'):
            continue
        source = {key: page[key] for key in ('doc', 'title', 'page')}
        text = unicodedata.normalize('NFC', page['text'])
        for prefix, notes in VERIFIED_NOTES.items():
            if title.startswith(prefix):
                for name, description in notes.get(page['page'], {}).items():
                    for ident in by_name.get(taxon(name), []):
                        result[ident].append(dict(field='features', text=description, source=source))
        if ATLAS_TITLE.match(title):
            header = text.splitlines()
            heading = re.match(r'^\s*(' + BINOMIAL + r')\b', next((line for line in header if line.strip()), ''))
            marker = DESCRIPTION.search(text)
            if not heading or not marker or marker.start() > 950:
                continue
            name = heading[1]
            ids = by_name.get(taxon(ATLAS_ALIASES.get(name.casefold(), name)), [])
            if not ids:
                continue
            # A description begins in the article's opening section and ends before
            # the other sections, including historical medical or practical uses.
            description = text[marker.end():]
            if boundary := END_DESCRIPTION.search(description):
                description = description[:boundary.start()]
            text_excerpt = re.sub(r'(?<=\w)-\s*\n\s*(?=[a-zäöü])', '', description)
            text_excerpt = ' '.join(text_excerpt.split())
            if len(text_excerpt) < 75:
                continue
            end = next((match.end() for match in re.finditer(r'[.!?](?: |$)', text_excerpt)
                        if 220 <= match.end() <= 530), 0)
            if end:
                text_excerpt = text_excerpt[:end].strip()
            elif len(text_excerpt) > 530:
                text_excerpt = text_excerpt[:527].rsplit(' ', 1)[0] + ' …'
            for ident in ids:
                result[ident].append(dict(field='features', text=text_excerpt, source=source))
            continue
        # An exact mention links to the source page. It never becomes a species description.
        for name in set(re.findall(r'\b' + BINOMIAL + r'\b', ' '.join(text.split()))):
            for ident in by_name.get(taxon(name), []):
                attributed[ident][(source['doc'], source['page'])] = source

    for name, (description, habitat, link) in EXTERNAL_NOTES.items():
        for ident in by_name.get(taxon(name), []):
            source = dict(title='InfoFlora · Flora Helvetica', url=link)
            result[ident].append(dict(field='features', text=description, source=source))
            if habitat:
                result[ident].append(dict(field='habitat', text=habitat, source=source))
    return result, attributed
