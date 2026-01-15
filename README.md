# 🚀 Enterprise Job Portal & Recommendation System

A full-stack job portal application built with **Spring Boot** (backend) and **React** (frontend), featuring JWT authentication, role-based access control, and AI-powered skill-based job recommendations.

![Job Portal Homepage](./screenshots/homepage.png)

## ✨ Features

### For Job Seekers
- 🔍 Browse and search job listings
- 📝 Apply to jobs with cover letters
- 🎯 Get personalized job recommendations based on skills
- 📊 Track application status in real-time
- 👤 Manage profile and skills

### For Employers
- 📋 Post and manage job listings
- 👥 Review applications and candidates
- ✅ Update application status (Accept/Reject)
- 🏢 Company profile management

### Core Features
- 🔐 JWT-based authentication
- 👮 Role-based access control (Admin, Employer, Job Seeker)
- 🎨 Modern, responsive UI with animations
- 📱 Mobile-friendly design

## 🛠️ Tech Stack

### Backend
- **Java 17**
- **Spring Boot 3.2**
- **Spring Security** with JWT
- **Spring Data JPA**
- **MySQL** Database
- **Maven**

### Frontend
- **React 18**
- **React Router v6**
- **Axios** for API calls
- **Vite** build tool
- **CSS3** with modern design

## 📁 Project Structure

```
├── backend/
│   └── src/main/java/com/jobportal/
│       ├── config/          # Security configuration
│       ├── controller/      # REST API endpoints
│       ├── dto/             # Data Transfer Objects
│       ├── entity/          # JPA entities
│       ├── exception/       # Exception handling
│       ├── repository/      # Data access layer
│       ├── security/        # JWT components
│       └── service/         # Business logic
│
└── frontend/
    └── src/
        ├── components/      # Reusable components
        ├── context/         # React Context (Auth)
        ├── pages/           # Page components
        └── services/        # API service layer
```

## 🚀 Getting Started

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8.0+
- Maven

### Database Setup
```sql
CREATE DATABASE job_portal;
```

### Backend Setup
```bash
cd backend

# Update MySQL credentials in application.properties
# spring.datasource.password=YOUR_PASSWORD

mvn spring-boot:run
```
Backend runs on: http://localhost:8080

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: http://localhost:5173

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/jobs` | List all jobs |
| POST | `/api/jobs` | Create job (Employer) |
| POST | `/api/applications` | Apply for job |
| GET | `/api/recommend/jobs` | Get job recommendations |

## 🎨 Screenshots

### Home Page
Modern landing page with hero section and statistics.

### Jobs Listing
Search and filter through available job openings.

### Job Details
View complete job information and apply with one click.

### Dashboard
Role-based dashboard with quick actions.

## 🔧 Configuration

### Backend (application.properties)
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/job_portal
spring.datasource.username=root
spring.datasource.password=root
jwt.secret=YOUR_JWT_SECRET
jwt.expiration=86400000
```

### Frontend (vite.config.js)
```javascript
server: {
  proxy: {
    '/api': 'http://localhost:8080'
  }
}
```

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

**Vaibhav** - [JACKEDVAIBHAV](https://github.com/JACKEDVAIBHAV)

---

⭐ Star this repository if you find it helpful!
