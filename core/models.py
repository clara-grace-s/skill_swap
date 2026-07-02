from django.db import models
from django.contrib.auth.models import User 

class UserProfile(models.Model):
    # Personal Details 
    first_name = models.CharField(max_length=100) 
    last_name = models.CharField(max_length=100) 
    gender = models.CharField(max_length=10, choices=[('Male', 'Male'), ('Female', 'Female'), ('Other', 'Other')]) 
    date_of_birth = models.DateField() 
    
    # Contact Information 
    phone_number = models.CharField(max_length=10)
    email = models.EmailField(unique=True) 
    
    # Professional Details 
    qualification = models.CharField(max_length=50) 

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

class MentorProfile(models.Model):
    # Links this teaching profile to your UserProfile
    user_profile = models.ForeignKey(UserProfile, on_delete=models.CASCADE)
    
    # Directly matching the fields from your teach.js FormData
    skill_domain = models.CharField(max_length=100)
    experience_years = models.IntegerField()
    target_audience = models.CharField(max_length=50)  # e.g., Beginner, Advanced
    max_participants = models.IntegerField()
    course_duration = models.CharField(max_length=50)  # e.g., 4 Weeks
    hours_per_week = models.IntegerField()
    available_slots = models.CharField(max_length=255) # e.g., Mon/Wed 6:00 PM
    
    # Django handles the file upload path automatically
    syllabus_file = models.FileField(upload_to='syllabuses/', null=True, blank=True)
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user_profile.first_name} teaching {self.skill_domain}"

class SkillConnection(models.Model):
    # The student is the currently logged-in user
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='learning_connections')
    # The course they are interested in
    mentor_course = models.ForeignKey(MentorProfile, on_delete=models.CASCADE)
    # Connection status: Pending, Accepted, or Declined
    status = models.CharField(max_length=20, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.student.username} -> {self.mentor_course.skill_domain}"

# ==========================================
# NEW: Feedback & Rating System
# ==========================================
class MentorReview(models.Model):
    # The student giving the review (linked to Django's built-in User)
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name="reviews_given")
    
    # The specific course/mentor being reviewed
    mentor_course = models.ForeignKey(MentorProfile, on_delete=models.CASCADE, related_name="reviews_received")
    
    # Star rating from 1 to 5
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])
    
    # Written feedback from the student
    feedback = models.TextField()
    
    # Timestamp for when the review was posted
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.rating} Stars from {self.student.username} for {self.mentor_course.skill_domain}"