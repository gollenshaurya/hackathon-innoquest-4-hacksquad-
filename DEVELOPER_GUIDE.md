# 👨‍💻 Developer Getting Started Guide

Welcome to the **Notes-to-Quiz** project! This guide will help you understand and work with the codebase.

---

## 🎯 First 30 Minutes

### 1. Project Overview (5 min)
- Read [INDEX.md](INDEX.md) for the 2-minute summary
- Skim [README.md](README.md) for features overview
- Note the 3 main components: Frontend (React), Backend (Express), Database (MongoDB)

### 2. Install & Run (10 min)
```bash
# Install dependencies
bash install.sh  # Mac/Linux
# OR
install.bat     # Windows

# Start MongoDB (if local)
mongod

# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start

# Visit http://localhost:3000
```

### 3. First Demo (10 min)
- Click Register, create an account
- Create a quiz from sample notes
- Take the quiz
- Check leaderboard
- Navigate around to understand the UI

### 5. Explore Code (5 min)
- Open `backend/server.js` - see main Express app
- Open `frontend/src/App.js` - see React routing
- Notice the patterns and structure

---

## 📂 Understanding File Organization

### Frontend Structure
```
frontend/src/
├── components/           ← React components (one per feature)
│   ├── Auth/             ← Login & Register
│   ├── Dashboard/        ← Main user hub
│   ├── NotesUpload/      ← Upload & generate
│   ├── QuizTaker/        ← Take quiz
│   └── Leaderboard/      ← Rankings
│
├── services/
│   └── api.js            ← Centralized API calls
│
├── App.js                ← Main routing
├── index.js              ← Entry point
└── index.css             ← Global styles
```

**Key Pattern:** Each feature has its own folder with components inside.

### Backend Structure
```
backend/
├── models/               ← Database schemas
│   ├── User.js
│   ├── Quiz.js
│   └── QuizAttempt.js
│
├── routes/               ← API endpoints
│   ├── auth.js           ← /api/auth/*
│   ├── notes.js          ← /api/notes/*
│   ├── quizzes.js        ← /api/quizzes/*
│   └── leaderboard.js    ← /api/leaderboard/*
│
├── middleware/           ← Custom middleware
│   └── auth.js           ← JWT verification
│
├── utils/                ← Utility functions
│   └── quizGenerator.js  ← Mock AI logic
│
├── server.js             ← Main Express app
└── seedData.js           ← Demo data
```

**Key Pattern:** One route file per domain (auth, quizzes, etc.)

---

## 🔍 How the Code Works

### Frontend Example: Login Flow

**File:** `frontend/src/components/Auth/Login.js`

```javascript
// 1. Import hooks and services
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

// 2. Create component with state
export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // 3. Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // 4. Make API call
      const response = await authAPI.login(formData.email, formData.password);
      
      // 5. Save token & user
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      // 6. Redirect
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message);
    }
  };
  
  // 7. Return JSX (UI)
  return <>...</>;
}
```

**Key Concepts:**
- Components are functions returning JSX
- `useState` manages local state
- `useNavigate` enables redirects
- `try/catch` handles errors
- API calls return promises

---

### Backend Example: Generate Quiz

**File:** `backend/routes/quizzes.js`

```javascript
// 1. Import dependencies
const express = require('express');
const Quiz = require('../models/Quiz');
const authMiddleware = require('../middleware/auth');
const { generateQuizFromNotes } = require('../utils/quizGenerator');

const router = express.Router();

// 2. Define route with middleware
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    // 3. Extract data from request
    const { title, notesText, numQuestions } = req.body;
    
    // 4. Validate
    if (!title || !notesText) {
      return res.status(400).json({ message: 'Required fields missing' });
    }
    
    // 5. Process (mock AI)
    const questions = generateQuizFromNotes(notesText, numQuestions);
    
    // 6. Create database record
    const quiz = new Quiz({
      title,
      notesText,
      questions,
      creator: req.userId  ← Set by authMiddleware
    });
    
    // 7. Save to DB
    await quiz.save();
    
    // 8. Return response
    res.status(201).json({
      message: 'Quiz generated successfully',
      quiz
    });
    
  } catch (err) {
    // 9. Error handling
    res.status(500).json({ 
      message: 'Server error', 
      error: err.message 
    });
  }
});

// 10. Export for use in server.js
module.exports = router;
```

**Key Concepts:**
- `router.post()` defines an endpoint
- Middleware runs before the handler
- `await` waits for async operations
- `res.status()` sets HTTP status
- `.json()` returns JSON response

---

## 🔐 Authentication: How It Works

### Step 1: Frontend Stores Token
```javascript
// After login/register
localStorage.setItem('token', response.data.token);
```

### Step 2: Frontend Sends Token with Every Request
```javascript
// In axios interceptor (api.js)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Step 3: Backend Verifies Token
```javascript
// In authMiddleware (middleware/auth.js)
const token = req.header('Authorization')?.replace('Bearer ', '');
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.userId = decoded.userId;  // Now available in route handler
```

### Step 4: Protected Routes Use Middleware
```javascript
// In routes - only authenticated users can do this
router.post('/quizzes/generate', authMiddleware, async (req, res) => {
  const userId = req.userId;  // From middleware!
  // ...
});
```

---

## 🚀 How to Make Changes

### Add a New Field to User

**1. Update the Model**
```javascript
// backend/models/User.js
const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  totalPoints: Number,
  // NEW FIELD
  profilePicture: String,
  bio: String
});
```

**2. Update Frontend Form (if needed)**
```javascript
// frontend/src/components/Auth/Register.js
const [formData, setFormData] = useState({
  username: '',
  email: '',
  password: '',
  // NEW FIELD
  bio: ''
});
```

**3. Update API Route**
```javascript
// backend/routes/auth.js
router.post('/register', async (req, res) => {
  const { username, email, password, bio } = req.body;  // NEW
  const user = new User({
    username,
    email,
    password,
    bio  // NEW
  });
});
```

**4. Test**
- Restart backend: `npm run dev`
- Try registering with new field
- Check MongoDB that it saved

---

### Add a New API Endpoint

**Example: GET user profile**

**1. Add Route Handler**
```javascript
// backend/routes/auth.js
router.get('/profile/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Error' });
  }
});
```

**2. Add API Client Method**
```javascript
// frontend/src/services/api.js
export const authAPI = {
  getProfile: (userId) => api.get(`/auth/profile/${userId}`)
};
```

**3. Use in Frontend**
```javascript
// In a component
const response = await authAPI.getProfile(userId);
console.log(response.data);
```

**4. Test**
```bash
# Test with curl
curl http://localhost:5000/api/auth/profile/USER_ID
```

---

## 🐛 Debugging Tips

### Frontend Debugging

**1. React DevTools**
- Install "React Developer Tools" browser extension
- Click icon → inspect components, see state

**2. Console Logging**
```javascript
console.log('Current state:', formData);
console.log('API Response:', response.data);
```

**3. Network Tab**
- Open DevTools → Network
- Make API call
- Click the request to see headers/response

### Backend Debugging

**1. Console Logging**
```javascript
console.log('Received payload:', req.body);
console.log('User ID:', req.userId);
const result = await quiz.save();
console.log('Saved quiz:', result);
```

**2. Error Details**
```javascript
catch (err) {
  console.error('Full error:', err);
  console.error('Error message:', err.message);
  console.error('Stack trace:', err.stack);
}
```

**3. MongoDB**
- Use MongoDB Compass to view data
- See collections, documents, verify data saved

---

## 🔑 Common Code Patterns

### Pattern 1: API Call with Error Handling
```javascript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState('');

const fetchData = async () => {
  setLoading(true);
  setError('');
  try {
    const response = await apiCall();
    setData(response.data);
  } catch (err) {
    setError(err.response?.data?.message || 'Error');
  } finally {
    setLoading(false);
  }
};
```

### Pattern 2: Form Controlled Input
```javascript
const [form, setForm] = useState({ name: '', email: '' });

const handleChange = (e) => {
  setForm(prev => ({
    ...prev,
    [e.target.name]: e.target.value
  }));
};

// In JSX
<input 
  name="name" 
  value={form.name}
  onChange={handleChange}
/>
```

### Pattern 3: Protected Route
```javascript
<Route
  path="/dashboard"
  element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />}
/>
```

### Pattern 4: Backend Route with Validation
```javascript
router.post('/endpoint', authMiddleware, async (req, res) => {
  try {
    const { field } = req.body;
    
    // Validate
    if (!field) {
      return res.status(400).json({ message: 'Field required' });
    }
    
    // Process
    const result = await Model.create({ field });
    
    // Respond
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
```

---

## 📚 Next Steps

### Learn More
1. **React Concepts**
   - Read: [React Official Docs](https://react.dev)
   - Practice: Modify existing components

2. **Node.js/Express**
   - Read: [Express Guide](https://expressjs.com)
   - Practice: Add new endpoints

3. **MongoDB**
   - Read: [Mongoose Docs](https://mongoosejs.com)
   - Practice: Add new fields/models

### Make Your First Change
1. Add a new field to the User model
2. Add it to the register form
3. Save it to the database
4. Display it on the dashboard

### Build a Feature
Follow the roadmap [ROADMAP.md](ROADMAP.md) to implement:
- PDF parsing
- Real AI integration
- Email notifications
- Advanced filtering

---

## 💡 Pro Tips

### Time Savers
- Use VS Code "Find in Files" (Ctrl+Shift+F) to search code
- Use `console.log` breakpoints instead of debugger
- Keep terminal output visible to catch errors
- Use `npm run seed` to reset data quickly

### Best Practices
- Make small, focused commits
- Add comments for complex logic
- Test frontend & backend separately
- Use meaningful variable/function names
- Keep functions small & reusable

### Avoid Common Mistakes
- ❌ Forgetting to `await` async calls
- ❌ Not checking if response exists before accessing
- ❌ Mixing up req/res in route handlers
- ❌ Not validating user input
- ❌ Leaving console.logs in production code

---

## 🆘 Getting Help

### Stuck? Try This
1. Check console/terminal for error messages
2. Search code for similar patterns
3. Read comments in related files
4. Look at API response in Network tab
5. Try reverting to last working state

### Useful Commands
```bash
# Frontend
npm start           # Start dev server
npm run build       # Create production build
npm test            # Run tests

# Backend
npm run dev         # Start with hot reload
npm run seed        # Load demo data
npm start           # Start production server

# General
git log             # See recent changes
git diff            # See what changed
git checkout -- .   # Undo all changes
```

---

## ✅ Your Development Checklist

- [ ] Installed Node.js & npm
- [ ] Cloned/downloaded project
- [ ] Ran install.sh or install.bat
- [ ] Started MongoDB
- [ ] Started backend (`npm run dev`)
- [ ] Started frontend (`npm start`)
- [ ] Registered a test account
- [ ] Created a test quiz
- [ ] Took the test quiz
- [ ] Checked leaderboard
- [ ] Read INDEX.md & architecture
- [ ] Looked at 2-3 components
- [ ] Made a small code change
- [ ] Tested the change

**Once all checked ✅ - You're ready to develop!**

---

**Next:** Check out [ROADMAP.md](ROADMAP.md) to see what you can build next!

Happy coding! 🚀
