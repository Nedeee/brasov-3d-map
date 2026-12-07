from django.db import models


class Place(models.Model):
    class Category(models.TextChoices):
        HISTORY = 'history', 'History'
        RELIGION = 'religion', 'Religion'
        MUSEUM = 'museum', 'Museum'
        NATURE = 'nature', 'Nature'
        EDUCATION = 'education', 'Education'
        TRANSPORT = 'transport', 'Transport'
        CULTURE = 'culture', 'Culture'

    slug = models.SlugField(unique=True)
    category = models.CharField(max_length=20, choices=Category.choices)
    latitude = models.FloatField()
    longitude = models.FloatField()
    name_en = models.CharField(max_length=120)
    name_ro = models.CharField(max_length=120)
    description_en = models.TextField()
    description_ro = models.TextField()
    address = models.CharField(max_length=160)
    opening_hours_en = models.CharField(max_length=200, blank=True)
    opening_hours_ro = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ['slug']

    def __str__(self) -> str:
        return self.name_en

    def to_dict(self) -> dict:
        """The public API shape (see docs/api.md)."""
        return {
            'slug': self.slug,
            'category': self.category,
            'lat': self.latitude,
            'lng': self.longitude,
            'name': {'en': self.name_en, 'ro': self.name_ro},
            'description': {'en': self.description_en, 'ro': self.description_ro},
            'address': self.address,
            'openingHours': {'en': self.opening_hours_en, 'ro': self.opening_hours_ro},
        }
