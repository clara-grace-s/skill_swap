from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from .models import UserProfile, MentorProfile, SkillConnection, MentorReview 
from django.contrib.auth.models import User
from django.db.models import Avg
from django.db import transaction

# ==========================================
# 1. PUBLIC PAGES
# ==========================================

def home(request):
    return render(request, 'core/home page.html')

def skills(request):
    return render(request, 'core/skills.html')

def how_it_works(request):
    return render(request, 'core/how it works.html')

def about(request):
    return render(request, 'core/about.html')

def privacy_policy(request):
    return render(request, 'core/privacy policy.html')

# ==========================================
# 2. AUTHENTICATION (LOGIN, REGISTER, LOGOUT)
# ==========================================

def start_swapping(request):
    """
    Handles secure user login using email as the username.
    Returns JSON for AJAX requests from registration.js.
    """
    if request.user.is_authenticated:
        return redirect('dashboard')

    if request.method == 'POST':
        email = request.POST.get('email')
        password = request.POST.get('password')
        
        # Django uses 'username' for the unique identifier; we use email here
        user = authenticate(request, username=email, password=password)

        if user is not None:
            login(request, user)
            
            # AJAX detection for smooth frontend redirection
            if request.headers.get('x-requested-with') == 'XMLHttpRequest':
                return JsonResponse({'status': 'success', 'redirect': '/dashboard/'})
            
            return redirect('dashboard')
        else:
            # Handle failed login for both AJAX and standard forms
            error_msg = "Invalid email or password. Please try again."
            
            if request.headers.get('x-requested-with') == 'XMLHttpRequest':
                return JsonResponse({'status': 'error', 'message': error_msg}, status=400)
            
            messages.error(request, error_msg)
            return redirect('/start-swapping/')
            
    return render(request, 'core/start_swapping.html')

@transaction.atomic
def register(request):
    if request.method == "POST":
        # Get data from the form
        email = request.POST.get('primaryEmail')
        password = request.POST.get('password')
        first_name = request.POST.get('firstName')
        last_name = request.POST.get('lastName')
        
        # Check if email is missing or user exists
        if not email or User.objects.filter(username=email).exists():
            return JsonResponse({'status': 'error', 'message': 'Email already registered.'}, status=400)

        try:
            # 1. Create the Auth User
            user = User.objects.create_user(
                username=email, email=email, password=password,
                first_name=first_name, last_name=last_name
            )

            # 2. Create the Detailed Profile
            UserProfile.objects.create(
                first_name=first_name,
                last_name=last_name,
                gender=request.POST.get('gender'),
                date_of_birth=request.POST.get('dateOfBirth'),
                phone_number=request.POST.get('primaryPhone'), # Maps HTML name to Model name
                email=email,
                qualification=request.POST.get('qualification')
            )
            
            return JsonResponse({'status': 'success', 'message': 'Account created!'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=500)
            
    return render(request, 'core/registration.html')

def logout_user(request):
    logout(request)
    return redirect('home')

# ==========================================
# 3. PROTECTED PAGES (Requires Login)
# ==========================================

@login_required(login_url='/start-swapping/')
def dashboard(request):
    try:
        # Fetch the extra profile data to display on the dashboard
        current_user_profile = UserProfile.objects.get(email=request.user.email)
        
        teaching_courses = MentorProfile.objects.filter(user_profile=current_user_profile)
        
        # Find connection requests where the current user is the mentor
        pending_requests = SkillConnection.objects.filter(
            mentor_course__user_profile=current_user_profile, 
            status='Pending'
        )
        
        # Find courses where the current user is the student
        learning_courses = SkillConnection.objects.filter(student=request.user, status='Accepted')
    except UserProfile.DoesNotExist:
        teaching_courses, pending_requests, learning_courses = [], [], []

    context = {
        'teaching_courses': teaching_courses,
        'pending_requests': pending_requests,
        'learning_courses': learning_courses,
    }
    return render(request, 'core/dashboard.html', context)

@login_required(login_url='/start-swapping/')
def teach_page(request):
    return render(request, 'core/teach.html')

@login_required(login_url='/start-swapping/')
def learn_page(request):
    return render(request, 'core/learn.html')

# ==========================================
# 4. CONNECTION & ENROLLMENT LOGIC
# ==========================================

@login_required(login_url='/start-swapping/')
def enroll_in_course(request, course_id):
    try:
        course = MentorProfile.objects.get(id=course_id)
        
        # Prevent self-enrollment
        if course.user_profile.email == request.user.email:
             return JsonResponse({'status': 'error', 'message': 'You cannot enroll in your own course!'}, status=400)

        # Ensure duplicate requests aren't created
        exists = SkillConnection.objects.filter(student=request.user, mentor_course=course).exists()
        if not exists:
            SkillConnection.objects.create(student=request.user, mentor_course=course)
            return JsonResponse({'status': 'success', 'message': 'Request sent to mentor!'})
        
        return JsonResponse({'status': 'error', 'message': 'You already applied for this!'}, status=400)
    except MentorProfile.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': 'Course not found.'}, status=404)

@login_required(login_url='/start-swapping/')
def manage_request(request, connection_id, action):
    try:
        connection = SkillConnection.objects.get(id=connection_id)
        
        # Authorization: Only the course owner can accept/decline
        if connection.mentor_course.user_profile.email == request.user.email:
            connection.status = 'Accepted' if action == 'accept' else 'Declined'
            connection.save()
            messages.success(request, f"Request {action}ed successfully.")
        else:
            messages.error(request, "Unauthorized action.")
    except SkillConnection.DoesNotExist:
        messages.error(request, "Request not found.")
    
    return redirect('dashboard')

# ==========================================
# 5. API ENDPOINTS
# ==========================================

@login_required(login_url='/start-swapping/')
def publish_course(request):
    if request.method == 'POST':
        try:
            user_profile = UserProfile.objects.get(email=request.user.email)
            MentorProfile.objects.create(
                user_profile=user_profile,
                skill_domain=request.POST.get('skill_domain'),
                experience_years=request.POST.get('experience_years'),
                target_audience=request.POST.get('target_audience'),
                max_participants=request.POST.get('max_participants'),
                course_duration=request.POST.get('course_duration'),
                hours_per_week=request.POST.get('hours_per_week'),
                available_slots=request.POST.get('available_slots'),
                syllabus_file=request.FILES.get('syllabus_file') 
            )
            return JsonResponse({'status': 'success'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    
    return JsonResponse({'status': 'invalid method'}, status=405)

@login_required(login_url='/start-swapping/')
def get_mentors(request):
    skill = request.GET.get('skill', '')
    try:
        current_user_profile = UserProfile.objects.get(email=request.user.email)
        # Find active mentors for the selected skill, excluding the current user
        mentors = MentorProfile.objects.filter(
            skill_domain__iexact=skill, 
            is_active=True
        ).exclude(user_profile=current_user_profile)
    except UserProfile.DoesNotExist:
        mentors = MentorProfile.objects.filter(skill_domain__iexact=skill, is_active=True)
    
    data = []
    for m in mentors:
        reviews_qs = MentorReview.objects.filter(mentor_course=m)
        avg_rating = reviews_qs.aggregate(Avg('rating'))['rating__avg']
        
        review_list = [{
            'rating': int(r.rating),
            'comment': r.feedback,
            'student_name': r.student.first_name or r.student.username
        } for r in reviews_qs]

        data.append({
            'id': m.id,
            'name': f"{m.user_profile.first_name} {m.user_profile.last_name}",
            'experience_years': m.experience_years,
            'target_audience': m.target_audience,
            'course_duration': m.course_duration,
            'hours_per_week': m.hours_per_week,
            'available_slots': m.available_slots,
            'max_participants': m.max_participants,
            'syllabus_url': m.syllabus_file.url if m.syllabus_file else None,
            'avg_rating': round(avg_rating, 1) if avg_rating else "N/A",
            'reviews': review_list
        })
    
    return JsonResponse(data, safe=False)

@login_required(login_url='/start-swapping/')
def submit_feedback(request):
    if request.method == 'POST':
        mentor_id = request.POST.get('mentor_id')
        try:
            mentor_course = MentorProfile.objects.get(id=mentor_id)
            MentorReview.objects.create(
                student=request.user,
                mentor_course=mentor_course,
                rating=request.POST.get('rating'),
                feedback=request.POST.get('feedback')
            )
            return JsonResponse({'status': 'success', 'message': 'Feedback saved!'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    
    return JsonResponse({'status': 'error', 'message': 'Invalid request.'}, status=405)