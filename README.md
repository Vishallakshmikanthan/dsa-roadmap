# DSA Mastery Roadmap - Full Stack Application

A comprehensive Data Structures and Algorithms learning roadmap with cloud-based progress tracking, built with Node.js backend and vanilla JavaScript frontend.

## Features

- **21-Phase DSA Curriculum**: From Java basics to elite interview preparation
- **Cloud Progress Tracking**: Save and sync progress across devices
- **User Authentication**: Secure login/signup with JWT tokens
- **450+ LeetCode Problems**: Organized by difficulty and pattern
- **Progress Dashboard**: Real-time tracking of topics, problems, and phases
- **Beautiful UI**: Modern dark theme with animations and confetti celebrations

## Study Plan Sources & References

This comprehensive DSA roadmap is synthesized from multiple authoritative sources and community-curated resources:

### Problem Lists & Sheets Referenced

**Blind 75**
- Curated by a Facebook engineer
- Widely circulated on Blind (the professional networking app)
- Focuses on the most frequently asked interview questions across FAANG companies
- Covers essential patterns that appear repeatedly in technical interviews

**NeetCode 150**
- Created by NeetCode (popular YouTube channel: youtube.com/@NeetCode)
- Also available at neetcode.io
- Builds upon Blind 75 with additional problems
- Organized by patterns and data structures
- Includes video explanations for each problem

**Striver A2Z DSA Sheet**
- Created by Striver / TakeUForward (YouTube channel: youtube.com/@takeUforward)
- Comprehensive sheet covering 450+ problems
- Structured learning path from basics to advanced
- Includes both theory and practice problems
- Popular in the Indian competitive programming community

**LeetCode Top Interview 150**
- Official LeetCode curated list
- Based on actual interview questions from top tech companies
- Categorized by topic and difficulty
- Includes both Easy, Medium, and Hard problems

### Broader Knowledge Base

**Competitive Programming Communities**
- Codeforces (Russian competitive programming platform)
- AtCoder (Japanese competitive programming platform)
- USACO (USA Computing Olympiad)
- Problem-solving techniques and algorithms from competitive programming

**FAANG Interview Prep Culture**
- Glassdoor interview reports and salary data
- Blind community discussions on interview experiences
- Interviewing.io mock interview data and patterns
- Real interview experiences from engineers at top tech companies

**Standard Computer Science Curriculum**
- CLRS (Introduction to Algorithms) - The classic algorithms textbook
- MIT OpenCourseWare 6.006 (Introduction to Algorithms)
- Stanford CS 161 (Design and Analysis of Algorithms)
- Berkeley CS 170 (Efficient Algorithms and Intractable Problems)

**DSA Prep Community Consensus**
- General consensus across the DSA preparation community
- Community-vetted learning sequences and topic ordering
- Collective wisdom from thousands of successful interview candidates
- Best practices for problem-solving and pattern recognition

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite** - Database (file-based, no setup required)
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **Vanilla JavaScript** - No frameworks required
- **HTML5/CSS3** - Modern styling with CSS variables
- **Fetch API** - For backend communication

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Backend Server**
   ```bash
   npm start
   ```
   
   The server will start on `http://localhost:3000`

3. **Open the Application**
   - Open your browser and navigate to `http://localhost:3000`
   - You'll see the login/signup modal

## API Endpoints

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Progress

#### Get User Progress
```http
GET /api/progress
Authorization: Bearer <token>
```

#### Update Single Progress Item
```http
POST /api/progress
Authorization: Bearer <token>
Content-Type: application/json

{
  "phaseId": 0,
  "itemType": "topic",
  "itemIndex": 0,
  "isCompleted": true
}
```

#### Bulk Update Progress
```http
POST /api/progress/bulk
Authorization: Bearer <token>
Content-Type: application/json

{
  "progress": [
    {
      "phaseId": 0,
      "itemType": "topic",
      "itemIndex": 0,
      "isCompleted": true
    }
  ]
}
```

#### Reset All Progress
```http
DELETE /api/progress
Authorization: Bearer <token>
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Progress Table
```sql
CREATE TABLE progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  phase_id INTEGER NOT NULL,
  item_type TEXT NOT NULL,
  item_index INTEGER NOT NULL,
  is_completed BOOLEAN DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, phase_id, item_type, item_index),
  FOREIGN KEY (user_id) REFERENCES users (id)
)
```

## Development

### Running in Development Mode
```bash
npm run dev
```
This uses nodemon for automatic server restart on file changes.

### Project Structure
```
DSA-Roadmap/
├── server.js              # Express server and API endpoints
├── package.json           # Dependencies and scripts
├── dsa-roadmap.html       # Frontend application
├── dsa-roadmap.db         # SQLite database (auto-created)
└── README.md             # This file
```

## Deployment

### Local Deployment
1. Set the `PORT` environment variable:
   ```bash
   export PORT=8080
   npm start
   ```

2. Set a secure JWT secret:
   ```bash
   export JWT_SECRET=your-secure-secret-key
   npm start
   ```

### Cloud Deployment Options

#### Render.com
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set build command: `npm install`
4. Set start command: `node server.js`
5. Add environment variables:
   - `JWT_SECRET`: Generate a secure random string
6. Deploy!

#### Railway.app
1. Create a new project on Railway
2. Deploy from GitHub
3. Railway will automatically detect Node.js
4. Add `JWT_SECRET` environment variable
5. Deploy!

#### Heroku
1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create your-app-name`
4. Set environment variables:
   ```bash
   heroku config:set JWT_SECRET=your-secure-secret-key
   ```
5. Deploy: `git push heroku main`

## Security Notes

- **JWT Secret**: Always use a strong, random JWT secret in production
- **Password Hashing**: Passwords are hashed using bcryptjs with salt rounds of 10
- **HTTPS**: Use HTTPS in production for secure communication
- **CORS**: Configure CORS appropriately for your domain in production

## Troubleshooting

### Database Locked Error
If you get a "database is locked" error:
- Stop the server
- Delete the `dsa-roadmap.db` file
- Restart the server (database will be recreated)

### Port Already in Use
If port 3000 is already in use:
```bash
# Use a different port
PORT=3001 npm start
```

### CORS Errors
If you see CORS errors in the browser console:
- Ensure the backend server is running
- Check that the frontend is making requests to the correct URL
- Update `API_BASE` in `dsa-roadmap.html` if using a different port

## Features Breakdown

### Phase Categories
- **Foundations**: Java basics, problem-solving fundamentals
- **Core DSA**: Arrays, strings, recursion, linked lists, stacks, queues, hashing, binary search
- **Advanced**: Trees, graphs, heaps, tries, dynamic programming, greedy algorithms
- **Interview Prep**: System design, behavioral preparation, elite interview training

### Progress Tracking
- Topics to learn (checklist)
- Mastery checklist (skills to demonstrate)
- LeetCode problems (organized by difficulty)
- Problem-solving patterns
- Common mistakes to avoid

### User Levels
Based on overall progress percentage:
- 0-5%: 🌱 Seedling
- 5-15%: 🌿 Sprout
- 15-30%: 🏃 Learner
- 30-45%: ⚡ Builder
- 45-60%: 🎯 Problem Solver
- 60-75%: 🔥 Competent
- 75-88%: 💎 Advanced
- 88-95%: 🚀 Expert
- 95-100%: 👑 Elite
- 100%: 🏆 LEGEND

## License

This project is open source and available for educational purposes.

## Contributing

Feel free to submit issues and enhancement requests!

## Support

For questions or issues, please open an issue on the repository.
