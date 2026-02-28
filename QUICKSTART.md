# Quick Start Guide

## Installation & Setup

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

### Step 2: Configure Environment

**Backend** (`backend/.env`):
```
MONGO_URI=mongodb://localhost:27017/notes-to-quiz
JWT_SECRET=dev_secret_key_123
PORT=5000
NODE_ENV=development
```

**Frontend** (`frontend/.env`):
```
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 3: Start Services

**Start MongoDB** (if local):
```bash
mongod
# Or use MongoDB Atlas connection string
```

**Terminal 1 - Backend**:
```bash
cd backend
npm run dev
```
✓ Server running on http://localhost:5000

**Terminal 2 - Frontend**:
```bash
cd frontend
npm start
```
✓ App running on http://localhost:3000

### Step 4: Load Demo Data (Optional)

```bash
cd backend
npm run seed
```

Demo users will be created. Login with:
- Email: `alex@example.com`
- Password: `password123`

## Project Walkthrough

### 1. Authentication Flow
1. User registers → Password hashed with Bcrypt
2. JWT token generated and stored in localStorage
3. Token added to all API requests via interceptor
4. Protected routes require valid token

### 2. Quiz Creation Flow
1. Upload notes (.txt, .md) or paste text
2. Mock AI extracts keywords and generates questions
3. Each question has 4 multiple-choice options
4. Quiz saved to database with creator info

### 3. Quiz Submission Flow
1. User selects answers and clicks Submit
2. Backend calculates score (10 pts per correct)
3. Quiz attempt recorded with user ID
4. User's total points and stats updated
5. Results displayed immediately

### 4. Leaderboard Rankings
1. Users ranked by total points (descending)
2. Tiebreaker: quizzes completed
3. Rankings updated in real-time
4. Personal rank shown on dashboard

## API Testing with curl

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@test.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
```

### Generate Quiz
```bash
curl -X POST http://localhost:5000/api/quizzes/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title":"My Quiz",
    "description":"Test quiz",
    "notes":"Machine learning is...",
    "numQuestions":5
  }'
```

### Get Leaderboard
```bash
curl http://localhost:5000/api/leaderboard?limit=10&page=1
```

## Extending the Project

### Adding PDF Upload Support
1. Install: `npm install pdf-parse`
2. Update `backend/routes/notes.js`
3. Parse PDF in upload handler
4. Extract text and return

### Real AI Integration
Replace `quizGenerator.js` content with OpenAI:
```javascript
const OpenAI = require('openai');
// Generate questions using API instead of keywords
```

### Adding Database Validation
Mongoose handles this - add validators to schemas:
```javascript
username: {
  type: String,
  required: true,
  minlength: 3,
  maxlength: 20
}
```

### Styling Customization
- Tailwind config: `frontend/tailwind.config.js`
- Custom CSS: `frontend/src/index.css`
- Component styles: Inline in JSX components

## Key Components Reference

| Component | Purpose | Route |
|-----------|---------|-------|
| `Login.js` | User authentication | `/login` |
| `Register.js` | New user signup | `/register` |
| `Dashboard.js` | Main hub (stats, quizzes) | `/dashboard` |
| `NotesUpload.js` | File/text upload | Embedded in Dashboard |
| `QuizGenerator.js` | Generate from notes | Embedded in Dashboard |
| `QuizTaker.js` | Take quiz with timer | Embedded in Dashboard |
| `Leaderboard.js` | View rankings | `/leaderboard` |

## Database Schema

### User
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  totalPoints: Number,
  quizzesCompleted: Number,
  createdAt: Date
}
```

### Quiz
```javascript
{
  title: String,
  description: String,
  creator: ObjectId (User),
  questions: [{
    question: String,
    options: [String],
    correctAnswer: Number,
    explanation: String
  }],
  timeLimit: Number,
  totalAttempts: Number,
  createdAt: Date
}
```

### QuizAttempt
```javascript
{
  user: ObjectId (User),
  quiz: ObjectId (Quiz),
  answers: [{
    selectedAnswer: Number,
    isCorrect: Boolean
  }],
  score: Number,
  percentageScore: Number,
  timeTaken: Number,
  createdAt: Date
}
```

## Troubleshooting

**Q: CORS errors when calling API**
- Check API_URL in frontend/.env
- Verify backend is running
- Check backend CORS settings

**Q: Login not working**
- Verify JWT_SECRET is same in .env
- Check MongoDB connection
- Look for error in backend console

**Q: Quiz not generating questions**
- Check notes length > 50 chars
- Verify quizGenerator.js is imported
- Check console for errors

**Q: Leaderboard empty**
- Run `npm run seed` to add demo data
- Or complete quiz attempts to earn points

## Performance Tips

- Use MongoDB indexes on frequently queried fields
- Add caching layer (Redis) for leaderboard
- Optimize image sizes
- Use lazy loading for components
- Minify CSS/JS in production

---

For detailed documentation, see README.md
