import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError

from places.models import Place

DATA_FILE = Path(__file__).resolve().parents[2] / 'data' / 'places.json'
REQUIRED = ('slug', 'category', 'latitude', 'longitude', 'name', 'description', 'address', 'opening_hours')


class Command(BaseCommand):
    help = 'Load places from places/data/places.json (idempotent: safe to run again).'

    def add_arguments(self, parser):
        parser.add_argument('--prune', action='store_true', help='Delete places that are no longer in the file.')

    def handle(self, *args, **options):
        try:
            records = json.loads(DATA_FILE.read_text(encoding='utf-8'))
        except (OSError, json.JSONDecodeError) as exc:
            raise CommandError(f'Cannot read {DATA_FILE}: {exc}') from exc

        valid = {value for value, _ in Place.Category.choices}
        created = updated = 0
        slugs = set()
        for record in records:
            missing = [key for key in REQUIRED if key not in record]
            if missing:
                raise CommandError(f'{record.get("slug", "?")}: missing {", ".join(missing)}')
            if record['category'] not in valid:
                raise CommandError(f'{record["slug"]}: unknown category {record["category"]!r}')
            slugs.add(record['slug'])
            _, was_created = Place.objects.update_or_create(
                slug=record['slug'],
                defaults={
                    'category': record['category'],
                    'latitude': record['latitude'],
                    'longitude': record['longitude'],
                    'name_en': record['name']['en'],
                    'name_ro': record['name']['ro'],
                    'description_en': record['description']['en'],
                    'description_ro': record['description']['ro'],
                    'address': record['address'],
                    'opening_hours_en': record['opening_hours']['en'],
                    'opening_hours_ro': record['opening_hours']['ro'],
                },
            )
            created += was_created
            updated += not was_created

        removed = 0
        if options['prune']:
            removed, _ = Place.objects.exclude(slug__in=slugs).delete()
        self.stdout.write(self.style.SUCCESS(f'{created} created, {updated} updated, {removed} removed.'))
