"""Recover attributed course photos from byte-identical managed uploads."""
import json
from pathlib import Path

from library_transfer import file_digest

# Metadata and image hashes from the Herbarium library export. No image bytes are bundled.
RECOVERY = json.loads(Path(__file__).with_name('course_photo_recovery.json').read_text(encoding='utf-8'))


def recovered_photo(entry, roots):
    upload = entry['upload']
    extension = Path(entry['photo']['image']).suffix
    extensions = (extension, '.jpeg') if extension == '.jpg' else (extension,)
    for root in roots:
        for suffix in extensions:
            path = root / upload / f'image{suffix}'
            try:
                stat = path.stat()
                digest = file_digest(path, stat.st_size, stat.st_mtime_ns, stat.st_ctime_ns)
            except FileNotFoundError:
                continue
            if upload == 'image-' + digest:
                return dict(entry['photo'], image=f'/images/{upload}{suffix}')
    return None


def recover_card_photos(plants, photos, base, roots):
    """Fill in photos for cards whose attributed photo exists only as a managed upload."""
    for plant in plants:
        entry = RECOVERY.get(plant['latin'])
        configured = photos.get(plant['id'])
        if not entry:
            continue
        if configured and (configured['image'] != entry['photo']['image']
                           or (base / configured['image'].lstrip('/')).is_file()):
            continue
        if photo := recovered_photo(entry, roots):
            photos[plant['id']] = photo


def restore_course_photos(result, base, roots):
    """Resolve saved photo credits and recover missing, school-listed course cards."""
    try:
        photos = json.loads((base / 'photos.json').read_text(encoding='utf-8'))
    except FileNotFoundError:
        photos = {}

    plants = result['plants']
    profiles = result.get('herb_profiles', [])
    existing_latin = {plant['latin'] for plant in plants}
    existing_ids = {plant['id'] for plant in plants}
    recover_card_photos(plants, photos, base, roots)

    for index, profile in enumerate(profiles):
        latin = profile['latin']
        entry = RECOVERY.get(latin)
        if not entry or not entry.get('school_listed') or latin in existing_latin or entry['id'] in existing_ids:
            continue
        if profile['plant_ids']:
            continue
        ident = entry['id']
        plants.append(dict(id=ident, de=entry['de'], latin=latin, family=entry['family'],
                           aliases=[], course=profile['source'], image=None, source=None, excerpts=[]))
        existing_latin.add(latin)
        existing_ids.add(ident)
        if photo := recovered_photo(entry, roots):
            photos[ident] = photo
        if result['herb_profiles'] is profiles:
            result['herb_profiles'] = list(profiles)
        result['herb_profiles'][index] = dict(profile, plant_ids=[ident])

    return photos
