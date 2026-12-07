from django.contrib import admin

from .models import Place


@admin.register(Place)
class PlaceAdmin(admin.ModelAdmin):
    list_display = ('slug', 'name_en', 'name_ro', 'category')
    list_filter = ('category',)
    search_fields = ('slug', 'name_en', 'name_ro')
