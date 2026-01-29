# JobAutoApply - Automated Job Finder and Auto-Applier Portal

## 🎯 Overview

JobAutoApply is a comprehensive web-based platform that automates job searching and application processes. It helps job seekers by:

- **Discovering** relevant job listings from multiple sources
- **Matching** jobs based on resume and preferences
- **Automating** application submissions with AI-powered cover letters
- **Tracking** all applications in a unified dashboard

## ✨ Core Features

### 1. User Management
- Secure authentication (JWT + OAuth with Google, LinkedIn, GitHub)
- Profile management with resume parsing
- Customizable job preferences

### 2. Job Discovery Engine
- Multi-source job aggregation (Indeed, LinkedIn, company sites)
- Smart filtering based on skills, experience, location
- ML-based job matching and ranking
- Deduplication of listings

### 3. Auto-Apply Automation
- Intelligent form detection and filling
- Resume auto-upload
- AI-generated custom cover letters
- Human-like interaction patterns
- CAPTCHA detection and manual fallback

### 4. AI-Powered Assistance
- GPT-4 powered cover letter generation
- Tailored responses to application questions
- NLP-based resume parsing
- Job description analysis

### 5. Application Tracking
- Real-time status updates
- Detailed application history
- Success rate analytics
- Failed attempt debugging

### 6. Smart Scheduling
- Automated daily/weekly job discovery
- Scheduled auto-apply runs
- Rate limiting and duplicate prevention

## 🏗️ Architecture

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│  Next.js        │◄────►│  FastAPI        │◄────►│  PostgreSQL     │
│  Frontend       │      │  Backend        │      │  Database       │
└─────────────────┘      └─────────────────┘      └─────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    │            │            │
            ┌───────▼──────┐ ┌──▼─────┐ ┌───▼──────┐
            │  Playwright  │ │ Redis  │ │   S3     │
            │  Automation  │ │ Cache  │ │ Storage  │
            └──────────────┘ └────────┘ └──────────┘
```

## 📚 Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI**: Tailwind CSS + shadcn/ui
- **State**: React Context + TanStack Query
- **Forms**: React Hook Form + Zod

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **Database**: PostgreSQL 15+
- **Cache/Queue**: Redis
- **ORM**: SQLAlchemy 2.0 (async)
- **Migrations**: Alembic

### Automation & AI
- **Browser**: Playwright
- **AI**: OpenAI GPT-4
- **Resume Parser**: spaCy + PyPDF2
- **Scheduler**: APScheduler

### Infrastructure
- **Storage**: AWS S3
- **Authentication**: JWT + OAuth 2.0
- **API Docs**: OpenAPI/Swagger
- **Testing**: pytest + Jest

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- AWS Account (for S3)
- OpenAI API Key

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Install Playwright browsers
playwright install chromium

# Install spaCy model
python -m spacy download en_core_web_sm

# Copy environment file
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
alembic upgrade head

# Start development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local
# Edit .env.local with your configuration

# Start development server
npm run dev
```

### Docker Setup (Optional)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📖 Documentation

- [Architecture Documentation](./ARCHITECTURE.md) - System design and data flow
- [Database Schema](./DATABASE_SCHEMA.md) - Complete database structure
- [API Endpoints](./API_ENDPOINTS.md) - REST API documentation
- [Automation Flow](./docs/AUTOMATION.md) - Auto-apply process details
- [Deployment Guide](./docs/DEPLOYMENT.md) - Production deployment

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt
- **JWT Tokens**: Short-lived access + refresh tokens
- **Rate Limiting**: Per-user and per-IP limits
- **CORS**: Configured origins only
- **Input Validation**: Pydantic schemas
- **SQL Injection**: Protected via SQLAlchemy ORM
- **XSS Protection**: Content Security Policy
- **Resume Encryption**: AES-256 for sensitive files

## ⚖️ Legal & Ethical Compliance

This platform is designed with ethics and legal compliance in mind:

- ✅ **Respects robots.txt** on all scraped sites
- ✅ **No CAPTCHA bypassing** - automation stops if detected
- ✅ **Rate limiting** to avoid overwhelming job platforms
- ✅ **Human-like delays** in automation
- ✅ **User consent** for all automation actions
- ✅ **Manual override** options available
- ✅ **GDPR compliant** data handling
- ✅ **Clear disclosure** of automation behavior

### Important Disclaimers

⚠️ **Users are responsible for**:
- Ensuring compliance with job platform Terms of Service
- Verifying information submitted in applications
- Not submitting false or misleading information
- Understanding platform-specific application rules

⚠️ **This tool does NOT**:
- Guarantee job application success
- Bypass security measures (CAPTCHA, etc.)
- Violate platform Terms of Service
- Submit applications without user knowledge

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest tests/ -v --cov=app
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:e2e
```

## 📊 Monitoring & Logging

- **Application Logs**: Structured JSON logging
- **Error Tracking**: Sentry integration
- **Metrics**: Prometheus + Grafana
- **Audit Trail**: Complete action logging

## 🛠️ Development

### Backend Development

```bash
# Format code
black app/

# Lint code
flake8 app/

# Type check
mypy app/

# Run tests
pytest
```

### Frontend Development

```bash
# Lint code
npm run lint

# Type check
npm run type-check

# Format code
npm run format

# Build for production
npm run build
```

## 📦 Project Structure

```
jobauto/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # API endpoints
│   │   ├── core/            # Core utilities
│   │   ├── models/          # Database models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── services/        # Business logic
│   │   └── utils/           # Helper functions
│   ├── tests/               # Backend tests
│   ├── alembic/             # Database migrations
│   └── requirements.txt
├── frontend/
│   ├── app/                 # Next.js app directory
│   ├── components/          # React components
│   ├── lib/                 # Utilities
│   ├── public/              # Static assets
│   └── package.json
├── docs/                    # Additional documentation
├── ARCHITECTURE.md
├── DATABASE_SCHEMA.md
├── API_ENDPOINTS.md
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/jobauto
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-secret-key-min-32-chars
OPENAI_API_KEY=sk-...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=jobauto-resumes
SENDGRID_API_KEY=SG...
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
```

## 🐛 Known Issues & Limitations

1. **Platform Limitations**:
   - LinkedIn has strict automation detection
   - Some platforms require manual CAPTCHA solving
   - Not all job boards support programmatic access

2. **Performance**:
   - Large resume files (>5MB) may slow parsing
   - Concurrent auto-apply limited to prevent detection
   - Job discovery can take 5-10 minutes for multiple sources

3. **Browser Compatibility**:
   - Playwright requires Chromium browser installation
   - Headless mode may not work on all platforms

## 🔮 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Chrome extension for quick apply
- [ ] Video resume support
- [ ] Interview scheduling automation
- [ ] Salary negotiation AI assistant
- [ ] Multi-language support (i18n)
- [ ] Advanced analytics with ML predictions
- [ ] Integration with LinkedIn messaging
- [ ] Resume A/B testing
- [ ] Job alert push notifications

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Engineering Team** - Full-stack development, AI integration, automation

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- FastAPI for excellent async framework
- Next.js for modern React framework
- Playwright for reliable browser automation
- All open-source contributors

## 📞 Support

For issues, questions, or contributions:
- Create an issue on GitHub
- Email: support@jobauto.com
- Documentation: https://docs.jobauto.com

## ⚠️ Disclaimer

This software is provided "as is" without warranty of any kind. Users are solely responsible for ensuring their use of this software complies with all applicable laws and third-party terms of service. The authors assume no liability for any consequences resulting from the use of this software.

---

**Built with ❤️ for job seekers everywhere**

**Last Updated**: 2026-01-29
**Version**: 1.0.0
