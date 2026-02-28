# 🏗️ Architecture & Diagrams

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          NOTES-TO-QUIZ SYSTEM                           │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐
│   FRONTEND (React)       │
├──────────────────────────┤
│ ├─ Login/Register        │
│ ├─ Dashboard             │
│ ├─ Upload Notes          │
│ ├─ Quiz Generator        │
│ ├─ Quiz Taker            │
│ └─ Leaderboard           │
│                          │
│ Tech: React 18           │
│       Tailwind CSS       │
│       Axios              │
│       React Router v6    │
└────────┬─────────────────┘
         │
         │ HTTP/REST API
         │ (Axios + JWT)
         ▼
┌──────────────────────────┐      ┌─────────────────────┐
│   BACKEND (Express)      │──────│  MongoDB Database   │
├──────────────────────────┤      ├─────────────────────┤
│ ├─ Auth Routes           │      │ ├─ Users            │
│ ├─ Notes Routes          │      │ ├─ Quizzes          │
│ ├─ Quiz Routes           │      │ └─ QuizAttempts     │
│ ├─ Leaderboard Routes    │      │                     │
│ ├─ JWT Middleware        │      │ Mongoose ODM        │
│ ├─ Quiz Generator        │      │                     │
│ └─ Error Handlers        │      │ Indexes: User(pts)  │
│                          │      │          Quiz       │
│ Tech: Node.js            │      │          Attempts   │
│       Express 4.18       │      │                     │
│       Mongoose 7.0       │      └─────────────────────┘
│       JWT / Bcryptjs     │
│       Multer             │
└──────────────────────────┘
```

---

## Data Flow: User Registration

```
User
  │
  ├─ Enters username, email, password
  │
  ▼
┌─────────────────────────────────────────┐
│ Frontend Validation                     │
│ ├─ Username length ≥ 3                  │
│ ├─ Email format valid                   │
│ └─ Password length ≥ 6                  │
└──────────────┬──────────────────────────┘
               │
               ├─ Validation passes ✓
               │
               ▼
   ┌─────────────────────────────────────┐
   │ API Call: POST /auth/register        │
   │ Body: {username, email, password}    │
   └──────────────┬──────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│ Backend: auth.js route                  │
│ ├─ Validate inputs (express-validator)  │
│ ├─ Check if user exists                 │
│ └─ If exists: return error              │
└──────────────┬──────────────────────────┘
               │
               ├─ User doesn't exist ✓
               │
               ▼
┌─────────────────────────────────────────┐
│ Password Hashing                        │
│ └─ bcrypt.hash(password, 10 salt)       │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│ Create User Document                    │
│ ├─ Save to MongoDB                      │
│ ├─ Generate JWT token                   │
│ └─ Return token + user data             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│ Frontend Receives Response              │
│ ├─ Save token to localStorage           │
│ ├─ Save user data to localStorage       │
│ └─ Redirect to /dashboard               │
└─────────────────────────────────────────┘
```

---

## Data Flow: Quiz Generation

```
Upload Notes
     │
     ├─ File upload or text paste
     │
     ▼
┌────────────────────────────────────────┐
│ Frontend: NotesUpload.js                │
│ ├─ Validate file size                   │
│ ├─ Call notesAPI.upload()               │
│ └─ Return notes text                    │
└────────────┬───────────────────────────┘
             │
             ▼
   ┌────────────────────────────────────┐
   │ API Call: POST /notes/upload        │
   │ ├─ Multipart form data              │
   │ └─ Validate text length             │
   └────────────┬───────────────────────┘
                │
                ▼
┌────────────────────────────────────────┐
│ Backend: notes.js                       │
│ ├─ Extract text from file/buffer       │
│ ├─ Validate length ≥ 50 chars          │
│ └─ Return text content                 │
└────────────┬───────────────────────────┘
             │
             ├─ Validation passes ✓
             │
             ▼
┌────────────────────────────────────────┐
│ Frontend: QuizGenerator.js              │
│ ├─ User enters title, description      │
│ ├─ User selects # of questions         │
│ └─ Call quizzesAPI.generate()          │
└────────────┬───────────────────────────┘
             │
             ▼
   ┌────────────────────────────────────┐
   │ API Call: POST /quizzes/generate    │
   │ Body: {title, notes, numQuestions}  │
   └────────────┬───────────────────────┘
                │
                ▼
┌────────────────────────────────────────┐
│ Backend: quizzes.js route              │
│ ├─ JWT verify (check token)            │
│ ├─ Validate inputs                     │
│ └─ Call generateQuizFromNotes()        │
└────────────┬───────────────────────────┘
             │
             ▼
┌────────────────────────────────────────┐
│ Utils: quizGenerator.js (Mock AI)      │
│ ├─ Extract keywords from text          │
│ ├─ Generate question from sentences    │
│ ├─ Create 4 multiple choice options    │
│ ├─ Mark correct answer                 │
│ └─ Return array of questions           │
└────────────┬───────────────────────────┘
             │
             ├─ Questions generated ✓
             │
             ▼
┌────────────────────────────────────────┐
│ Create Quiz Document                   │
│ ├─ Quiz model with questions           │
│ ├─ Save to MongoDB                     │
│ └─ Return quiz object to frontend      │
└────────────┬───────────────────────────┘
             │
             ▼
┌────────────────────────────────────────┐
│ Frontend: Dashboard.js                  │
│ ├─ Show "Quiz Created Successfully"    │
│ ├─ Redirect to dashboard               │
│ └─ New quiz now available for taking   │
└────────────────────────────────────────┘
```

---

## Data Flow: Quiz Submission & Scoring

```
Quiz Taker
    │
    ├─ View questions 1-5
    ├─ Select answers
    └─ Click "Submit Quiz"
    │
    ▼
┌──────────────────────────────────────┐
│ Frontend: QuizTaker.js               │
│ ├─ Validate all answered             │
│ ├─ Format answers                    │
│ ├─ Record time taken                 │
│ └─ Call quizzesAPI.submitQuiz()      │
└──────────┬──────────────────────────┘
           │
           ▼
   ┌──────────────────────────────────┐
   │ API Call: POST /quizzes/:id/submit│
   │ Body: {answers, timeTaken}        │
   │ Header: {Authorization: Bearer    │
   │          token}                   │
   └──────────┬──────────────────────┘
              │
              ▼
┌──────────────────────────────────────┐
│ Backend: quizzes.js route            │
│ ├─ JWT verify                        │
│ ├─ Fetch quiz from DB                │
│ └─ Loop through answers              │
└──────────┬──────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ Scoring Algorithm                    │
│                                      │
│ FOR each answer:                     │
│   IF answer == correctAnswer THEN    │
│     correctCount += 1                │
│   END IF                             │
│ END FOR                              │
│                                      │
│ score = correctCount × 10            │
│ percentage = (correctCount /         │
│   totalQuestions) × 100              │
└──────────┬──────────────────────────┘
           │
           ├─ Score calculated ✓
           │
           ▼
┌──────────────────────────────────────┐
│ Create QuizAttempt Document          │
│ ├─ userId, quizId                    │
│ ├─ answers array                     │
│ ├─ score, maxScore                   │
│ ├─ percentageScore                   │
│ └─ timeTaken                         │
└──────────┬──────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ Update User                          │
│ ├─ totalPoints += score              │
│ ├─ quizzesCompleted += 1            │
│ └─ Save to DB                        │
└──────────┬──────────────────────────┘
           │
           ├─ User updated ✓
           │
           ▼
┌──────────────────────────────────────┐
│ Update Quiz                          │
│ ├─ totalAttempts += 1               │
│ ├─ Recalculate averageScore         │
│ └─ Save to DB                        │
└──────────┬──────────────────────────┘
           │
           ├─ Quiz updated ✓
           │
           ▼
┌──────────────────────────────────────┐
│ Return Response to Frontend          │
│ ├─ score (points earned)             │
│ ├─ percentageScore                   │
│ ├─ correctAnswers count              │
│ └─ pointsEarned                      │
└──────────┬──────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ Frontend: QuizTaker.js               │
│ ├─ Show results screen               │
│ ├─ Display score breakdown           │
│ ├─ Show action button                │
│ └─ User can go to dashboard          │
└──────────────────────────────────────┘
              │
              ├─ User returns to dashboard
              │
              ▼
┌──────────────────────────────────────┐
│ Dashboard Updated                    │
│ ├─ totalPoints increased             │
│ ├─ Recent attempts shows new entry   │
│ └─ Rank position recalculated        │
└──────────────────────────────────────┘
```

---

## Leaderboard Ranking Algorithm

```
┌─────────────────────────────────────────────────┐
│           LEADERBOARD CALCULATION               │
└─────────────────────────────────────────────────┘

Data:
┌──────────────────────────────────────────────────┐
│ User Collection from MongoDB                    │
│                                                  │
│ User1: {totalPoints: 150, completed: 15}       │
│ User2: {totalPoints: 150, completed: 12}       │
│ User3: {totalPoints: 100, completed: 10}       │
│ User4: {totalPoints: 80, completed: 8}         │
└──────────────────────────────────────────────────┘

Query:
db.User.find()
  .sort({totalPoints: -1, quizzesCompleted: -1})
  .limit(50)

Result (Ranked):
┌──────────────────────────────────────────────────┐
│ Rank │ User  │ Points │ Quizzes │ Details       │
├──────────────────────────────────────────────────┤
│ 1    │ User1 │ 150    │ 15      │ Gold 🥇       │
│ 2    │ User2 │ 150    │ 12      │ Silver 🥈     │
│ 3    │ User3 │ 100    │ 10      │ Bronze 🥉     │
│ 4    │ User4 │ 80     │ 8       │               │
└──────────────────────────────────────────────────┘

Notes:
├─ User1 & User2 both have 150 points
├─ Tiebreaker: User1 completed more quizzes (15 > 12)
├─ Therefore, User1 ranks higher (1st vs 2nd)
└─ Pagination: 50 results per page
```

---

## Database Relationships

```
┌──────────────────┐
│   USERS          │
├──────────────────┤
│ _id (PK)         │
│ username         │
│ email            │
│ password (hash)  │
│ totalPoints      │
│ quizzesCompleted │
│ createdAt        │
└────────┬─────────┘
         │
         │ 1──────────→ many
         │
         │
    ┌────┴─────────────┐
    │                  │
    ▼                  ▼
┌──────────────┐  ┌─────────────────────┐
│   QUIZZES    │  │   QUIZ_ATTEMPTS     │
├──────────────┤  ├─────────────────────┤
│ _id (PK)     │  │ _id (PK)            │
│ title        │  │ user (FK → User)    │
│ description  │  │ quiz (FK → Quiz)    │
│ creator (FK) │  │ answers[]           │
│ questions[]  │  │ score               │
│ timeLimit    │  │ percentageScore     │
│ createdAt    │  │ timeTaken           │
│ etc.         │  │ createdAt           │
└──────────────┘  └─────────────────────┘
```

---

## API Request/Response Cycle

```
┌────────────────────────────────────────────────────┐
│           TYPICAL API CALL SEQUENCE                │
└────────────────────────────────────────────────────┘

1. FRONTEND PREPARES
   ├─ Get token from localStorage
   ├─ Format request body
   └─ Add headers with Authorization

2. REQUEST
   POST /api/quizzes/:id/submit HTTP/1.1
   Host: localhost:5000
   Authorization: Bearer eyJhbGc...
   Content-Type: application/json
   
   {
     "answers": [
       {"questionIdx": 0, "selectedAnswer": 2},
       {"questionIdx": 1, "selectedAnswer": 1},
       ...
     ],
     "timeTaken": 120
   }

3. BACKEND RECEIVES
   ├─ Parse request body
   ├─ Extract token
   └─ Pass to middleware

4. MIDDLEWARE (auth.js)
   ├─ Verify token signature
   ├─ Check expiry
   ├─ Extract userId
   └─ Attach to request object

5. ROUTE HANDLER (quizzes.js)
   ├─ Validate inputs
   ├─ Process quiz submission
   ├─ Calculate score
   ├─ Update databases
   └─ Prepare response

6. RESPONSE
   HTTP/1.1 200 OK
   Content-Type: application/json
   
   {
     "message": "Quiz submitted successfully",
     "score": 40,
     "maxScore": 50,
     "percentageScore": 80,
     "correctAnswers": 4,
     "totalQuestions": 5,
     "pointsEarned": 40
   }

7. FRONTEND PROCESSES
   ├─ Parse JSON response
   ├─ Show results screen
   ├─ Update local state
   └─ Update leaderboard

8. ERROR HANDLING
   IF error THEN
   ├─ Catch in .catch()
   └─ Display error message
   END IF
```

---

## Component Hierarchy

```
┌─────────────────────────┐
│      App.js             │
│   ├─ Router             │
│   └─ Protected Routes   │
└────────────┬────────────┘
             │
    ┌────────┴───────────┐
    │                    │
    ▼                    ▼
┌─────────────┐    ┌──────────────┐
│ Auth Pages  │    │ App Pages    │
├─────────────┤    ├──────────────┤
│ ├─ Login.js │    │ ├─ Dashboard │
│ └─ Register │    │ ├─ Leaderboa │
│             │    │ └─ NotesUp   │
└─────────────┘    └──────┬───────┘
                          │
                    ┌─────┴──────────┐
                    │                │
                    ▼                ▼
            ┌────────────────┐  ┌──────────────┐
            │ Not esUpload.js│  │ Dashboard.js │
            │                │  ├─ Quiz Stats  │
            │ ├─ File Input  │  ├─ QuizList    │
            │ ├─ Text Input  │  └─ QuizTaker   │
            │ └─ QuizGen     │
            └────────────────┘  ┌──────────────┐
                                │ Leaderboard  │
                    ┌───────────┤ .js          │
                    │           ├─ Rank Table  │
                    │           └─ MY Stats    │
                    ▼           └──────────────┘
            ┌────────────────┐
            │ QuizTaker.js   │
            ├─ Question      │
            ├─ Options       │
            ├─ Timer         │
            ├─ Progress      │
            └─ Submit        │
```

---

## State Management Flow

```
┌─────────────────────────────────────────┐
│          COMPONENT STATE                │
└─────────────────────────────────────────┘

Quiz Taker Component State:
├─ [quiz]              ← Fetched from API
├─ [currentQuestion]   ← User navigation
├─ [answers]           ← User selections (array)
├─ [timeRemaining]     ← Timer countdown
├─ [submitted]         ← Boolean flag
├─ [result]            ← Quiz result data
└─ [error]             ← Error message

Authentication State:
├─ localStorage.token     ← JWT token
├─ localStorage.user      ← User data
└─ isAuthenticated        ← Boolean flag

API Interceptor:
├─ Add token to request header
├─ Handle 401 → logout
└─ Parse responses

Dashboard State:
├─ [user]              ← Current user
├─ [stats]             ← User statistics
├─ [step]              ← Current page
├─ [notesText]         ← Uploaded notes
└─ [quizToTake]        ← Selected quiz
```

---

## Error Handling Flow

```
┌──────────────────────────────────────────┐
│         ERROR HANDLING CHAIN             │
└──────────────────────────────────────────┘

Frontend Error:
  │
  ├─ Input validation error
  │   └─ Show red alert in form
  │
  ├─ API call fails
  │   ├─ Catch in .catch()
  │   ├─ Extract error.response.data
  │   └─ Display error message
  │
  └─ Token expired (401)
      ├─ Axios interceptor catches
      ├─ Clear localStorage
      └─ Redirect to /login

Backend Error Handling:

POST /api/quizzes/generate
  │
  ├─ JWT verification fails
  │   └─ Return 401 "Token is not valid"
  │
  ├─ Input validation fails
  │   └─ Return 400 "Title required"
  │
  ├─ Database operation fails
  │   └─ Return 500 "Server error"
  │
  └─ Error handler middleware
      ├─ Log error
      └─ Return JSON error response

Response Format:
{
  "status": "error" | "success",
  "message": "User-friendly message",
  "data": {} | null,
  "errors": [] | null
}
```

---

## Deployment Architecture (Recommended)

```
┌────────────────────────────────────────────────┐
│              PRODUCTION SETUP                  │
└────────────────────────────────────────────────┘

┌──────────────────┐
│  DNS / Domain    │
│  notes-to-quiz   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ CDN (Optional)   │
│     Vercel       │
│     Netlify      │
└────────┬─────────┘
         │
    ┌────┴─────────┐
    │              │
    ▼              ▼
 React         API/Backend
 Frontend       (Railway/Render)
 (Deployed)     (Node.js)
    │              │
    │              ▼
    │         ┌────────────────┐
    │         │ Express Server │
    │         │ :3000/5000     │
    │         └────────┬───────┘
    │                  │
    └──────────────────┘
                       │
                       ▼
              ┌─────────────────────┐
              │  Database           │
              │  MongoDB Atlas      │
              │  Cluster            │
              └─────────────────────┘

Benefits:
├─ Separate frontend/backend deployment
├─ Auto-scaling capability
├─ Global CDN for frontend
├─ Managed database
└─ Easy to scale
```

---

**All diagrams illustrate the current MVP. See ROADMAP.md for future architecture enhancements.**
