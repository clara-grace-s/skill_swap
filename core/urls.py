from django.urls import path
from core import views 
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.auth import views as auth_views # Import Django Auth Views

urlpatterns = [
    # Public Pages
    path('', views.home, name='home'),
    path('skills/', views.skills, name='skills'),
    path('how-it-works/', views.how_it_works, name='how'),
    path('about/', views.about, name='about'),
    path('privacy-policy/', views.privacy_policy, name='privacy_policy'),
    
    # Authentication
    path('start-swapping/', views.start_swapping, name='swapping'),
    path('register/', views.register, name='register'),
    path('logout/', views.logout_user, name='logout'),
    
    # ==========================================
    # PASSWORD RESET ROUTES (Customized)
    # ==========================================
    path('password-reset/', 
         auth_views.PasswordResetView.as_view(
             template_name='core/password_reset_form.html',
             email_template_name='core/registration/password_reset_email.html',
             subject_template_name='core/registration/password_reset_subject.txt'
         ), 
         name='password_reset_form'),
         
    path('password-reset/done/', 
         auth_views.PasswordResetDoneView.as_view(
             template_name='core/password_reset_done.html'
         ), 
         name='password_reset_done'),
         
    path('password-reset-confirm/<uidb64>/<token>/', 
         auth_views.PasswordResetConfirmView.as_view(
             template_name='core/password_reset_confirm.html'
         ), 
         name='password_reset_confirm'),
         
    path('password-reset-complete/', 
         auth_views.PasswordResetCompleteView.as_view(
             template_name='core/password_reset_complete.html'
         ), 
         name='password_reset_complete'),

    # Protected Pages
    path('dashboard/', views.dashboard, name='dashboard'),
    path('teach/', views.teach_page, name='teach'),
    path('learn/', views.learn_page, name='learn'),
    
    # Connection & API Routes
    path('enroll/<int:course_id>/', views.enroll_in_course, name='enroll_in_course'), 
    path('manage-request/<int:connection_id>/<str:action>/', views.manage_request, name='manage_request'),
    
    # API ENDPOINTS
    path('api/publish-course/', views.publish_course, name='publish_course'),
    path('api/get-mentors/', views.get_mentors, name='get_mentors'),
    path('api/submit-feedback/', views.submit_feedback, name='submit_feedback'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)