"""Derive learning content from managed PDFs without copying the source files."""
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from herb_profiles import SCRIPT, herb_profiles
from import_sources import ATLAS_PLATES, PLATES
from study_plates import ATLAS_TITLE, KOEHLER_PLATES, render_study_plates


ATLAS_BY_LATIN = {
    latin: (volume, page)
    for volume, pages in ATLAS_PLATES.items()
    for page, latin in pages.items()
}
ATLAS_BY_LATIN.update({latin: (1, page) for _, _, latin, page, _ in PLATES})
CACHE = None


def add_managed_course(data, result, paths, plates, revision):
    """Refresh derived content when a course PDF or the base library changes."""
    global CACHE
    documents = [doc for doc in result['documents'] if doc['id'] in paths and (
        SCRIPT.match(unicodedata.normalize('NFC', doc['title'])) or ATLAS_TITLE.search(doc['title'])
    )]
    if not documents:
        return plates

    key = (data, revision, tuple((paths[doc['id']], paths[doc['id']].stat().st_ctime_ns,
                                 doc['title']) for doc in documents))
    if CACHE is None or CACHE[0] != key:
        ids = {doc['id'] for doc in documents}
        plants = result['plants']
        pages = [page for page in result['pages'] if page['doc'] in ids]
        profiles = {profile['number']: profile for profile in herb_profiles(pages, plants)}
        merged_profiles = [profile for profile in result.get('herb_profiles', [])
                           if profile['number'] not in profiles]
        merged_profiles.extend(profiles.values())
        images = data / 'managed-course' / 'images'
        images.mkdir(parents=True, exist_ok=True)
        matches = dict(KOEHLER_PLATES)
        matches.update((plant['id'], ATLAS_BY_LATIN[plant['latin']])
                       for plant in plants if plant['latin'] in ATLAS_BY_LATIN)
        generated = render_study_plates(profiles.values(), plants, documents, paths.get, images,
                                        existing=plates, atlas_matches=matches, reuse_images=True)
        CACHE = key, sorted(merged_profiles, key=lambda profile: profile['number']), generated
    _, result['herb_profiles'], plates = CACHE
    return plates
