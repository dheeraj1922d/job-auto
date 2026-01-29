# Database Schema Design

## Entity Relationship Diagram (ERD)

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│    users     │────1:1──│   profiles   │         │    resumes   │
│              │         │              │────1:M──│              │
│ - id (PK)    │         │ - id (PK)    │         │ - id (PK)    │
│ - email      │         │ - user_id FK │         │ - profile_id │
│ - password   │         │ - full_name  │         │ - file_url   │
│ - created_at │         │ - phone      │         │ - version    │
└──────────────┘         │ - location   │         │ - parsed_data│
       │                 └──────────────┘         └──────────────┘
       │                        │
       │                        │
       │                 ┌──────────────┐
       │                 │ preferences  │
       │                 │              │
       │                 │ - id (PK)    │
       │                 │ - profile_id │
       │                 │ - job_titles │
       │                 │ - skills     │
       │                 └──────────────┘
       │
       │
       ├─────────1:M────┬──────────────┐
       │                │ applications │
       │                │              │
       │                │ - id (PK)    │
       │                │ - user_id FK │
       │                │ - job_id FK  │
       │                │ - status     │
       │                └──────────────┘
       │                        │
       │                        │
       │                        M
       │                        │
       │                ┌──────────────┐         ┌──────────────┐
       │                │     jobs     │────1:M──│  job_sources │
       │                │              │         │              │
       │                │ - id (PK)    │         │ - id (PK)    │
       │                │ - title      │         │ - job_id FK  │
       │                │ - company    │         │ - source_url │
       │                │ - description│         │ - platform   │
       │                └──────────────┘         └──────────────┘
       │
       │
       └─────────1:M────┌──────────────┐
                        │oauth_tokens  │
                        │              │
                        │ - id (PK)    │
                        │ - user_id FK │
                        │ - provider   │
                        │ - token      │
                        └──────────────┘
```

---

## Table Definitions

### 1. `users` Table
**Purpose**: Store authentication and core user information.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255), -- NULL for OAuth-only users
    email_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
```

**Columns**:
- `id`: Unique identifier (UUID for security)
- `email`: User's email address (unique, used for login)
- `password_hash`: bcrypt hashed password (nullable for OAuth users)
- `email_verified`: Whether email is verified
- `is_active`: Account status (for soft delete)
- `is_admin`: Admin privileges flag
- `last_login_at`: Track user activity
- `created_at`: Account creation timestamp
- `updated_at`: Last modification timestamp

---

### 2. `profiles` Table
**Purpose**: Store detailed user profile information extracted from resume.

```sql
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    
    -- Personal Information
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    location VARCHAR(255), -- City, State, Country
    linkedin_url VARCHAR(500),
    github_url VARCHAR(500),
    portfolio_url VARCHAR(500),
    
    -- Professional Summary
    headline VARCHAR(500), -- e.g., "Senior Software Engineer"
    summary TEXT, -- Professional summary/bio
    
    -- Experience & Education
    years_of_experience INTEGER,
    current_company VARCHAR(255),
    current_title VARCHAR(255),
    highest_education VARCHAR(100), -- e.g., "Bachelor's", "Master's", "PhD"
    
    -- Skills (JSON array for flexibility)
    skills JSONB DEFAULT '[]'::jsonb,
    -- Example: ["Python", "React", "AWS", "Machine Learning"]
    
    -- Work Authorization
    work_authorization VARCHAR(50), -- e.g., "US Citizen", "H1B", "Green Card"
    requires_sponsorship BOOLEAN DEFAULT FALSE,
    
    -- Preferences
    willing_to_relocate BOOLEAN DEFAULT FALSE,
    preferred_salary_min INTEGER,
    preferred_salary_max INTEGER,
    preferred_currency VARCHAR(3) DEFAULT 'USD',
    
    -- Metadata
    profile_completion_score INTEGER DEFAULT 0, -- 0-100
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_experience CHECK (years_of_experience >= 0 AND years_of_experience <= 70),
    CONSTRAINT valid_completion CHECK (profile_completion_score >= 0 AND profile_completion_score <= 100)
);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_skills ON profiles USING GIN (skills);
CREATE INDEX idx_profiles_location ON profiles(location);
```

**Key Features**:
- One-to-one relationship with users
- JSONB for flexible skill storage (searchable)
- Profile completion score to encourage full profiles
- Work authorization for filtering jobs

---

### 3. `resumes` Table
**Purpose**: Store multiple versions of user resumes.

```sql
CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- File Information
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(1000) NOT NULL, -- S3 URL or encrypted path
    file_size INTEGER, -- In bytes
    file_type VARCHAR(20), -- 'pdf', 'docx', 'txt'
    
    -- Parsed Data
    parsed_data JSONB, -- Full extracted resume data
    -- Example structure:
    -- {
    --   "contact": {"email": "...", "phone": "..."},
    --   "experience": [...],
    --   "education": [...],
    --   "skills": [...],
    --   "certifications": [...]
    -- }
    
    parsing_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed'
    parsing_confidence DECIMAL(3,2), -- 0.00 to 1.00
    parsing_errors JSONB, -- Store any parsing errors
    
    -- Version Control
    version INTEGER DEFAULT 1,
    is_primary BOOLEAN DEFAULT FALSE, -- One primary resume per profile
    
    -- Metadata
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT valid_confidence CHECK (parsing_confidence >= 0 AND parsing_confidence <= 1)
);

CREATE INDEX idx_resumes_profile_id ON resumes(profile_id);
CREATE INDEX idx_resumes_primary ON resumes(profile_id, is_primary) WHERE is_primary = TRUE;
CREATE INDEX idx_resumes_status ON resumes(parsing_status);

-- Ensure only one primary resume per profile
CREATE UNIQUE INDEX idx_one_primary_resume 
ON resumes(profile_id) 
WHERE is_primary = TRUE;
```

**Key Features**:
- Support multiple resume versions
- Store parsed data as JSONB for flexibility
- Track parsing confidence for quality control
- Automatic primary resume selection

---

### 4. `job_preferences` Table
**Purpose**: Store user's job search preferences and filters.

```sql
CREATE TABLE job_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- Job Criteria
    desired_titles JSONB DEFAULT '[]'::jsonb,
    -- Example: ["Software Engineer", "Full Stack Developer", "Backend Engineer"]
    
    required_skills JSONB DEFAULT '[]'::jsonb,
    -- Skills that MUST be in job description
    
    preferred_skills JSONB DEFAULT '[]'::jsonb,
    -- Nice-to-have skills (for ranking)
    
    excluded_skills JSONB DEFAULT '[]'::jsonb,
    -- Skills to avoid (e.g., ["PHP", "Cold Calling"])
    
    -- Location Preferences
    preferred_locations JSONB DEFAULT '[]'::jsonb,
    -- Example: [{"city": "San Francisco", "state": "CA", "country": "USA"}]
    
    remote_preference VARCHAR(20) DEFAULT 'no_preference',
    -- 'remote_only', 'hybrid', 'on_site', 'no_preference'
    
    max_commute_miles INTEGER,
    
    -- Company Preferences
    preferred_company_sizes JSONB DEFAULT '[]'::jsonb,
    -- Example: ["startup", "mid_size", "enterprise"]
    
    excluded_companies JSONB DEFAULT '[]'::jsonb,
    -- Companies to blacklist
    
    -- Job Type
    employment_types JSONB DEFAULT '["full_time"]'::jsonb,
    -- Example: ["full_time", "contract", "part_time"]
    
    experience_levels JSONB DEFAULT '[]'::jsonb,
    -- Example: ["mid_level", "senior", "lead"]
    
    -- Automation Settings
    auto_apply_enabled BOOLEAN DEFAULT FALSE,
    max_applications_per_day INTEGER DEFAULT 20,
    
    easy_apply_only BOOLEAN DEFAULT TRUE, -- Only apply to jobs with quick apply
    require_manual_review BOOLEAN DEFAULT FALSE, -- Review before applying
    
    platforms_enabled JSONB DEFAULT '{"indeed": true, "linkedin": true}'::jsonb,
    -- Which platforms to search/apply
    
    -- Notifications
    email_notifications BOOLEAN DEFAULT TRUE,
    notification_frequency VARCHAR(20) DEFAULT 'daily', -- 'immediate', 'daily', 'weekly'
    
    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_max_applications CHECK (max_applications_per_day > 0 AND max_applications_per_day <= 100)
);

CREATE INDEX idx_job_prefs_profile_id ON job_preferences(profile_id);
CREATE INDEX idx_job_prefs_active ON job_preferences(is_active);
CREATE INDEX idx_job_prefs_auto_apply ON job_preferences(auto_apply_enabled);
```

**Key Features**:
- Flexible JSONB for complex preferences
- Fine-grained control over automation
- Platform-specific settings
- Safety limits (max applications per day)

---

### 5. `jobs` Table
**Purpose**: Store discovered job listings.

```sql
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Job Details
    title VARCHAR(500) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    company_logo_url VARCHAR(1000),
    
    description TEXT NOT NULL,
    requirements TEXT,
    
    -- Location
    location VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    is_remote BOOLEAN DEFAULT FALSE,
    
    -- Job Metadata
    employment_type VARCHAR(50), -- 'full_time', 'contract', 'part_time', 'internship'
    experience_level VARCHAR(50), -- 'entry', 'mid', 'senior', 'lead', 'executive'
    
    salary_min INTEGER,
    salary_max INTEGER,
    salary_currency VARCHAR(3) DEFAULT 'USD',
    salary_period VARCHAR(20), -- 'hourly', 'yearly', 'monthly'
    
    -- Skills (extracted from description)
    required_skills JSONB DEFAULT '[]'::jsonb,
    preferred_skills JSONB DEFAULT '[]'::jsonb,
    
    -- Application Info
    application_url VARCHAR(1000) NOT NULL,
    application_type VARCHAR(20) DEFAULT 'external', -- 'easy_apply', 'external', 'redirect'
    has_easy_apply BOOLEAN DEFAULT FALSE,
    
    -- Company Info
    company_size VARCHAR(50), -- 'startup', 'small', 'mid_size', 'large', 'enterprise'
    company_industry VARCHAR(100),
    
    -- Source Information
    source_platform VARCHAR(50) NOT NULL, -- 'indeed', 'linkedin', 'company_site'
    source_url VARCHAR(1000) NOT NULL UNIQUE,
    external_id VARCHAR(255), -- Platform's job ID
    
    -- Status & Quality
    is_active BOOLEAN DEFAULT TRUE,
    quality_score DECIMAL(3,2), -- 0.00 to 1.00 (ML-based)
    view_count INTEGER DEFAULT 0,
    
    -- Dates
    posted_date DATE,
    expires_date DATE,
    discovered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_checked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Full-Text Search
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(company_name, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(description, '')), 'C')
    ) STORED,
    
    CONSTRAINT valid_quality_score CHECK (quality_score >= 0 AND quality_score <= 1)
);

CREATE INDEX idx_jobs_company ON jobs(company_name);
CREATE INDEX idx_jobs_location ON jobs(city, state, country);
CREATE INDEX idx_jobs_remote ON jobs(is_remote);
CREATE INDEX idx_jobs_active ON jobs(is_active);
CREATE INDEX idx_jobs_platform ON jobs(source_platform);
CREATE INDEX idx_jobs_posted_date ON jobs(posted_date DESC);
CREATE INDEX idx_jobs_skills ON jobs USING GIN (required_skills, preferred_skills);
CREATE INDEX idx_jobs_search ON jobs USING GIN (search_vector);
CREATE INDEX idx_jobs_external_id ON jobs(source_platform, external_id);

-- Prevent duplicate jobs from same source
CREATE UNIQUE INDEX idx_unique_job_source ON jobs(source_platform, external_id);
```

**Key Features**:
- Full-text search with tsvector
- Deduplication via unique source URL
- ML quality scoring for ranking
- Comprehensive job metadata

---

### 6. `applications` Table
**Purpose**: Track job applications and their status.

```sql
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- References
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    resume_id UUID REFERENCES resumes(id) ON DELETE SET NULL,
    
    -- Application Details
    status VARCHAR(50) DEFAULT 'pending',
    -- Status values:
    -- 'pending': Queued for application
    -- 'in_progress': Currently being applied
    -- 'applied': Successfully submitted
    -- 'failed': Application failed
    -- 'rejected': Received rejection
    -- 'interview_requested': Interview invitation
    -- 'offer': Job offer received
    -- 'accepted': Offer accepted
    -- 'declined': User declined to apply or offer
    -- 'withdrawn': User withdrew application
    
    application_method VARCHAR(20), -- 'auto', 'manual', 'easy_apply'
    
    -- Custom Content
    cover_letter TEXT,
    custom_responses JSONB, -- Store answers to application questions
    -- Example: {"why_join": "I'm passionate about...", "salary_expectation": "120000"}
    
    -- Automation Details
    automation_attempts INTEGER DEFAULT 0,
    automation_logs JSONB DEFAULT '[]'::jsonb,
    -- Example: [
    --   {"timestamp": "2024-01-15T10:30:00Z", "action": "fill_name", "status": "success"},
    --   {"timestamp": "2024-01-15T10:30:05Z", "action": "upload_resume", "status": "success"}
    -- ]
    
    last_error TEXT,
    screenshot_url VARCHAR(1000), -- Screenshot of application for debugging
    
    -- External Tracking
    confirmation_number VARCHAR(255),
    external_application_id VARCHAR(255),
    
    -- Communication
    last_contact_date DATE,
    next_followup_date DATE,
    
    -- Metadata
    applied_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Prevent duplicate applications
    CONSTRAINT unique_user_job UNIQUE (user_id, job_id)
);

CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_job_id ON applications(job_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_applied_at ON applications(applied_at DESC);
CREATE INDEX idx_applications_created_at ON applications(created_at DESC);
CREATE INDEX idx_applications_followup ON applications(next_followup_date) WHERE next_followup_date IS NOT NULL;
```

**Key Features**:
- Detailed application lifecycle tracking
- Automation logs for debugging
- Screenshot capture for failures
- Duplicate prevention
- Custom responses storage

---

### 7. `application_events` Table
**Purpose**: Track all events in application lifecycle.

```sql
CREATE TABLE application_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    
    event_type VARCHAR(50) NOT NULL,
    -- 'status_change', 'email_received', 'automation_attempt', 'user_action', 'error'
    
    event_data JSONB,
    -- Store relevant event data
    -- Example for status_change:
    -- {"from": "pending", "to": "applied", "reason": "automated"}
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_app_events_application_id ON application_events(application_id);
CREATE INDEX idx_app_events_type ON application_events(event_type);
CREATE INDEX idx_app_events_created_at ON application_events(created_at DESC);
```

---

### 8. `oauth_tokens` Table
**Purpose**: Store OAuth tokens for third-party integrations.

```sql
CREATE TABLE oauth_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    provider VARCHAR(50) NOT NULL, -- 'google', 'linkedin', 'github'
    provider_user_id VARCHAR(255),
    
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    token_type VARCHAR(50) DEFAULT 'Bearer',
    
    scope TEXT, -- Permissions granted
    expires_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_provider_user UNIQUE (provider, provider_user_id)
);

CREATE INDEX idx_oauth_user_id ON oauth_tokens(user_id);
CREATE INDEX idx_oauth_provider ON oauth_tokens(provider);
```

---

### 9. `job_matches` Table
**Purpose**: Store calculated match scores between users and jobs.

```sql
CREATE TABLE job_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    
    -- Match Scores (0-100)
    overall_score INTEGER NOT NULL,
    skill_match_score INTEGER,
    experience_match_score INTEGER,
    location_match_score INTEGER,
    salary_match_score INTEGER,
    
    -- Breakdown
    matching_skills JSONB DEFAULT '[]'::jsonb,
    missing_skills JSONB DEFAULT '[]'::jsonb,
    
    match_reasons JSONB DEFAULT '[]'::jsonb,
    -- Example: ["Strong skill match: Python, React", "Location: Remote"]
    
    -- Metadata
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_recommended BOOLEAN DEFAULT FALSE,
    
    CONSTRAINT unique_user_job_match UNIQUE (user_id, job_id),
    CONSTRAINT valid_overall_score CHECK (overall_score >= 0 AND overall_score <= 100)
);

CREATE INDEX idx_job_matches_user_id ON job_matches(user_id);
CREATE INDEX idx_job_matches_job_id ON job_matches(job_id);
CREATE INDEX idx_job_matches_score ON job_matches(overall_score DESC);
CREATE INDEX idx_job_matches_recommended ON job_matches(is_recommended) WHERE is_recommended = TRUE;
```

---

### 10. `scheduled_jobs` Table
**Purpose**: Manage scheduled automation tasks.

```sql
CREATE TABLE scheduled_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    job_type VARCHAR(50) NOT NULL,
    -- 'job_discovery', 'auto_apply', 'followup_check'
    
    schedule_pattern VARCHAR(100), -- Cron expression: '0 9 * * *' (daily at 9am)
    
    is_active BOOLEAN DEFAULT TRUE,
    
    last_run_at TIMESTAMP WITH TIME ZONE,
    next_run_at TIMESTAMP WITH TIME ZONE,
    last_run_status VARCHAR(20), -- 'success', 'failed', 'partial'
    
    config JSONB DEFAULT '{}'::jsonb,
    -- Job-specific configuration
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_scheduled_jobs_user_id ON scheduled_jobs(user_id);
CREATE INDEX idx_scheduled_jobs_next_run ON scheduled_jobs(next_run_at) WHERE is_active = TRUE;
```

---

### 11. `audit_logs` Table
**Purpose**: Security and compliance audit trail.

```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    action VARCHAR(100) NOT NULL,
    -- 'login', 'logout', 'profile_update', 'resume_upload', 'application_submit', etc.
    
    resource_type VARCHAR(50), -- 'user', 'application', 'job', 'resume'
    resource_id UUID,
    
    ip_address INET,
    user_agent TEXT,
    
    old_values JSONB,
    new_values JSONB,
    
    status VARCHAR(20), -- 'success', 'failed'
    error_message TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
```

---

## Triggers and Functions

### 1. Update `updated_at` Timestamp

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_job_preferences_updated_at BEFORE UPDATE ON job_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 2. Create Audit Log on Application Status Change

```sql
CREATE OR REPLACE FUNCTION log_application_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO application_events (application_id, event_type, event_data)
        VALUES (
            NEW.id,
            'status_change',
            jsonb_build_object(
                'from', OLD.status,
                'to', NEW.status,
                'user_id', NEW.user_id
            )
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER application_status_change_trigger
AFTER UPDATE ON applications
FOR EACH ROW
EXECUTE FUNCTION log_application_status_change();
```

---

## Sample Queries

### 1. Get User Profile with Primary Resume
```sql
SELECT 
    u.email,
    p.*,
    r.file_url as resume_url,
    r.parsed_data
FROM users u
JOIN profiles p ON u.id = p.user_id
LEFT JOIN resumes r ON p.id = r.profile_id AND r.is_primary = TRUE
WHERE u.id = $1;
```

### 2. Find Matching Jobs for User
```sql
SELECT 
    j.*,
    jm.overall_score,
    jm.matching_skills,
    jm.missing_skills
FROM jobs j
JOIN job_matches jm ON j.id = jm.job_id
WHERE jm.user_id = $1
  AND j.is_active = TRUE
  AND jm.overall_score >= 70
ORDER BY jm.overall_score DESC, j.posted_date DESC
LIMIT 50;
```

### 3. Get Application Statistics
```sql
SELECT 
    COUNT(*) FILTER (WHERE status = 'applied') as total_applied,
    COUNT(*) FILTER (WHERE status = 'interview_requested') as interviews,
    COUNT(*) FILTER (WHERE status = 'offer') as offers,
    COUNT(*) FILTER (WHERE status = 'failed') as failed,
    AVG(CASE WHEN applied_at IS NOT NULL 
        THEN EXTRACT(EPOCH FROM (applied_at - created_at)) / 60 
        ELSE NULL END) as avg_apply_time_minutes
FROM applications
WHERE user_id = $1
  AND created_at >= NOW() - INTERVAL '30 days';
```

### 4. Full-Text Job Search
```sql
SELECT 
    j.*,
    ts_rank(j.search_vector, query) AS rank
FROM jobs j,
     to_tsquery('english', 'python & (senior | lead)') query
WHERE j.search_vector @@ query
  AND j.is_active = TRUE
ORDER BY rank DESC, j.posted_date DESC
LIMIT 20;
```

---

## Indexes Summary

**Total Indexes**: 45+

**Performance Considerations**:
- GIN indexes for JSONB columns (skills, preferences)
- Partial indexes for filtered queries (is_active, is_primary)
- Covering indexes for common queries
- B-tree indexes for timestamp-based sorting

**Estimated Storage** (for 100K users, 1M jobs):
- PostgreSQL: ~15-20 GB
- Indexes: ~8-10 GB
- Total: ~30 GB

---

**Last Updated**: 2026-01-29
**Version**: 1.0
