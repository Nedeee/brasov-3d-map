import json

from django.core.management import call_command
from django.test import TestCase

from .management.commands.load_places import DATA_FILE
from .models import Place

# Brasov and surroundings
BOUNDS = {'lat': (45.55, 45.72), 'lng': (25.45, 25.70)}
CEDILLA = '\u015e\u015f\u0162\u0163'


class PlacesApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('load_places', verbosity=0)

    def test_load_is_idempotent(self):
        before = Place.objects.count()
        call_command('load_places', verbosity=0)
        self.assertEqual(Place.objects.count(), before)
        self.assertGreaterEqual(before, 15)

    def test_prune_removes_places_not_in_the_file(self):
        Place.objects.create(
            slug='ghost',
            category='history',
            latitude=45.6,
            longitude=25.6,
            name_en='Ghost',
            name_ro='Fantoma',
            description_en='x',
            description_ro='x',
            address='y',
        )
        call_command('load_places', '--prune', verbosity=0)
        self.assertFalse(Place.objects.filter(slug='ghost').exists())

    def test_api_returns_the_bilingual_shape(self):
        response = self.client.get('/api/places/')
        self.assertEqual(response.status_code, 200)
        places = response.json()['places']
        self.assertEqual(len(places), Place.objects.count())
        for place in places:
            self.assertEqual(
                set(place), {'slug', 'category', 'lat', 'lng', 'name', 'description', 'address', 'openingHours'}
            )
            for field in ('name', 'description'):
                self.assertTrue(place[field]['en'].strip(), f'{place["slug"]}: {field}.en')
                self.assertTrue(place[field]['ro'].strip(), f'{place["slug"]}: {field}.ro')
            self.assertEqual(set(place['openingHours']), {'en', 'ro'})

    def test_categories_are_valid(self):
        valid = {value for value, _ in Place.Category.choices}
        for place in self.client.get('/api/places/').json()['places']:
            self.assertIn(place['category'], valid)

    def test_coordinates_are_inside_brasov(self):
        for place in self.client.get('/api/places/').json()['places']:
            self.assertTrue(BOUNDS['lat'][0] <= place['lat'] <= BOUNDS['lat'][1], place['slug'])
            self.assertTrue(BOUNDS['lng'][0] <= place['lng'] <= BOUNDS['lng'][1], place['slug'])

    def test_text_uses_comma_below_diacritics(self):
        text = DATA_FILE.read_text(encoding='utf-8')
        self.assertFalse([c for c in CEDILLA if c in text], 'cedilla diacritics found; use comma-below')

    def test_dataset_slugs_are_unique(self):
        slugs = [r['slug'] for r in json.loads(DATA_FILE.read_text(encoding='utf-8'))]
        self.assertEqual(len(slugs), len(set(slugs)))

    def test_post_is_not_allowed(self):
        self.assertEqual(self.client.post('/api/places/').status_code, 405)

    def test_head_is_allowed(self):
        self.assertEqual(self.client.head('/api/places/').status_code, 200)

    def test_response_is_cacheable_for_five_minutes(self):
        self.assertIn('max-age=300', self.client.get('/api/places/')['Cache-Control'])

    def test_health(self):
        self.assertEqual(self.client.get('/api/health/').json(), {'status': 'ok'})

    def test_admin_route_exists_only_when_enabled(self):
        from django.conf import settings

        from config import urls

        routed = any(str(entry.pattern) == 'admin/' for entry in urls.urlpatterns)
        self.assertEqual(routed, settings.ENABLE_ADMIN)
