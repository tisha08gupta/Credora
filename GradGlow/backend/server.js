import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'GradGlow Backend API',
    status: 'Running',
    version: '1.0.0'
  })
})

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    timestamp: new Date().toISOString()
  })
})

// Mock API endpoints for development
app.get('/api/students', (req, res) => {
  res.json([
    {
      id: '1',
      name: 'John Student',
      email: 'john@example.com',
      jobReadinessScore: 75,
      riskLevel: 'Low',
      skills: ['JavaScript', 'React', 'Node.js'],
      college: 'MIT'
    },
    {
      id: '2',
      name: 'Jane Doe',
      email: 'jane@example.com',
      jobReadinessScore: 45,
      riskLevel: 'Medium',
      skills: ['Python', 'Data Analysis'],
      college: 'Stanford'
    }
  ])
})

app.listen(PORT, () => {
  console.log(`🚀 GradGlow Backend Server running on port ${PORT}`)
  console.log(`📡 API available at http://localhost:${PORT}`)
})