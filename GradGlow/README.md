# GradGlow - Career Readiness System

## Overview
GradGlow is a comprehensive career readiness system that helps students understand their job preparedness and enables colleges to improve student job outcomes before graduation.

## Features

### For Students:
- Personalized job readiness score (0-100)
- Career risk assessment (Low/Medium/High)
- Skill gap analysis for target roles
- Personalized learning roadmaps
- Progress tracking over time

### For Colleges/Admins:
- Dashboard with student analytics
- Job readiness distribution visualization
- High-risk student identification
- Skill gap summaries across students
- Placement readiness metrics

## Technology Stack

### Frontend:
- React with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Recharts for data visualization
- Zustand for state management

### Backend:
- Node.js with Express
- MongoDB for database
- JWT for authentication
- RESTful API architecture

## Setup Instructions

### Prerequisites:
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation:

1. **Clone the repository:**
```bash
git clone <repository-url>
cd gradglow
```

2. **Install frontend dependencies:**
```bash
npm install
```

3. **Install backend dependencies:**
```bash
cd backend
npm install
```

4. **Create environment files:**

Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

5. **Start the development servers:**

In one terminal, start the backend:
```bash
cd backend
npm run dev
```

In another terminal, start the frontend:
```bash
npm run dev
```

6. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
gradglow/
├── src/
│   ├── components/     # Reusable UI components
│   ├── context/        # React context providers
│   ├── pages/          # Page components
│   ├── services/       # API service functions
│   ├── types/          # TypeScript interfaces
│   ├── App.tsx         # Main application component
│   └── main.tsx        # Entry point
├── backend/
│   ├── controllers/    # Request handlers
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── middleware/     # Custom middleware
│   └── server.js       # Express server
├── public/             # Static assets
└── package.json        # Project dependencies
```

## Current Development Status

✅ Basic project structure created
✅ Frontend dependencies installed
✅ Backend dependencies installed
✅ Authentication context implemented
✅ Home page with responsive design
✅ Login page with role selection

## Next Steps

1. Implement Signup functionality
2. Create Student Dashboard with job readiness metrics
3. Build Admin Dashboard with analytics
4. Implement Skill Gap analysis page
5. Create Career Roadmap feature
6. Set up MongoDB database models
7. Implement REST API endpoints
8. Add data visualization charts
9. Implement JWT authentication
10. Add sample data for demonstration

## Job Readiness Score Calculation

The system calculates job readiness using the following weighted factors:
- Skills relevance: 30%
- Practical experience: 20%
- Projects/Internships: 20%
- Certifications: 10%
- Communication & soft skills: 10%
- Industry demand match: 10%

Score interpretation:
- 0-40: High risk
- 41-70: Medium risk
- 71-100: Low risk

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is licensed under the MIT License.