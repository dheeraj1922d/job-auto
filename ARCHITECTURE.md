# Job Auto-Apply Portal - System Architecture

## 1. HIGH-LEVEL ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌────────────────────────────────────────────────────────┐     │
│  │          Next.js Frontend (React + TypeScript)          │     │
│  │  - Authentication UI    - Job Dashboard                 │     │
│  │  - Profile Management   - Application History           │     │
│  │  - Resume Upload        - Job Preferences               │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
                              ↕ HTTPS/REST API
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY LAYER                           │
│  ┌────────────────────────────────────────────────────────┐     │
│  │              Nginx / API Gateway                        │     │
│  │  - Rate Limiting    - Request Validation               │     │
│  │  - Load Balancing   - SSL Termination                  │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND SERVICES LAYER                        │
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │  Auth Service    │  │  User Service    │  │  Job Service │  │
│  │  - JWT Auth      │  │  - Profile CRUD  │  │  - Discovery │  │
│  │  - OAuth 2.0     │  │  - Resume Parse  │  │  - Filtering │  │
│  │  - Session Mgmt  │  │  - Preferences   │  │  - Ranking   │  │
│  └──────────────────┘  └──────────────────┘  └──────────────┘  │
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │  Apply Service   │  │  AI Service      │  │  Scheduler   │  │
│  │  - Auto-Apply    │  │  - Cover Letter  │  │  - Job Queue │  │
│  │  - Form Fill     │  │  - Tailor Resp   │  │  - Cron Jobs │  │
│  │  - Status Track  │  │  - NLP Parsing   │  │  - Retry     │  │
│  └──────────────────┘  └──────────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                      AUTOMATION LAYER                            │
│  ┌────────────────────────────────────────────────────────┐     │
│  │           Playwright/Selenium Cluster                   │     │
│  │  - Browser Instances  - Form Automation                │     │
│  │  - Proxy Support      - Error Handling                 │     │
│  │  - Screenshot Capture - Human-like Delays              │     │
│  └────────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │   PostgreSQL     │  │      Redis       │  │  S3/Blob     │  │
│  │  - User Data     │  │  - Sessions      │  │  - Resumes   │  │
│  │  - Job Listings  │  │  - Job Queue     │  │  - Logs      │  │
│  │  - Applications  │  │  - Rate Limit    │  │  - Assets    │  │
│  └──────────────────┘  └──────────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │  Job Boards API  │  │  OpenAI API      │  │  Email/SMS   │  │
│  │  - Indeed        │  │  - GPT-4         │  │  - SendGrid  │  │
│  │  - LinkedIn      │  │  - Embeddings    │  │  - Twilio    │  │
│  │  - Company Sites │  │  - Fine-tuning   │  │  - Notify    │  │
│  └──────────────────┘  └──────────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## 2. DATA FLOW ARCHITECTURE

### Flow 1: User Registration & Profile Setup
```
User → Register → Auth Service → Create User → Database
                                               ↓
User → Upload Resume → Resume Parser → Extract Data → Profile Auto-Fill
                                                      ↓
User → Edit Profile → Save Preferences → Database → Complete
```

### Flow 2: Job Discovery
```
Scheduler → Trigger Job Discovery → Job Service
                                      ↓
                          Query Multiple Sources (Parallel)
                          - API Calls (Indeed, etc.)
                          - Web Scraping (Company sites)
                          - RSS Feeds
                                      ↓
                          Raw Jobs → Deduplicate → Filter by Preferences
                                                   ↓
                          Rank by Relevance (AI Scoring)
                                                   ↓
                          Store in Database → Notify User
```

### Flow 3: Auto-Apply Process
```
User → Start Application → Apply Service
                              ↓
                    Fetch Eligible Jobs → For Each Job:
                              ↓
                    Check Application Status (not applied)
                              ↓
                    Load Job Application Page (Playwright)
                              ↓
                    Detect Form Fields → Classify Field Types
                              ↓
                    Generate Content (AI Service):
                    - Cover Letter
                    - Short Answers
                              ↓
                    Fill Form Fields:
                    - Personal Info (from profile)
                    - Upload Resume
                    - Paste Cover Letter
                    - Answer Questions
                              ↓
                    Validate Form → Handle Errors
                              ↓
                    Submit Application → Capture Confirmation
                              ↓
                    Update Application Status → Log Result
                              ↓
                    Next Job (with rate limiting)
```

### Flow 4: Application Tracking
```
User → View Dashboard → Query Application Status
                              ↓
                    Aggregate Data:
                    - Total Jobs Found
                    - Total Applied
                    - Success Rate
                    - Failed Attempts with Reasons
                              ↓
                    Display Timeline & Analytics
```

## 3. COMPONENT ARCHITECTURE

### 3.1 Frontend Architecture (Next.js)
```
pages/
├── auth/
│   ├── login.tsx
│   ├── register.tsx
│   └── callback.tsx (OAuth)
├── dashboard/
│   ├── index.tsx (Main Dashboard)
│   ├── profile.tsx
│   ├── preferences.tsx
│   └── applications.tsx
├── jobs/
│   ├── discover.tsx
│   └── [jobId].tsx
└── api/ (Next.js API routes - proxy)
    ├── auth/[...nextauth].ts
    └── proxy/[...path].ts

components/
├── auth/
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   └── OAuthButtons.tsx
├── profile/
│   ├── ResumeUpload.tsx
│   ├── ProfileEditor.tsx
│   └── PreferencesForm.tsx
├── dashboard/
│   ├── StatsCards.tsx
│   ├── JobsTable.tsx
│   ├── ApplicationTimeline.tsx
│   └── AutoApplyControls.tsx
├── jobs/
│   ├── JobCard.tsx
│   ├── JobFilters.tsx
│   └── JobDetails.tsx
└── common/
    ├── Layout.tsx
    ├── Navbar.tsx
    └── Footer.tsx

lib/
├── api-client.ts (Axios wrapper)
├── auth-context.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useJobs.ts
│   └── useApplications.ts
└── utils/
    ├── validators.ts
    └── formatters.ts
```

### 3.2 Backend Architecture (FastAPI/Python)
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py (FastAPI app)
│   ├── config.py (Settings)
│   ├── database.py (DB connection)
│   │
│   ├── api/
│   │   ├── v1/
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── jobs.py
│   │   │   ├── applications.py
│   │   │   └── scheduler.py
│   │   └── dependencies.py
│   │
│   ├── models/
│   │   ├── user.py
│   │   ├── job.py
│   │   ├── application.py
│   │   └── preference.py
│   │
│   ├── schemas/
│   │   ├── user.py (Pydantic schemas)
│   │   ├── job.py
│   │   └── application.py
│   │
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── resume_parser.py
│   │   ├── job_discovery/
│   │   │   ├── __init__.py
│   │   │   ├── base_scraper.py
│   │   │   ├── indeed_scraper.py
│   │   │   ├── linkedin_scraper.py
│   │   │   └── company_scraper.py
│   │   ├── job_matcher.py
│   │   ├── auto_apply/
│   │   │   ├── __init__.py
│   │   │   ├── playwright_engine.py
│   │   │   ├── form_detector.py
│   │   │   └── field_filler.py
│   │   ├── ai_service.py
│   │   └── scheduler_service.py
│   │
│   ├── core/
│   │   ├── security.py (JWT, password hashing)
│   │   ├── middleware.py (Rate limiting)
│   │   └── logging.py
│   │
│   └── utils/
│       ├── file_handler.py
│       ├── validators.py
│       └── helpers.py
│
├── tests/
│   ├── test_auth.py
│   ├── test_jobs.py
│   └── test_auto_apply.py
│
├── alembic/ (DB migrations)
│   ├── versions/
│   └── env.py
│
├── requirements.txt
└── Dockerfile
```

## 4. SECURITY ARCHITECTURE

### 4.1 Authentication & Authorization
```
┌─────────────────────────────────────────────────────────┐
│                   Authentication Flow                    │
│                                                          │
│  User Credentials → Hash Password (bcrypt)              │
│       ↓                                                  │
│  Verify → Generate JWT (access + refresh tokens)        │
│       ↓                                                  │
│  Store Session (Redis) → Return Tokens                  │
│       ↓                                                  │
│  Subsequent Requests → Verify JWT → Extract User ID     │
│       ↓                                                  │
│  Check Permissions → Allow/Deny Access                  │
└─────────────────────────────────────────────────────────┘
```

### 4.2 Data Security
- **Encryption at Rest**: AES-256 for resumes and sensitive data
- **Encryption in Transit**: TLS 1.3 for all communications
- **Password Hashing**: bcrypt with salt rounds = 12
- **API Keys**: Stored in environment variables, never in code
- **File Storage**: Presigned URLs for S3, time-limited access

### 4.3 Rate Limiting Strategy
```
Level 1: API Gateway (Nginx)
- 100 requests/minute per IP

Level 2: Application (Middleware)
- 50 requests/minute per user

Level 3: Automation Engine
- 1 job application / 10 seconds
- Max 20 applications/hour per user
- Random delays (2-5 seconds) between actions
```

## 5. SCALABILITY DESIGN

### 5.1 Horizontal Scaling
```
Load Balancer
    ↓
┌─────────┬─────────┬─────────┐
│ API-1   │ API-2   │ API-3   │ (Stateless)
└─────────┴─────────┴─────────┘
    ↓
┌─────────┬─────────┬─────────┐
│Worker-1 │Worker-2 │Worker-3 │ (Auto-apply workers)
└─────────┴─────────┴─────────┘
    ↓
Database Cluster (Primary + Read Replicas)
```

### 5.2 Job Queue Architecture
```
User Request → API → Redis Queue (Bull/Celery)
                           ↓
                    Worker Pool (3-10 workers)
                           ↓
                    Process Jobs Concurrently
                           ↓
                    Update Status in DB
```

## 6. ERROR HANDLING & RESILIENCE

### 6.1 Retry Strategy
```
Application Attempt
    ↓
  Success? → Log & Continue
    ↓ No
  Transient Error? (timeout, 503)
    ↓ Yes
  Retry (3 attempts, exponential backoff)
    ↓
  Still Failing? → Mark as Failed → Notify User
```

### 6.2 Circuit Breaker Pattern
```
Monitor External API (Indeed, LinkedIn)
    ↓
  Failure Rate > 50% over 1 minute?
    ↓ Yes
  Open Circuit → Skip API for 5 minutes
    ↓
  Half-Open → Test with 1 request
    ↓
  Success? → Close Circuit → Resume
```

## 7. MONITORING & OBSERVABILITY

### 7.1 Logging Strategy
```
Application Logs → Structured JSON → Elasticsearch
    - Request/Response logs
    - Error logs with stack traces
    - Automation action logs

Metrics → Prometheus → Grafana
    - Request latency
    - Success/failure rates
    - Queue depth
    - Resource utilization

Alerts → PagerDuty / Slack
    - High error rate
    - Queue backup
    - Service downtime
```

### 7.2 Audit Trail
Every action logged with:
- User ID
- Action type
- Timestamp
- IP address
- User agent
- Result (success/failure)
- Details (job ID, company name, etc.)

## 8. COMPLIANCE & ETHICS

### 8.1 Terms of Service Compliance
- **Respect robots.txt**: Check before scraping any website
- **API Rate Limits**: Never exceed documented limits
- **No CAPTCHA Bypassing**: Stop automation if CAPTCHA detected
- **User Consent**: Clear disclosure of automation behavior
- **Manual Override**: Allow users to disable auto-apply for specific platforms

### 8.2 Data Privacy (GDPR/CCPA)
- **User Consent**: Explicit opt-in for data processing
- **Data Minimization**: Only collect necessary data
- **Right to Delete**: Implement account deletion
- **Data Portability**: Export user data in JSON
- **Breach Notification**: Alert users within 72 hours

## 9. DEPLOYMENT ARCHITECTURE

### 9.1 Production Environment
```
┌─────────────────────────────────────────┐
│            CloudFlare CDN               │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         AWS ALB / Load Balancer         │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│     ECS/EKS Cluster (Containerized)     │
│  ┌─────────┬─────────┬──────────┐      │
│  │Frontend │ Backend │ Workers  │      │
│  │(Next.js)│(FastAPI)│(Playwright)     │
│  └─────────┴─────────┴──────────┘      │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────┬───────────────────────┐
│   RDS (Postgres)│   ElastiCache (Redis) │
│   S3 (Resumes)  │   CloudWatch (Logs)   │
└─────────────────┴───────────────────────┘
```

### 9.2 CI/CD Pipeline
```
GitHub → GitHub Actions
    ↓
  Run Tests (pytest, jest)
    ↓
  Build Docker Images
    ↓
  Push to ECR/Docker Hub
    ↓
  Deploy to Staging
    ↓
  Automated E2E Tests
    ↓
  Manual Approval
    ↓
  Deploy to Production (Blue-Green)
    ↓
  Health Check → Rollback if Failed
```

## 10. EDGE CASES & FAILURE HANDLING

### 10.1 Application Scenarios

| Scenario | Detection | Handling |
|----------|-----------|----------|
| CAPTCHA appears | Look for CAPTCHA elements | Stop, mark as "requires_manual", notify user |
| Form validation fails | Check for error messages | Retry with corrected data, max 2 attempts |
| Redirect to external site | Monitor URL changes | Mark as "redirect_apply", save URL for user |
| Session expires | HTTP 401/403 | Re-authenticate, retry once |
| Network timeout | Request timeout > 30s | Retry with exponential backoff (3 attempts) |
| Duplicate application | Check DB before apply | Skip, log as "already_applied" |
| Rate limit hit | HTTP 429 | Wait for retry-after header duration |
| File upload fails | Check upload status | Retry with different format (PDF→DOCX) |
| Required field missing | Parse form, match to profile | Prompt user for missing data |

### 10.2 Data Quality Issues

| Issue | Detection | Resolution |
|-------|-----------|-----------|
| Resume parsing failed | Low confidence score < 0.7 | Fallback to manual entry, flag for review |
| Job description too short | Character count < 50 | Skip job, mark as "insufficient_data" |
| Invalid email format | Regex validation | Use user's primary email as fallback |
| Missing skills in profile | No skills extracted | Prompt user to add manually |
| Corrupted resume file | PDF parsing error | Request re-upload, support DOCX |

## 11. TECHNOLOGY CHOICES RATIONALE

| Component | Technology | Justification |
|-----------|------------|---------------|
| Frontend | Next.js 14 (App Router) | SSR for SEO, API routes, TypeScript support, great DX |
| Backend API | FastAPI (Python) | Async support, auto-docs, Pydantic validation, fast |
| Automation | Playwright | Cross-browser, modern API, debugging tools, screenshot |
| Database | PostgreSQL | ACID compliance, JSON support, full-text search |
| Cache/Queue | Redis | High performance, pub/sub, TTL support |
| File Storage | AWS S3 | Scalable, secure, presigned URLs |
| Auth | JWT + OAuth2 | Stateless, industry standard, flexible |
| AI/NLP | OpenAI GPT-4 | High-quality text generation, reliable API |
| Resume Parser | spaCy + PyPDF2 | Open-source, customizable, privacy-friendly |
| Scheduler | APScheduler | Python-native, cron support, persistent jobs |

---

## 12. FUTURE ENHANCEMENTS

1. **Multi-language Support**: i18n for global job markets
2. **Mobile App**: React Native for iOS/Android
3. **Chrome Extension**: Apply directly from job listings
4. **Interview Scheduler**: Auto-schedule interviews via calendar API
5. **Salary Negotiation AI**: Suggest salary ranges based on market data
6. **Video Resume**: Support video introduction uploads
7. **Network Recommendations**: Suggest connections on LinkedIn
8. **Application Analytics**: ML-based success prediction
9. **Job Alert Notifications**: Push/email/SMS for new matching jobs
10. **A/B Testing**: Test different resume/cover letter versions

---

**Last Updated**: 2026-01-29
**Version**: 1.0
**Author**: Senior Full-Stack Engineering Team
