from django.conf import settings
from django.contrib import admin
from django.urls import include, path

urlpatterns = [path('api/', include('places.urls'))]

if settings.ENABLE_ADMIN:
    urlpatterns.insert(0, path('admin/', admin.site.urls))
