"""Link species-specific sections of the library to existing cards."""
from collections import defaultdict
import re
import unicodedata
from plant_descriptions import plant_descriptions

BERRY_HEADINGS = {
    'Bestimmungsmerkmale': 'features',
    'Vorkommen & Verbreitung': 'habitat',
    'Inhaltsstoffe': 'contents',
    'Verarbeitung & Verwendung': 'parts',
    'Verwechslungsgefahr': 'comparison',
}
BOUNDARIES = re.compile(
    r'^(' + '|'.join(map(re.escape, BERRY_HEADINGS)) +
    r'|Erntezeichen & Methoden|Ökologische Besonderheiten|Gesundheit & Forschung|'
    r'Naturschutz & Verantwortung|Besonderheiten|Verarbeitung|Verwendung|Ökologie|Ernte)'
    r'(?:\s*\([^)]*\))?\s*:?[ \t]*$', re.I
)
TREE_NOTES = {
    'Tilia cordata': [(4, 'parts', 'Das Skript beschreibt Lindenknospen allgemein als schleimig.'),
                      (7, 'parts', 'Junge Lindenblätter werden im Baumblätter-Dip verwendet. Der Hinweis gilt für Linden allgemein.')],
    'Acer campestre': [(7, 'parts', 'Junge Feldahornblätter werden als Zutat für den Baumblätter-Dip genannt.')],
    'Fagus sylvatica': [(4, 'parts', 'Das Skript beschreibt junge Buchenblätter als säuerlich.'),
                        (7, 'parts', 'Junge Buchenblätter werden im Baumblätter-Dip verwendet.')],
    'Picea abies': [(4, 'parts', 'Das Skript beschreibt den Geschmack frischer Fichtentriebe als zitronig.'),
                    (8, 'parts', 'Fichtennadeln werden als Zutat im Nadelbaum-Pesto genannt.')],
    'Abies alba': [(8, 'parts', 'Weisstannennadeln werden als Zutat im Nadelbaum-Pesto genannt.')],
    'Pinus sylvestris': [(8, 'parts', 'Das Skript nennt Föhrennadeln als mögliche Zutat für Nadelbaum-Pesto.')],
    'Quercus robur': [(5, 'parts', 'Das Skript nennt Eicheln für Eichelkaffee und Eichelmehl. Die Angaben beziehen sich auf Eichen allgemein.'),
                      (6, 'contents', 'Das Skript nennt Gerbstoffe in Eicheln.')],
    'Juglans regia': [(4, 'parts', 'Ein Rezept im Skript verarbeitet junge, grüne Walnüsse zu schwarzen Nüssen.')],
    'Fraxinus excelsior': [(8, 'parts', 'Eschenblätter werden im Rezept mit Laubbaumblättern genannt.')],
    'Salix caprea': [(7, 'parts', 'Das Skript verwendet junge Weidenblätter im Baumblätter-Dip. Der Hinweis gilt für Weiden allgemein.')],
}
TREE_NOTES['Tilia platyphyllos'] = TREE_NOTES['Tilia cordata']
LINDEN_NOTES = {6: 'Das Skript nennt Lindenblüten als Quelle pflanzlicher Schleimstoffe.',
                20: 'Das Skript nennt Farnesol als Inhaltsstoff in Lindenblüten.'}
BERRY_TITLES = {key.casefold(): value for key, value in BERRY_HEADINGS.items()}
FLAGS = {'Taxus baccata', 'Sambucus ebulus'}


def supplementary_profiles(data, audit=None):
    """Return field excerpts with an exact source, keyed by existing card ID."""
    sections = defaultdict(lambda: defaultdict(list))
    plants = {plant['latin']: plant for plant in data['plants']}
    pages = data.get('pages', [])

    def add(plant, field, text, page):
        if not plant or not text:
            return
        ref = {key: page[key] for key in ('doc', 'title', 'page')}
        rows = sections[plant['id']][field]
        if all(item['text'] != text for item in rows):
            rows.append(dict(text=text, source=ref))

    def clean(lines):
        text = ' '.join(lines).replace('•', '\n• ').strip()
        return re.sub(r' +', ' ', text)

    docs = defaultdict(list)
    for page in pages:
        title = unicodedata.normalize('NFC', page['title']).casefold()
        docs[title].append(page)
    for title, document in docs.items():
        if title.startswith('köhlers medizinal buch v_1'):
            for page in document:
                if page['page'] == 47 and 'Tilia cordata Mill.' in page['text']:
                    plant = plants.get('Tilia cordata')
                    add(plant, 'features', 'Die Blätter sind herzförmig, zugespitzt und gesägt. '
                        'Die Unterseite ist blaugrün, mit rostbraunen Haarbüscheln in den Aderwinkeln. '
                        'Am Stiel des Blütenstands sitzt ein schmales, flügelartiges Hochblatt.', page)
                    add(plant, 'habitat', 'Köhler beschreibt die Winterlinde in Laubwäldern von Europa '
                        'bis zum Ural und Kaukasus.', page)
        if title.startswith('04_wildnahrung von heimischen bäumen'):
            for page in document:
                for latin, notes in TREE_NOTES.items():
                    for number, field, text in notes:
                        if page['page'] == number:
                            add(plants.get(latin), field, text, page)
        if title.startswith('05_sekundäre pflanzenstoffe'):
            for page in document:
                if text := LINDEN_NOTES.get(page['page']):
                    for latin in ('Tilia cordata', 'Tilia platyphyllos'):
                        add(plants.get(latin), 'contents', text, page)
        if title.startswith('08_1_wildbeeren'):
            latin = None
            for page in sorted(document, key=lambda item: item['page']):
                lines = [line.strip() for line in page['text'].splitlines() if line.strip()]
                lines = [line for line in lines if not line.isdecimal() and line != 'Wikipedia']
                if len(lines) > 2 and lines[2].startswith('Familie:'):
                    latin = next((name for name in plants if re.match(re.escape(name) + r'(?:\s|$)', lines[1], re.I)), None)
                    if not latin and lines[1].startswith('Crataegus'):
                        latin = 'Crataegus spp.'
                    lines = lines[3:]
                if not latin:
                    continue
                # Start sections only at explicit headings. Continuation pages can
                # introduce another field without repeating the species heading.
                field = None
                body = []
                for line in [*lines, 'Ernte']:
                    if heading := BOUNDARIES.match(line):
                        if field and (field != 'parts' or latin not in FLAGS):
                            add(plants.get(latin), field, clean(body), page)
                        field = BERRY_TITLES.get(heading[1].casefold())
                        body = []
                    elif field:
                        body.append(line)
        if title.startswith('08_2_liste_wildfrüchte'):
            for page in document:
                if page['page'] not in (1, 2, 3):
                    continue
                lines = [line.strip() for line in page['text'].splitlines() if line.strip()]
                for i, line in enumerate(lines[:-1]):
                    match = re.search(r'\(([A-Z][a-z]+ [a-z.-]+)\)$', line)
                    if not match:
                        continue
                    latin = match[1]
                    text = lines[i + 1]
                    if page['page'] == 3:
                        add(plants.get(latin), 'contents', 'Giftstoffe laut Kursliste: ' + text.split(' (Fruchtfleisch')[0], page)
                    elif re.match(r'^(Kernobst|Steinfrucht|Beere|Nuss|Sammel|Beerenzapfen|Scheinfrucht)', text):
                        add(plants.get(latin), 'features', 'Fruchttyp laut Kursliste: ' + text, page)
    descriptions, _ = audit if audit is not None else plant_descriptions(data)
    for ident, entries in descriptions.items():
        for entry in entries:
            sections[ident][entry['field']].append(dict(text=entry['text'], source=entry['source']))
    return sections
