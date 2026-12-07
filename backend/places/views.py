from django.http import JsonResponse
from django.views.decorators.cache import cache_control
from django.views.decorators.http import require_safe

from .models import Place


@require_safe
@cache_control(public=True, max_age=300)
def place_list(request):
    """All places with both languages, so the UI can switch language without another request."""
    return JsonResponse({'places': [place.to_dict() for place in Place.objects.all()]})


@require_safe
def health(request):
    return JsonResponse({'status': 'ok'})
