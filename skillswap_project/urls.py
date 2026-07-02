"""
URL configuration for skillswap_project project.
"""
from django.contrib import admin
from django.urls import path, include

# Imports for media files (images/syllabuses)
from django.conf import settings
from django.conf.urls.static import static

# Import Django's built-in authentication views for password reset
from django.contrib.auth import views as auth_views 

urlpatterns = [
    # Django Admin
    path('admin/', admin.site.urls),
    
    # Points to your main app's urls.py (Home, Dashboard, etc.)
    path('', include('core.urls')), 

    # ==========================================
    # PASSWORD RESET URLS
    # ==========================================
    path('password-reset/', auth_views.PasswordResetView.as_view(template_name='core/password_reset_form.html'), name='password_reset'),
    
    path('password-reset/done/', auth_views.PasswordResetDoneView.as_view(template_name='core/password_reset_done.html'), name='password_reset_done'),
    
    path('password-reset-confirm/<uidb64>/<token>/', auth_views.PasswordResetConfirmView.as_view(template_name='core/password_reset_confirm.html'), name='password_reset_confirm'),
    
    path('password-reset-complete/', auth_views.PasswordResetCompleteView.as_view(template_name='core/password_reset_complete.html'), name='password_reset_complete'),
]

# Serves uploaded media files (like your PDF syllabuses) during local testing
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)