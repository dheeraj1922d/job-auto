# API Endpoints Documentation

## Base URL
```
Development: http://localhost:8000/api/v1
Production: https://api.jobauto.com/api/v1
```

## Authentication
All protected endpoints require JWT Bearer token in header:
```
Authorization: Bearer <access_token>
```

---

## API Structure

```
/api/v1/
├── /auth/              # Authentication endpoints
├── /users/             # User management
├── /profiles/          # User profiles
├── /resumes/           # Resume management
├── /preferences/       # Job preferences
├── /jobs/              # Job listings
├── /applications/      # Application management
├── /scheduler/         # Automation scheduler
├── /analytics/         # Dashboard analytics
└── /admin/             # Admin endpoints
```

---

## 1. Authentication Endpoints

### 1.1 Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "full_name": "John Doe"
}
```

**Response** (201 Created):
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "email_verified": false,
    "created_at": "2024-01-15T10:30:00Z"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

**Error Responses**:
- `400 Bad Request`: Invalid email or weak password
- `409 Conflict`: Email already exists

---

### 1.2 Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response** (200 OK):
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "email_verified": true,
    "last_login_at": "2024-01-15T10:30:00Z"
  },
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

**Error Responses**:
- `401 Unauthorized`: Invalid credentials
- `403 Forbidden`: Account disabled

---

### 1.3 OAuth Login
```http
GET /auth/oauth/{provider}/authorize
```

**Supported Providers**: `google`, `linkedin`, `github`

**Response**: Redirects to OAuth provider

---

### 1.4 OAuth Callback
```http
GET /auth/oauth/{provider}/callback?code=xxx&state=xxx
```

**Response**: Redirects to frontend with tokens

---

### 1.5 Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response** (200 OK):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "expires_in": 3600
}
```

---

### 1.6 Logout
```http
POST /auth/logout
Authorization: Bearer <token>
```

**Response** (204 No Content)

---

### 1.7 Request Password Reset
```http
POST /auth/password/reset-request
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response** (200 OK):
```json
{
  "message": "Password reset email sent if account exists"
}
```

---

### 1.8 Reset Password
```http
POST /auth/password/reset
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "new_password": "NewSecurePass123!"
}
```

**Response** (200 OK):
```json
{
  "message": "Password successfully reset"
}
```

---

## 2. User Endpoints

### 2.1 Get Current User
```http
GET /users/me
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "email_verified": true,
  "is_active": true,
  "created_at": "2024-01-15T10:30:00Z",
  "last_login_at": "2024-01-20T09:15:00Z",
  "profile": {
    "full_name": "John Doe",
    "phone": "+1234567890",
    "location": "San Francisco, CA",
    "years_of_experience": 5,
    "profile_completion_score": 85
  }
}
```

---

### 2.2 Update User Email
```http
PATCH /users/me/email
Authorization: Bearer <token>
Content-Type: application/json

{
  "new_email": "newemail@example.com",
  "password": "CurrentPassword123!"
}
```

**Response** (200 OK):
```json
{
  "message": "Email updated. Verification email sent.",
  "email": "newemail@example.com",
  "email_verified": false
}
```

---

### 2.3 Update Password
```http
PATCH /users/me/password
Authorization: Bearer <token>
Content-Type: application/json

{
  "current_password": "OldPass123!",
  "new_password": "NewPass123!"
}
```

**Response** (200 OK):
```json
{
  "message": "Password successfully updated"
}
```

---

### 2.4 Delete Account
```http
DELETE /users/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "password": "CurrentPassword123!",
  "confirmation": "DELETE MY ACCOUNT"
}
```

**Response** (204 No Content)

---

## 3. Profile Endpoints

### 3.1 Get Profile
```http
GET /profiles/me
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "full_name": "John Doe",
  "phone": "+1234567890",
  "location": "San Francisco, CA, USA",
  "linkedin_url": "https://linkedin.com/in/johndoe",
  "github_url": "https://github.com/johndoe",
  "portfolio_url": "https://johndoe.com",
  "headline": "Senior Full-Stack Engineer",
  "summary": "Experienced software engineer...",
  "years_of_experience": 5,
  "current_company": "TechCorp",
  "current_title": "Senior Software Engineer",
  "highest_education": "Bachelor's",
  "skills": ["Python", "React", "AWS", "Docker"],
  "work_authorization": "US Citizen",
  "requires_sponsorship": false,
  "willing_to_relocate": false,
  "preferred_salary_min": 120000,
  "preferred_salary_max": 180000,
  "preferred_currency": "USD",
  "profile_completion_score": 85,
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-20T09:15:00Z"
}
```

---

### 3.2 Update Profile
```http
PATCH /profiles/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "full_name": "John Doe",
  "phone": "+1234567890",
  "location": "San Francisco, CA, USA",
  "linkedin_url": "https://linkedin.com/in/johndoe",
  "headline": "Senior Full-Stack Engineer",
  "summary": "Experienced software engineer...",
  "skills": ["Python", "React", "AWS", "Docker", "Kubernetes"],
  "preferred_salary_min": 130000,
  "preferred_salary_max": 190000
}
```

**Response** (200 OK): Returns updated profile

---

### 3.3 Calculate Profile Completion
```http
POST /profiles/me/calculate-completion
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "score": 85,
  "missing_fields": [
    {"field": "portfolio_url", "weight": 5},
    {"field": "summary", "weight": 10}
  ],
  "suggestions": [
    "Add a portfolio URL to showcase your work",
    "Write a professional summary (150-300 words)"
  ]
}
```

---

## 4. Resume Endpoints

### 4.1 Upload Resume
```http
POST /resumes/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: [binary file data]
```

**Response** (201 Created):
```json
{
  "id": "uuid",
  "profile_id": "uuid",
  "file_name": "John_Doe_Resume.pdf",
  "file_url": "https://s3.../resumes/uuid.pdf",
  "file_size": 245678,
  "file_type": "pdf",
  "parsing_status": "pending",
  "version": 2,
  "is_primary": false,
  "uploaded_at": "2024-01-20T10:30:00Z"
}
```

**Error Responses**:
- `400 Bad Request`: Invalid file type or size > 10MB
- `413 Payload Too Large`: File exceeds size limit

---

### 4.2 Get All Resumes
```http
GET /resumes/me
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "resumes": [
    {
      "id": "uuid",
      "file_name": "John_Doe_Resume_v2.pdf",
      "file_url": "https://s3.../resumes/uuid.pdf",
      "parsing_status": "completed",
      "parsing_confidence": 0.95,
      "version": 2,
      "is_primary": true,
      "uploaded_at": "2024-01-20T10:30:00Z",
      "last_used_at": "2024-01-22T14:00:00Z"
    },
    {
      "id": "uuid2",
      "file_name": "John_Doe_Resume_v1.pdf",
      "file_url": "https://s3.../resumes/uuid2.pdf",
      "parsing_status": "completed",
      "parsing_confidence": 0.92,
      "version": 1,
      "is_primary": false,
      "uploaded_at": "2024-01-15T11:00:00Z",
      "last_used_at": "2024-01-18T09:30:00Z"
    }
  ],
  "total": 2
}
```

---

### 4.3 Get Resume Details
```http
GET /resumes/{resume_id}
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "id": "uuid",
  "file_name": "John_Doe_Resume.pdf",
  "file_url": "https://s3.../resumes/uuid.pdf",
  "parsing_status": "completed",
  "parsing_confidence": 0.95,
  "parsed_data": {
    "contact": {
      "email": "john@example.com",
      "phone": "+1234567890",
      "location": "San Francisco, CA"
    },
    "experience": [
      {
        "company": "TechCorp",
        "title": "Senior Software Engineer",
        "start_date": "2020-01",
        "end_date": null,
        "description": "Led development of..."
      }
    ],
    "education": [
      {
        "institution": "University of California",
        "degree": "B.S. Computer Science",
        "graduation_year": 2018
      }
    ],
    "skills": ["Python", "React", "AWS", "Docker"],
    "certifications": ["AWS Certified Solutions Architect"]
  }
}
```

---

### 4.4 Set Primary Resume
```http
POST /resumes/{resume_id}/set-primary
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "message": "Resume set as primary",
  "resume_id": "uuid"
}
```

---

### 4.5 Delete Resume
```http
DELETE /resumes/{resume_id}
Authorization: Bearer <token>
```

**Response** (204 No Content)

---

### 4.6 Parse Resume (Manual Trigger)
```http
POST /resumes/{resume_id}/parse
Authorization: Bearer <token>
```

**Response** (202 Accepted):
```json
{
  "message": "Resume parsing started",
  "resume_id": "uuid",
  "status": "pending"
}
```

---

## 5. Job Preferences Endpoints

### 5.1 Get Preferences
```http
GET /preferences/me
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "id": "uuid",
  "profile_id": "uuid",
  "desired_titles": [
    "Software Engineer",
    "Full Stack Developer",
    "Backend Engineer"
  ],
  "required_skills": ["Python", "JavaScript"],
  "preferred_skills": ["React", "AWS", "Docker"],
  "excluded_skills": ["PHP"],
  "preferred_locations": [
    {"city": "San Francisco", "state": "CA", "country": "USA"},
    {"city": "New York", "state": "NY", "country": "USA"}
  ],
  "remote_preference": "remote_only",
  "max_commute_miles": null,
  "preferred_company_sizes": ["startup", "mid_size"],
  "excluded_companies": ["ExcludedCorp"],
  "employment_types": ["full_time"],
  "experience_levels": ["mid_level", "senior"],
  "auto_apply_enabled": true,
  "max_applications_per_day": 20,
  "easy_apply_only": true,
  "require_manual_review": false,
  "platforms_enabled": {
    "indeed": true,
    "linkedin": true,
    "company_sites": false
  },
  "email_notifications": true,
  "notification_frequency": "daily",
  "is_active": true
}
```

---

### 5.2 Update Preferences
```http
PUT /preferences/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "desired_titles": ["Senior Software Engineer", "Tech Lead"],
  "required_skills": ["Python", "JavaScript", "TypeScript"],
  "remote_preference": "hybrid",
  "auto_apply_enabled": true,
  "max_applications_per_day": 15
}
```

**Response** (200 OK): Returns updated preferences

---

### 5.3 Toggle Auto-Apply
```http
POST /preferences/me/auto-apply/toggle
Authorization: Bearer <token>
Content-Type: application/json

{
  "enabled": true
}
```

**Response** (200 OK):
```json
{
  "auto_apply_enabled": true,
  "message": "Auto-apply enabled"
}
```

---

## 6. Job Endpoints

### 6.1 Search Jobs
```http
GET /jobs/search
Authorization: Bearer <token>

Query Parameters:
- q: string (search query)
- location: string
- remote: boolean
- employment_type: string
- experience_level: string
- min_salary: integer
- max_salary: integer
- has_easy_apply: boolean
- page: integer (default: 1)
- per_page: integer (default: 20, max: 100)
- sort_by: string (relevance, posted_date, salary)
```

**Example**:
```http
GET /jobs/search?q=python+engineer&location=San+Francisco&remote=true&page=1&per_page=20
```

**Response** (200 OK):
```json
{
  "jobs": [
    {
      "id": "uuid",
      "title": "Senior Python Engineer",
      "company_name": "TechCorp",
      "company_logo_url": "https://...",
      "location": "San Francisco, CA",
      "is_remote": true,
      "employment_type": "full_time",
      "experience_level": "senior",
      "salary_min": 140000,
      "salary_max": 180000,
      "salary_currency": "USD",
      "description": "We are looking for...",
      "required_skills": ["Python", "Django", "PostgreSQL"],
      "has_easy_apply": true,
      "application_url": "https://...",
      "source_platform": "indeed",
      "posted_date": "2024-01-20",
      "discovered_at": "2024-01-20T10:00:00Z",
      "match_score": 87,
      "is_applied": false
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 156,
    "total_pages": 8
  },
  "filters_applied": {
    "q": "python engineer",
    "location": "San Francisco",
    "remote": true
  }
}
```

---

### 6.2 Get Job Details
```http
GET /jobs/{job_id}
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "id": "uuid",
  "title": "Senior Python Engineer",
  "company_name": "TechCorp",
  "company_logo_url": "https://...",
  "description": "Full job description...",
  "requirements": "Required qualifications...",
  "location": "San Francisco, CA",
  "city": "San Francisco",
  "state": "CA",
  "country": "USA",
  "is_remote": true,
  "employment_type": "full_time",
  "experience_level": "senior",
  "salary_min": 140000,
  "salary_max": 180000,
  "salary_currency": "USD",
  "salary_period": "yearly",
  "required_skills": ["Python", "Django", "PostgreSQL"],
  "preferred_skills": ["AWS", "Docker"],
  "application_url": "https://...",
  "application_type": "easy_apply",
  "has_easy_apply": true,
  "company_size": "mid_size",
  "company_industry": "Technology",
  "source_platform": "indeed",
  "source_url": "https://...",
  "posted_date": "2024-01-20",
  "expires_date": "2024-02-20",
  "match_details": {
    "overall_score": 87,
    "skill_match_score": 90,
    "experience_match_score": 85,
    "location_match_score": 100,
    "matching_skills": ["Python", "Django", "PostgreSQL"],
    "missing_skills": ["Celery"],
    "match_reasons": [
      "Strong skill match: Python, Django, PostgreSQL",
      "Remote position matching preference",
      "Salary within desired range"
    ]
  },
  "application_status": null
}
```

---

### 6.3 Get Recommended Jobs
```http
GET /jobs/recommended
Authorization: Bearer <token>

Query Parameters:
- min_score: integer (default: 70)
- page: integer
- per_page: integer
```

**Response** (200 OK): Similar to search results with high match scores

---

### 6.4 Save Job
```http
POST /jobs/{job_id}/save
Authorization: Bearer <token>
```

**Response** (201 Created):
```json
{
  "message": "Job saved",
  "job_id": "uuid"
}
```

---

### 6.5 Unsave Job
```http
DELETE /jobs/{job_id}/save
Authorization: Bearer <token>
```

**Response** (204 No Content)

---

### 6.6 Get Saved Jobs
```http
GET /jobs/saved
Authorization: Bearer <token>
```

**Response** (200 OK): List of saved jobs

---

### 6.7 Report Invalid Job
```http
POST /jobs/{job_id}/report
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "spam",
  "details": "This is a fake listing"
}
```

**Response** (200 OK):
```json
{
  "message": "Job reported. Thank you for your feedback."
}
```

---

## 7. Application Endpoints

### 7.1 Get All Applications
```http
GET /applications/me
Authorization: Bearer <token>

Query Parameters:
- status: string (pending, applied, failed, etc.)
- date_from: date (YYYY-MM-DD)
- date_to: date
- page: integer
- per_page: integer
```

**Response** (200 OK):
```json
{
  "applications": [
    {
      "id": "uuid",
      "job": {
        "id": "uuid",
        "title": "Senior Python Engineer",
        "company_name": "TechCorp",
        "location": "San Francisco, CA"
      },
      "status": "applied",
      "application_method": "auto",
      "applied_at": "2024-01-20T14:30:00Z",
      "created_at": "2024-01-20T14:25:00Z",
      "confirmation_number": "APP-12345"
    }
  ],
  "pagination": {...},
  "summary": {
    "total": 45,
    "applied": 40,
    "pending": 3,
    "failed": 2,
    "interview_requested": 5,
    "offer": 1
  }
}
```

---

### 7.2 Get Application Details
```http
GET /applications/{application_id}
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "id": "uuid",
  "job": {
    "id": "uuid",
    "title": "Senior Python Engineer",
    "company_name": "TechCorp",
    "description": "...",
    "application_url": "https://..."
  },
  "status": "applied",
  "application_method": "auto",
  "cover_letter": "Dear Hiring Manager...",
  "custom_responses": {
    "why_join": "I'm excited about...",
    "salary_expectation": "140000"
  },
  "automation_attempts": 1,
  "automation_logs": [
    {
      "timestamp": "2024-01-20T14:25:00Z",
      "action": "navigate_to_application",
      "status": "success"
    },
    {
      "timestamp": "2024-01-20T14:25:05Z",
      "action": "fill_personal_info",
      "status": "success"
    },
    {
      "timestamp": "2024-01-20T14:25:10Z",
      "action": "upload_resume",
      "status": "success"
    },
    {
      "timestamp": "2024-01-20T14:25:30Z",
      "action": "submit_application",
      "status": "success"
    }
  ],
  "confirmation_number": "APP-12345",
  "screenshot_url": "https://s3.../screenshots/uuid.png",
  "applied_at": "2024-01-20T14:30:00Z",
  "timeline": [
    {
      "event_type": "status_change",
      "event_data": {"from": "pending", "to": "applied"},
      "created_at": "2024-01-20T14:30:00Z"
    }
  ]
}
```

---

### 7.3 Apply to Job Manually
```http
POST /applications/apply
Authorization: Bearer <token>
Content-Type: application/json

{
  "job_id": "uuid",
  "cover_letter": "Dear Hiring Manager...",
  "custom_responses": {
    "why_join": "I'm excited about...",
    "years_experience": "5"
  },
  "resume_id": "uuid"
}
```

**Response** (201 Created):
```json
{
  "id": "uuid",
  "job_id": "uuid",
  "status": "pending",
  "message": "Application queued for submission"
}
```

---

### 7.4 Bulk Auto-Apply
```http
POST /applications/auto-apply
Authorization: Bearer <token>
Content-Type: application/json

{
  "job_ids": ["uuid1", "uuid2", "uuid3"],
  "use_ai_cover_letter": true
}
```

**Response** (202 Accepted):
```json
{
  "message": "Applications queued",
  "queued_count": 3,
  "job_ids": ["uuid1", "uuid2", "uuid3"]
}
```

---

### 7.5 Withdraw Application
```http
POST /applications/{application_id}/withdraw
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "message": "Application withdrawn",
  "status": "withdrawn"
}
```

---

### 7.6 Update Application Status
```http
PATCH /applications/{application_id}/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "interview_requested",
  "notes": "Received email for interview on 2024-01-25"
}
```

**Response** (200 OK):
```json
{
  "id": "uuid",
  "status": "interview_requested",
  "updated_at": "2024-01-22T10:00:00Z"
}
```

---

## 8. Scheduler Endpoints

### 8.1 Get Scheduled Jobs
```http
GET /scheduler/jobs
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "jobs": [
    {
      "id": "uuid",
      "job_type": "job_discovery",
      "schedule_pattern": "0 9 * * *",
      "is_active": true,
      "last_run_at": "2024-01-22T09:00:00Z",
      "next_run_at": "2024-01-23T09:00:00Z",
      "last_run_status": "success"
    },
    {
      "id": "uuid2",
      "job_type": "auto_apply",
      "schedule_pattern": "0 10 * * *",
      "is_active": true,
      "last_run_at": "2024-01-22T10:00:00Z",
      "next_run_at": "2024-01-23T10:00:00Z",
      "last_run_status": "success"
    }
  ]
}
```

---

### 8.2 Create Scheduled Job
```http
POST /scheduler/jobs
Authorization: Bearer <token>
Content-Type: application/json

{
  "job_type": "auto_apply",
  "schedule_pattern": "0 10 * * *",
  "config": {
    "max_applications": 20,
    "min_match_score": 75
  }
}
```

**Response** (201 Created):
```json
{
  "id": "uuid",
  "job_type": "auto_apply",
  "schedule_pattern": "0 10 * * *",
  "is_active": true,
  "next_run_at": "2024-01-23T10:00:00Z"
}
```

---

### 8.3 Update Scheduled Job
```http
PATCH /scheduler/jobs/{job_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "schedule_pattern": "0 14 * * *",
  "is_active": true
}
```

**Response** (200 OK): Returns updated job

---

### 8.4 Delete Scheduled Job
```http
DELETE /scheduler/jobs/{job_id}
Authorization: Bearer <token>
```

**Response** (204 No Content)

---

### 8.5 Trigger Job Discovery Now
```http
POST /scheduler/discover-jobs
Authorization: Bearer <token>
```

**Response** (202 Accepted):
```json
{
  "message": "Job discovery started",
  "task_id": "uuid"
}
```

---

### 8.6 Trigger Auto-Apply Now
```http
POST /scheduler/auto-apply
Authorization: Bearer <token>
Content-Type: application/json

{
  "max_applications": 10,
  "min_match_score": 80
}
```

**Response** (202 Accepted):
```json
{
  "message": "Auto-apply started",
  "task_id": "uuid"
}
```

---

## 9. Analytics Endpoints

### 9.1 Get Dashboard Stats
```http
GET /analytics/dashboard
Authorization: Bearer <token>

Query Parameters:
- date_from: date (default: 30 days ago)
- date_to: date (default: today)
```

**Response** (200 OK):
```json
{
  "period": {
    "from": "2023-12-22",
    "to": "2024-01-22"
  },
  "applications": {
    "total": 45,
    "applied": 40,
    "pending": 3,
    "failed": 2,
    "interview_requested": 5,
    "offer": 1,
    "success_rate": 88.89
  },
  "jobs": {
    "discovered": 230,
    "matched": 78,
    "saved": 12
  },
  "timeline": [
    {
      "date": "2024-01-15",
      "applications": 3,
      "interviews": 0,
      "offers": 0
    },
    {
      "date": "2024-01-16",
      "applications": 5,
      "interviews": 1,
      "offers": 0
    }
  ],
  "top_companies_applied": [
    {"company": "TechCorp", "count": 5},
    {"company": "StartupXYZ", "count": 3}
  ],
  "application_sources": {
    "indeed": 25,
    "linkedin": 15,
    "company_sites": 5
  }
}
```

---

### 9.2 Get Application Analytics
```http
GET /analytics/applications
Authorization: Bearer <token>
```

**Response** (200 OK):
```json
{
  "avg_response_time_days": 7.5,
  "interview_rate": 11.11,
  "offer_rate": 2.22,
  "most_common_failure_reasons": [
    {"reason": "form_validation_error", "count": 2}
  ],
  "applications_by_day_of_week": {
    "Monday": 8,
    "Tuesday": 10,
    "Wednesday": 7
  }
}
```

---

## 10. Admin Endpoints

### 10.1 Get All Users (Admin)
```http
GET /admin/users
Authorization: Bearer <admin_token>

Query Parameters:
- page: integer
- per_page: integer
- is_active: boolean
```

**Response** (200 OK):
```json
{
  "users": [...],
  "pagination": {...}
}
```

---

### 10.2 Get System Stats (Admin)
```http
GET /admin/stats
Authorization: Bearer <admin_token>
```

**Response** (200 OK):
```json
{
  "total_users": 1245,
  "active_users": 1100,
  "total_applications": 45678,
  "total_jobs": 125000,
  "applications_today": 234,
  "success_rate": 87.5
}
```

---

## Error Response Format

All error responses follow this structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ],
    "timestamp": "2024-01-22T10:30:00Z",
    "request_id": "uuid"
  }
}
```

**Common Error Codes**:
- `VALIDATION_ERROR` (400)
- `UNAUTHORIZED` (401)
- `FORBIDDEN` (403)
- `NOT_FOUND` (404)
- `CONFLICT` (409)
- `RATE_LIMIT_EXCEEDED` (429)
- `INTERNAL_SERVER_ERROR` (500)

---

## Rate Limits

```
Tier 1 (Free):
- 100 requests/hour
- 10 job applications/day

Tier 2 (Pro):
- 1000 requests/hour
- 50 job applications/day

Tier 3 (Enterprise):
- Unlimited requests
- Unlimited applications
```

**Rate Limit Headers**:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 75
X-RateLimit-Reset: 1643356800
```

---

**Last Updated**: 2026-01-29
**Version**: 1.0
**API Version**: v1
