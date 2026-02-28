/**
 * Seed Data Script
 * Populates MongoDB with demo users, quizzes, and attempts for testing
 * Run: npm run seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Quiz = require('./models/Quiz');
const QuizAttempt = require('./models/QuizAttempt');
const { generateQuizFromNotes } = require('./utils/quizGenerator');

const DEMO_NOTES = `
Machine Learning is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed. 
The main types of machine learning are supervised learning, unsupervised learning, and reinforcement learning. 
Supervised learning uses labeled data to train models, while unsupervised learning finds patterns in unlabeled data. 
Reinforcement learning involves an agent learning through interaction with an environment. 
Neural networks are inspired by biological neurons and form the basis of deep learning. 
Convolutional neural networks are particularly effective for image recognition tasks. 
Natural language processing enables computers to understand and generate human language. 
Feature engineering is critical for building effective machine learning models. 
Cross-validation helps prevent overfitting and ensures model generalization. 
Regular model evaluation using metrics like accuracy, precision, and recall is essential.
`;

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✓ Connected to MongoDB');

    // Clear existing data (optional)
    await User.deleteMany({});
    await Quiz.deleteMany({});
    await QuizAttempt.deleteMany({});
    console.log('✓ Cleared existing data');

    // Create demo users
    const demoUsers = [
      {
        username: 'alex_learning',
        email: 'alex@example.com',
        password: 'password123',
        totalPoints: 0,
        quizzesCompleted: 0,
      },
      {
        username: 'quiz_master',
        email: 'quiz@example.com',
        password: 'password123',
        totalPoints: 0,
        quizzesCompleted: 0,
      },
      {
        username: 'study_buddy',
        email: 'study@example.com',
        password: 'password123',
        totalPoints: 0,
        quizzesCompleted: 0,
      },
    ];

    const createdUsers = await User.insertMany(demoUsers);
    console.log(`✓ Created ${createdUsers.length} demo users`);

    // Create demo quizzes
    const questions = generateQuizFromNotes(DEMO_NOTES, 5);

    const demoQuizzes = [
      {
        title: 'Machine Learning Basics',
        description: 'Test your knowledge on ML fundamentals',
        creator: createdUsers[0]._id,
        notes: DEMO_NOTES,
        questions: questions,
        isPublic: true,
        timeLimit: 300,
      },
      {
        title: 'Deep Learning Overview',
        description: 'Quick quiz on neural networks',
        creator: createdUsers[1]._id,
        notes: DEMO_NOTES,
        questions: generateQuizFromNotes(DEMO_NOTES, 4),
        isPublic: true,
        timeLimit: 240,
      },
    ];

    const createdQuizzes = await Quiz.insertMany(demoQuizzes);
    console.log(`✓ Created ${createdQuizzes.length} demo quizzes`);

    // Create demo quiz attempts
    const demoAttempts = [
      {
        user: createdUsers[0]._id,
        quiz: createdQuizzes[0]._id,
        answers: questions.map((q, idx) => ({
          questionId: q._id,
          selectedAnswer: idx % 4,
          isCorrect: idx % 2 === 0,
        })),
        score: 30,
        maxScore: 50,
        percentageScore: 60,
        timeTaken: 180,
      },
      {
        user: createdUsers[1]._id,
        quiz: createdQuizzes[1]._id,
        answers: generateQuizFromNotes(DEMO_NOTES, 4).map((q, idx) => ({
          questionId: q._id,
          selectedAnswer: (idx + 1) % 4,
          isCorrect: idx % 3 === 0,
        })),
        score: 20,
        maxScore: 40,
        percentageScore: 50,
        timeTaken: 200,
      },
    ];

    const createdAttempts = await QuizAttempt.insertMany(demoAttempts);
    console.log(`✓ Created ${createdAttempts.length} demo quiz attempts`);

    // Update user points based on attempts
    for (const attempt of demoAttempts) {
      await User.findByIdAndUpdate(
        attempt.user,
        {
          $inc: { totalPoints: attempt.score, quizzesCompleted: 1 },
        },
        { new: true }
      );
    }

    console.log('\n✓ Database seeding completed successfully!');
    console.log('Demo users:');
    createdUsers.forEach((user) => {
      console.log(`  - ${user.username} (${user.email})`);
    });
    console.log('\nYou can now login with the credentials above (password: password123)\n');

    process.exit(0);
  } catch (err) {
    console.error('✗ Seeding error:', err);
    process.exit(1);
  }
};

seedDatabase();
