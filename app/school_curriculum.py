"""Match the October 2026 school list and the 80 numbered course portraits."""
from functools import lru_cache
import json

import pymupdf
from pathlib import Path
import re

CURRICULUM = json.loads(Path(__file__).with_suffix('.json').read_text(encoding='utf-8'))
SYNONYMS = {
    'Ranunculus ficaria': ('Ficaria verna',),
    'Lamium galeobdolon': ('Lamiastrum galeobdolon', 'Galeobdolon luteum'),
    'Chenopodium bonus-henricus': ('Blitum bonus-henricus',),
    'Hieracium pilosella': ('Pilosella officinarum',),
    'Matricaria chamomilla': ('Matricaria recutita', 'Chamomilla recutita'),
    'Rosmarinus officinalis': ('Salvia rosmarinus',),
    'Bistorta officinalis': ('Polygonum bistorta', 'Persicaria bistorta'),
    'Mutellina adonidifolia': ('Ligusticum mutellina',),
    'Scorzoneroides autumnalis': ('Leontodon autumnalis',),
    'Crataegus spp.': ('Crataegus',),
    'Portulaca oleracea': ('Portulaca oleraceae',),
    'Atropa belladonna': ('Atropa bella-donna',),
}


def name_key(name):
    return re.sub(r'[^a-z]', '', name.casefold())


CANONICAL = {name_key(name): canonical for canonical, aliases in SYNONYMS.items()
             for name in (canonical, *aliases)}


def taxon(name):
    return CANONICAL.get(name_key(name), name_key(name))


SCHOOL = {}
for row in CURRICULUM['school']:
    entry = SCHOOL.setdefault(taxon(row['latin']), dict(row, sections=[]))
    if row['section'] not in entry['sections']:
        entry['sections'].append(row['section'])

SCHOOL_UPLOAD_ID = 'upload-f7894896bdd87a271012bba86c27fa6b6fd9650fb1b3309bf733000131d75b92'
COURSE = {taxon(name): name for name in CURRICULUM['course']}
assert COURSE.keys() <= SCHOOL.keys()


def list_document(documents):
    return next((doc for doc in documents if doc['id'] == SCHOOL_UPLOAD_ID or
                 re.fullmatch(r'pflanzenliste(?: \(\d+\))?\.pdf', doc['title'].strip(), re.I)), None)


@lru_cache(maxsize=8)
def read_plant_list(path, modified, size):
    # Use the same PDF column reader as a fresh local library import.
    from official_list import official_rows
    with pymupdf.open(path) as pdf:
        entries = {}
        for row in official_rows(pdf):
            entry = entries.setdefault(taxon(row['latin']), dict(row, sections=[]))
            if row['section'] not in entry['sections']:
                entry['sections'].append(row['section'])
        return entries


def apply_curriculum(result, previous_ids, list_path=None):
    """Keep existing card IDs and annotate the audited learning scope."""
    plants = result['plants']
    school_doc = list_document(result['documents'])
    listed = SCHOOL
    if school_doc and list_path and list_path.is_file():
        stat = list_path.stat()
        try:
            listed = read_plant_list(list_path, stat.st_mtime_ns, stat.st_size) or SCHOOL
        except (RuntimeError, OSError):
            # Keep older bibliographic imports usable if their source PDF is unavailable.
            listed = SCHOOL
    enabled = bool(school_doc or len(result.get('herb_profiles', [])) >= 80
                   or any(plant.get('school') and taxon(plant['latin']) in listed for plant in plants))
    present = {taxon(plant['latin']) for plant in plants}
    if enabled:
        for key, row in listed.items():
            if key in present:
                continue
            latin = COURSE.get(key, row['latin'])
            ident = CURRICULUM['ids'].get(latin, re.sub(r'[^a-z]+', '-', latin.casefold()).strip('-'))
            if any(plant['id'] == ident for plant in plants):
                continue
            plants.append(dict(id=ident,
                               de=row['de'], latin=latin, aliases=[], image=None,
                               source=None, excerpts=[], group=row['group']))
    selected = set()
    included = set()
    extra = []
    for plant in plants:
        key = taxon(plant['latin'])
        row = listed.get(key)
        plant['school_listed'] = bool(row and (enabled or plant.get('school')))
        if plant['school_listed']:
            included.add(key)
            plant.setdefault('family', row['family'])
            sections = plant.setdefault('sections', [])
            sections.extend(section for section in row['sections'] if section not in sections)
            if school_doc:
                plant['school'] = dict(doc=school_doc['id'], title=school_doc['title'], page=row['page'])
        plant['script_course'] = key in COURSE and key not in selected
        if plant['script_course']:
            selected.add(key)
        if plant['id'] in previous_ids and not row:
            extra.append(plant['latin'])
        if key in SYNONYMS:
            names = [key, *SYNONYMS[key]]
            plant['latin_aliases'] = list(dict.fromkeys([*plant.get('latin_aliases', []), *names]))
    result['school_audit'] = {
        'matched': len(selected),
        'missing': sorted(COURSE[key] for key in COURSE.keys() - selected),
        'restored': sorted(COURSE[key] for key in selected - present),
        'extra': sorted(extra),
        'otherSchool': sorted(row['latin'] for key, row in SCHOOL.items() if key not in COURSE),
        'missingSchool': sorted(listed[key]['latin'] for key in listed.keys() - included),
    }
