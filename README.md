# Notes to Quiz - Fullstack Application

A modern web application that converts study notes into AI-generated multiple-choice quizzes. Users can upload notes, take quizzes, earn points, and compete on a global leaderboard.

## Features

✨ **User Authentication**
- Register with username, email, and password (JWT-based)
- Secure login/logout
- Token-based API protection

📝 **Notes Upload**
- Upload text (.txt) or markdown (.md) files
- Paste notes directly (min 50 characters)
- Automatic content extraction

🤖 **AI Quiz Generation**
- Mock AI converts notes into multiple-choice questions
- Customizable number of questions (3-10)
- Automatic question/answer generation from keywords

🎯 **Quiz Taking**
- Interactive MCQ interface
- Real-time timer (customizable per quiz)
- Progress tracking and navigation
- Immediate scoring

📊 **Personal Dashboard**
- View past quiz attempts and scores
- Track total points and quizzes completed
- Quick stats and recent activity

🏆 **Global Leaderboard**
- Real-time rankings by total points
- User statistics and join dates
- Pagination support
- Personal rank tracking

📱 **Responsive Design**
- Mobile-first with Tailwind CSS
- Works on desktop, tablet, and phone
- Clean, modern UI

## Tech Stack

### Frontend
- **React 18** - UI library
- **React Router v6** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing

## Project Structure

```
notes-to-quiz/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.js
│   │   │   │   └── Register.js
│   │   │   ├── Dashboard/
│   │   │   │   └── Dashboard.js
│   │   │   ├── NotesUpload/
│   │   │   │   ├── NotesUpload.js
│   │   │   │   └── QuizGenerator.js
│   │   │   ├── QuizTaker/
│   │   │   │   └── QuizTaker.js
│   │   │   └── Leaderboard/
│   │   │       └── Leaderboard.js
│   │   ├── services/
│   │   │   └── api.js (API client)
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── .env
│   └── tailwind.config.js
│
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Quiz.js
│   │   └── QuizAttempt.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── notes.js
│   │   ├── quizzes.js
│   │   └── leaderboard.js
│   ├── middleware/
│   │   └── auth.js
│   ├── utils/
│   │   └── quizGenerator.js
│   ├── server.js
│   ├── seedData.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v14+)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

#### 1. Clone and Setup

```bash
cd notes-to-quiz

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

#### 2. Configure Environment Variables

**Backend (.backend/.env)**
```env
MONGO_URI=mongodb://localhost:27017/notes-to-quiz
JWT_SECRET=your_super_secret_jwt_key_change_in_production
PORT=5000
NODE_ENV=development
```

**Frontend (.frontend/.env)**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

#### 3. Seed Demo Data (Optional)

```bash
cd backend
npm run seed
```

This creates 3 demo users:
- **alex_learning** (alex@example.com)
- **quiz_master** (quiz@example.com)
- **study_buddy** (study@example.com)

All passwords: `password123`

### Running the Application

#### Terminal 1 - Backend Server

```bash
cd backend
npm run dev    # Uses nodemon for auto-reload
```

Server will start on `http://localhost:5000`

#### Terminal 2 - Frontend Development Server

```bash
cd frontend
npm start
```

App will open on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Notes
- `POST /api/notes/upload` - Upload notes file

### Quizzes
- `POST /api/quizzes/generate` - Generate quiz from notes
- `GET /api/quizzes` - Get all public quizzes
- `GET /api/quizzes/:id` - Get specific quiz
- `POST /api/quizzes/:id/submit` - Submit quiz answers

### Leaderboard
- `GET /api/leaderboard` - Get global leaderboard
- `GET /api/leaderboard/user-rank/:userId` - Get user's rank
- `GET /api/leaderboard/my-stats` - Get current user stats (requires auth)

## Scoring System

- **Initial Points:** 0
- **Correct Answer:** +10 points
- **Incorrect Answer:** 0 points

Example: 5-question quiz with 4 correct answers = 40 points

## Future Enhancements

### AI & ML
- [ ] Integrate OpenAI/Anthropic API for real quiz generation
- [ ] PDF parsing with pdfparse library
- [ ] Semantic analysis for better question generation
- [ ] Difficulty level auto-detection

### Features
- [ ] Weekly/monthly leaderboards
- [ ] Achievements and badges
- [ ] Study streaks tracking
- [ ] Quiz sharing and collaboration
- [ ] Custom quiz creation (manual)
- [ ] Quiz recommendations
- [ ] Performance analytics dashboard

### Authentication
- [ ] Email verification
- [ ] Password reset
- [ ] Social login (Google, GitHub)
- [ ] Two-factor authentication

### Performance
- [ ] Caching with Redis
- [ ] Request rate limiting
- [ ] Database indexing optimization
- [ ] Image optimization

### UI/UX
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Notifications system
- [ ] Better mobile responsiveness

## Development Tips

### Adding New Features

1. **New Backend Route**
   - Create file in `backend/routes/`
   - Add to `server.js`
   - Update API client in frontend

2. **New Frontend Component**
   - Create in `frontend/src/components/`
   - Import in `App.js` or parent
   - Add routing if needed

3. **Database Changes**
   - Modify model in `backend/models/`
   - Clear database or create migration
   - Update related routes

### Debugging

- Backend: Check console logs in terminal
- Frontend: Use React DevTools browser extension
- API: Test with Postman or curl
- Database: Use MongoDB Compass

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process (macOS/Linux)
kill -9 <PID>

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### MongoDB Connection Error
- Ensure MongoDB is running
- Check connection string in `.env`
- Try local: `mongodb://localhost:27017/notes-to-quiz`
- Or use MongoDB Atlas cloud

### CORS Errors
- Verify `CORS_ORIGIN` in backend
- Frontend proxy in `package.json` points to backend
- Check API URLs match environment

## License

MIT

## Author

Created as a educational full-stack project

---

**Happy learning! 🚀📚**
