# 🦅 Career Guidance Platform

An AI-powered career guidance and skill development platform with gamified learning features, interactive tests, and personalized recommendations.

## 🚀 Features

### Core Features
- **AI-Powered Career Guidance** - Personalized career path recommendations
- **Interactive Tests** - Coding, communication, technical & non-technical assessments
- **Gamified Learning** - Experience points, levels, streaks, and achievements
- **Opportunity Hub** - Job, internship, and hackathon aggregator
- **Progress Tracking** - Visual progress indicators and skill development tracking
- **AI Chatbot** - Mentorship and guidance through natural language processing

### Technical Features
- **Modern Tech Stack** - React + Node.js + PostgreSQL + MongoDB
- **AI/ML Integration** - OpenAI GPT for recommendations and test generation
- **Real-time Updates** - WebSocket integration for live progress updates
- **Responsive Design** - Mobile-first approach with TailwindCSS
- **Security** - JWT authentication, OAuth, rate limiting, and data encryption
- **Scalable Architecture** - Docker containerization with Kubernetes support

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **TailwindCSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Zustand** - State management

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **PostgreSQL** - Primary database (structured data)
- **MongoDB** - Document database (dynamic data)
- **Redis** - Caching and session storage
- **Sequelize** - PostgreSQL ORM
- **Mongoose** - MongoDB ODM

### AI/ML
- **OpenAI GPT** - Natural language processing
- **Natural.js** - Text processing and analysis
- **Custom Algorithms** - Recommendation systems and adaptive testing

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy and load balancing
- **JWT** - Authentication
- **OAuth 2.0** - Social login integration

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Docker** and **Docker Compose**
- **PostgreSQL** (if running locally)
- **MongoDB** (if running locally)
- **Redis** (if running locally)

## 🚀 Quick Start

### Option 1: Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd career-guidance-app
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Start the application**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/api/health

### Option 2: Local Development

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd career-guidance-app
   npm run install-all
   ```

2. **Set up databases**
   ```bash
   # Start PostgreSQL, MongoDB, and Redis
   # Update .env with your database credentials
   ```

3. **Run database migrations**
   ```bash
   npm run migrate
   ```

4. **Start development servers**
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Application
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# Databases
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=career_guidance
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
MONGODB_URI=mongodb://localhost:27017/career_guidance
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
SESSION_SECRET=your-super-secret-session-key

# AI Services
OPENAI_API_KEY=your-openai-api-key

# OAuth (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
```

### Database Setup

The application uses two databases:

1. **PostgreSQL** - For structured data (users, progress, tests)
2. **MongoDB** - For dynamic data (opportunities, recommendations)

Tables and collections are created automatically on first run.

## 📁 Project Structure

```
career-guidance-app/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── utils/          # Utility functions
│   └── package.json
├── server/                 # Node.js backend
│   ├── config/             # Configuration files
│   ├── middleware/         # Express middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   └── index.js            # Server entry point
├── docker-compose.yml      # Docker orchestration
├── Dockerfile.backend      # Backend Dockerfile
├── Dockerfile.frontend     # Frontend Dockerfile
└── README.md
```

## 🎯 Key Features Explained

### 1. Gamified Learning System
- **Experience Points**: Earn XP by completing tests and activities
- **Leveling System**: Progress through levels with increasing difficulty
- **Streaks**: Maintain daily learning streaks for bonus rewards
- **Achievements**: Unlock badges and achievements for milestones
- **Eagle Mascot**: Motivational companion that celebrates progress

### 2. AI-Powered Recommendations
- **Career Path Analysis**: Personalized career recommendations based on skills and interests
- **Skill Gap Analysis**: Identify skills needed for target careers
- **Opportunity Matching**: Match users with relevant jobs and internships
- **Adaptive Testing**: Generate tests based on user performance and skill level

### 3. Interactive Testing System
- **Multiple Categories**: Coding, communication, technical, non-technical
- **Difficulty Levels**: Beginner to expert with adaptive progression
- **Real-time Feedback**: Immediate scoring and detailed explanations
- **Progress Tracking**: Monitor improvement over time

### 4. Opportunity Hub
- **Job Aggregation**: Collect opportunities from multiple sources
- **Smart Filtering**: Filter by skills, location, experience level
- **Application Tracking**: Track application status and follow-ups
- **Recommendations**: AI-powered opportunity matching

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **OAuth Integration**: Google and GitHub login support
- **Rate Limiting**: Prevent abuse with request rate limiting
- **Input Validation**: Comprehensive input sanitization
- **CORS Protection**: Configured cross-origin resource sharing
- **Helmet Security**: Security headers and protection middleware

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Test Endpoints
- `GET /api/tests` - Get available tests
- `POST /api/tests/:id/start` - Start a test
- `POST /api/tests/:id/submit` - Submit test answers
- `GET /api/tests/:id/results` - Get test results

### Progress Endpoints
- `GET /api/progress` - Get user progress
- `POST /api/progress/update` - Update progress
- `GET /api/progress/achievements` - Get achievements

### AI Endpoints
- `GET /api/ai/recommendations` - Get personalized recommendations
- `POST /api/ai/chat` - AI chatbot interaction
- `GET /api/ai/career-paths` - Get career path suggestions

## 🚀 Deployment

### Production Deployment

1. **Set up production environment**
   ```bash
   NODE_ENV=production
   # Update all environment variables for production
   ```

2. **Build and deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Set up SSL certificates**
   ```bash
   # Configure Nginx with SSL certificates
   # Update environment variables for HTTPS
   ```

### Cloud Deployment

The application is designed to be deployed on:
- **AWS** - Using ECS, RDS, and ElastiCache
- **Google Cloud** - Using GKE, Cloud SQL, and Memorystore
- **Azure** - Using AKS, Azure Database, and Redis Cache

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation in the `/docs` folder

## 🔮 Roadmap

### Phase 1 (Current)
- ✅ Core authentication and user management
- ✅ Basic test system
- ✅ Progress tracking
- ✅ AI recommendations

### Phase 2 (Next)
- 🔄 Advanced AI chatbot
- 🔄 Social features and networking
- 🔄 Mobile app development
- 🔄 Advanced analytics

### Phase 3 (Future)
- 📋 VR/AR learning experiences
- 📋 Blockchain credential verification
- 📋 Advanced ML models
- 📋 Global marketplace integration

---

**Built with ❤️ for the future of career development** 