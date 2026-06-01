# AI Rural Career Copilot

A comprehensive SaaS platform empowering students from rural and tier-2/tier-3 areas to discover career paths, learn in-demand skills, find internships, improve communication, build resumes, and prepare for interviews.

## Features

### 🎯 Career Roadmap Generator
- Personalized 6-month career roadmap based on branch, year, skills, and interests
- Monthly milestones with actionable tasks
- Career recommendations with match scores
- Curated learning resources

### 📄 Resume Builder
- Professional resume templates (Modern, Classic, Minimal, Professional)
- ATS score checker to optimize your resume
- PDF export capability
- Sections: Personal Info, Education, Experience, Projects, Skills, Certifications

### 💼 Internship Finder
- Track internship opportunities
- Application status management (Saved → Applied → Under Review → Interview → Offered/Rejected)
- Search and filter capabilities
- Remote opportunity flagging

### 🎤 AI Interview Coach
- Practice mode and Mock interview mode
- Technical, behavioral, and HR questions
- Real-time answer scoring with keyword matching
- Session history with performance analytics

### 🗣️ Communication Skills Tracker
- Daily speaking, writing, and vocabulary challenges
- Response scoring and feedback
- Vocabulary builder with word tracking
- Progress analytics dashboard

### 🎓 Scholarship Explorer
- Search and filter scholarships
- Eligibility checker based on academics, income, branch, and year
- Government scholarship flagging
- Deadline tracking

### 👑 Admin Dashboard
- Platform analytics (users, resumes, interviews, internships)
- User management (activate/deactivate)
- Content management for scholarships

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Tailwind CSS + Vite |
| Backend | FastAPI (Python 3.12) |
| Database | PostgreSQL 16 |
| Auth | JWT (python-jose + passlib) |
| API Docs | Swagger UI / ReDoc |
| Deployment | Docker + Docker Compose |

## Project Structure

```
ai-rural-career-copilot/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes/         # API route handlers
│   │   │   │   ├── auth.py
│   │   │   │   ├── users.py
│   │   │   │   ├── resumes.py
│   │   │   │   ├── roadmaps.py
│   │   │   │   ├── internships.py
│   │   │   │   ├── interviews.py
│   │   │   │   ├── communication.py
│   │   │   │   ├── scholarships.py
│   │   │   │   └── admin.py
│   │   │   └── api.py          # Router aggregation
│   │   ├── core/
│   │   │   ├── config.py       # Settings & env vars
│   │   │   └── security.py     # Auth utilities
│   │   ├── models/             # SQLAlchemy ORM models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── database.py         # DB engine & session
│   │   └── main.py             # FastAPI app entry
│   ├── tests/                  # Pytest test suite
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/              # Route pages
│   │   ├── components/         # Shared components
│   │   ├── services/           # API client
│   │   ├── context/            # React context
│   │   ├── App.jsx             # App router
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Getting Started

### Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 16 (or Docker)

### Local Development

#### 1. Clone and setup environment
```bash
git clone <repo-url>
cd ai-rural-career-copilot
cp .env.example .env
# Edit .env with your configuration
```

#### 2. Backend Setup
```bash
cd backend
python -m venv venv
# Windows: .\venv\Scripts\activate
# Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

#### 4. Access the application
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs (Swagger): http://localhost:8000/docs
- API Docs (ReDoc): http://localhost:8000/redoc

### Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Database: localhost:5432

## Running Tests

```bash
cd backend
pytest -v
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/signup` | Create account |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/auth/me` | Get current user |
| PUT | `/api/v1/auth/profile` | Update profile |
| POST | `/api/v1/auth/forgot-password` | Request password reset |
| POST | `/api/v1/auth/reset-password` | Reset password |
| POST | `/api/v1/auth/change-password` | Change password |
| GET/POST | `/api/v1/resumes/` | CRUD resumes |
| POST | `/api/v1/resumes/{id}/ats-check` | Check ATS score |
| GET/POST | `/api/v1/roadmaps/` | List/generate roadmaps |
| GET/POST | `/api/v1/internships/` | CRUD internships |
| GET/POST | `/api/v1/internships/applications` | Manage applications |
| POST | `/api/v1/interviews/sessions` | Create interview session |
| GET | `/api/v1/interviews/sessions/{id}/questions` | Get questions |
| POST | `/api/v1/interviews/sessions/{id}/answer` | Submit answer |
| GET/POST | `/api/v1/communication/challenges` | Daily challenges |
| POST | `/api/v1/communication/vocabulary` | Vocabulary management |
| GET | `/api/v1/communication/analytics` | Communication analytics |
| GET | `/api/v1/scholarships/` | List/search scholarships |
| POST | `/api/v1/scholarships/check-eligibility` | Eligibility check |
| GET | `/api/v1/admin/dashboard` | Admin analytics |
| GET | `/api/v1/admin/users` | User management |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql+asyncpg://postgres:postgres@localhost:5432/rural_career_copilot` |
| `SECRET_KEY` | JWT signing key | `change-this-secret-key-in-production` |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry | `30` |
| `BACKEND_CORS_ORIGINS` | Allowed CORS origins | `http://localhost:5173,http://localhost:3000` |
| `ENVIRONMENT` | Runtime environment | `development` |
| `DEBUG` | Debug mode | `true` |

## License

MIT
