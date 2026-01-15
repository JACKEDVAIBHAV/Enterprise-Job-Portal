# Enterprise Job Portal & Recommendation System

## System Design Document

---

## 1. Executive Summary

This document outlines the complete system design for an **Enterprise Job Portal & Recommendation System** built using **Spring Boot**. The system facilitates job posting, job applications, and intelligent job recommendations based on skill matching between job seekers and job requirements.

---

## 2. Architecture Overview

### 2.1 High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        Web["🌐 Web Frontend<br/>(React/Angular)"]
        Mobile["📱 Mobile App<br/>(iOS/Android)"]
    end

    subgraph Gateway["API Gateway Layer"]
        LB["⚖️ Load Balancer"]
        AG["🚪 API Gateway"]
    end

    subgraph Backend["Spring Boot Backend"]
        subgraph Security["Security Layer"]
            SF["🔐 Security Filter Chain"]
            JWT["🎫 JWT Provider"]
        end
        
        subgraph Controllers["REST Controllers"]
            AC["AuthController"]
            JC["JobController"]
            APC["ApplicationController"]
            RC["RecommendationController"]
            UC["UserController"]
        end
        
        subgraph Services["Service Layer"]
            AS["AuthService"]
            JS["JobService"]
            APS["ApplicationService"]
            RS["RecommendationService"]
            US["UserService"]
        end
        
        subgraph Repositories["Repository Layer (JPA)"]
            UR["UserRepository"]
            JR["JobRepository"]
            AR["ApplicationRepository"]
            SR["SkillRepository"]
        end
    end
    
    subgraph Database["Database Layer"]
        MySQL[("🗄️ MySQL / PostgreSQL")]
    end
    
    subgraph Cache["Cache Layer"]
        Redis[("⚡ Redis Cache")]
    end

    Web --> LB
    Mobile --> LB
    LB --> AG
    AG --> SF
    SF --> JWT
    JWT --> Controllers
    Controllers --> Services
    Services --> Repositories
    Repositories --> MySQL
    Services --> Redis
```

### 2.2 Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React.js / Angular / Vue.js |
| **Mobile** | React Native / Flutter |
| **Backend** | Spring Boot 3.x |
| **Security** | Spring Security + JWT |
| **ORM** | Spring Data JPA + Hibernate |
| **Database** | MySQL 8.x / PostgreSQL 15.x |
| **Cache** | Redis |
| **Build Tool** | Maven / Gradle |
| **API Docs** | Swagger / OpenAPI 3.0 |

---

## 3. User Roles & Permissions

### 3.1 Role Hierarchy

```mermaid
flowchart TB
    subgraph Roles["User Roles"]
        Admin["👑 ADMIN<br/>Full System Access"]
        Employer["🏢 EMPLOYER<br/>Job Management"]
        JobSeeker["👤 JOB_SEEKER<br/>Apply & Get Recommendations"]
    end
    
    subgraph AdminPerms["Admin Permissions"]
        A1["Manage All Users"]
        A2["Manage All Jobs"]
        A3["View Analytics"]
        A4["System Configuration"]
    end
    
    subgraph EmpPerms["Employer Permissions"]
        E1["Post Jobs"]
        E2["Edit Own Jobs"]
        E3["View Applications"]
        E4["Manage Company Profile"]
    end
    
    subgraph JSPerms["Job Seeker Permissions"]
        J1["Search Jobs"]
        J2["Apply for Jobs"]
        J3["Get Recommendations"]
        J4["Manage Profile & Skills"]
    end
    
    Admin --> AdminPerms
    Employer --> EmpPerms
    JobSeeker --> JSPerms
```

### 3.2 Role-Based Access Matrix

| Endpoint | Admin | Employer | Job Seeker |
|----------|:-----:|:--------:|:----------:|
| `POST /api/auth/register` | ✅ | ✅ | ✅ |
| `POST /api/auth/login` | ✅ | ✅ | ✅ |
| `GET /api/jobs/list` | ✅ | ✅ | ✅ |
| `POST /api/jobs/create` | ✅ | ✅ | ❌ |
| `PUT /api/jobs/{id}` | ✅ | ✅* | ❌ |
| `DELETE /api/jobs/{id}` | ✅ | ✅* | ❌ |
| `POST /api/apply/{jobId}` | ❌ | ❌ | ✅ |
| `GET /api/recommend/jobs` | ❌ | ❌ | ✅ |
| `GET /api/admin/users` | ✅ | ❌ | ❌ |

> *Employers can only modify their own job postings

---

## 4. Authentication & Authorization Flow

### 4.1 JWT Authentication Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    participant Client as 🌐 Client
    participant Gateway as 🚪 API Gateway
    participant Filter as 🔐 JWT Filter
    participant Auth as 📋 AuthController
    participant Service as ⚙️ AuthService
    participant JWT as 🎫 JWT Provider
    participant DB as 🗄️ Database

    Note over Client,DB: User Registration Flow
    Client->>Gateway: POST /api/auth/register
    Gateway->>Auth: Forward Request
    Auth->>Service: registerUser(dto)
    Service->>DB: Save User (encrypted password)
    DB-->>Service: User Saved
    Service-->>Auth: UserResponse
    Auth-->>Client: 201 Created

    Note over Client,DB: User Login Flow
    Client->>Gateway: POST /api/auth/login
    Gateway->>Auth: Forward Request
    Auth->>Service: authenticate(email, password)
    Service->>DB: Find User by Email
    DB-->>Service: User Found
    Service->>Service: Validate Password (BCrypt)
    Service->>JWT: generateToken(user)
    JWT-->>Service: JWT Token
    Service-->>Auth: LoginResponse + Token
    Auth-->>Client: 200 OK + JWT Token

    Note over Client,DB: Authenticated API Request
    Client->>Gateway: GET /api/jobs (Bearer Token)
    Gateway->>Filter: Validate Token
    Filter->>JWT: validateToken(token)
    JWT-->>Filter: Token Valid + Claims
    Filter->>Filter: Set SecurityContext
    Filter->>Auth: Forward to Controller
    Auth-->>Client: 200 OK + Data
```

### 4.2 Security Configuration Components

```mermaid
flowchart LR
    subgraph SecurityConfig["Spring Security Configuration"]
        direction TB
        A["SecurityFilterChain Bean"]
        B["JWT Authentication Filter"]
        C["PasswordEncoder (BCrypt)"]
        D["AuthenticationManager"]
        E["UserDetailsService"]
    end
    
    subgraph JWTComponents["JWT Components"]
        F["JwtTokenProvider"]
        G["JwtAuthenticationFilter"]
        H["JwtAuthenticationEntryPoint"]
    end
    
    A --> B
    A --> C
    A --> D
    D --> E
    B --> F
    B --> G
    A --> H
```

---

## 5. Database Design

### 5.1 Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        enum role "ADMIN|EMPLOYER|JOB_SEEKER"
        varchar phone
        text bio
        timestamp created_at
        timestamp updated_at
    }
    
    SKILL {
        bigint id PK
        varchar skill_name UK
        varchar category
    }
    
    JOB {
        bigint id PK
        varchar title
        text description
        varchar location
        varchar job_type "FULL_TIME|PART_TIME|CONTRACT"
        decimal salary_min
        decimal salary_max
        bigint employer_id FK
        enum status "ACTIVE|CLOSED|DRAFT"
        timestamp posted_at
        timestamp deadline
    }
    
    APPLICATION {
        bigint id PK
        bigint job_id FK
        bigint user_id FK
        enum status "PENDING|REVIEWED|ACCEPTED|REJECTED"
        text cover_letter
        varchar resume_url
        timestamp applied_at
        timestamp updated_at
    }
    
    USER_SKILLS {
        bigint user_id FK
        bigint skill_id FK
        int proficiency_level
    }
    
    JOB_SKILLS {
        bigint job_id FK
        bigint skill_id FK
        boolean is_required
    }
    
    USER ||--o{ USER_SKILLS : "has"
    SKILL ||--o{ USER_SKILLS : "possessed by"
    USER ||--o{ JOB : "posts (employer)"
    USER ||--o{ APPLICATION : "submits"
    JOB ||--o{ APPLICATION : "receives"
    JOB ||--o{ JOB_SKILLS : "requires"
    SKILL ||--o{ JOB_SKILLS : "required for"
```

### 5.2 Database Tables Schema

#### Users Table
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'EMPLOYER', 'JOB_SEEKER') NOT NULL,
    phone VARCHAR(20),
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);
```

#### Skills Table
```sql
CREATE TABLE skills (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    skill_name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50),
    INDEX idx_skill_name (skill_name)
);
```

#### Jobs Table
```sql
CREATE TABLE jobs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    location VARCHAR(100),
    job_type ENUM('FULL_TIME', 'PART_TIME', 'CONTRACT', 'REMOTE') DEFAULT 'FULL_TIME',
    salary_min DECIMAL(12,2),
    salary_max DECIMAL(12,2),
    employer_id BIGINT NOT NULL,
    status ENUM('ACTIVE', 'CLOSED', 'DRAFT') DEFAULT 'ACTIVE',
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deadline DATE,
    FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_employer (employer_id),
    INDEX idx_status (status),
    FULLTEXT INDEX idx_search (title, description)
);
```

#### Applications Table
```sql
CREATE TABLE applications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    job_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    status ENUM('PENDING', 'REVIEWED', 'ACCEPTED', 'REJECTED') DEFAULT 'PENDING',
    cover_letter TEXT,
    resume_url VARCHAR(500),
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_application (job_id, user_id),
    INDEX idx_job_user (job_id, user_id)
);
```

#### Junction Tables
```sql
CREATE TABLE user_skills (
    user_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    proficiency_level INT DEFAULT 3,
    PRIMARY KEY (user_id, skill_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

CREATE TABLE job_skills (
    job_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    is_required BOOLEAN DEFAULT TRUE,
    PRIMARY KEY (job_id, skill_id),
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);
```

---

## 6. Core Modules

### 6.1 Module Architecture Diagram

```mermaid
flowchart TB
    subgraph Modules["Core Modules"]
        direction LR
        
        subgraph UserMgmt["👤 User Management"]
            U1["Registration"]
            U2["Authentication"]
            U3["Profile Management"]
            U4["Skill Management"]
        end
        
        subgraph JobMgmt["💼 Job Management"]
            J1["Create Job"]
            J2["Update Job"]
            J3["Delete Job"]
            J4["Search Jobs"]
        end
        
        subgraph AppMgmt["📋 Application Management"]
            A1["Apply for Job"]
            A2["Track Status"]
            A3["View Applications"]
            A4["Update Status"]
        end
        
        subgraph RecEngine["🎯 Recommendation Engine"]
            R1["Skill Extraction"]
            R2["Skill Matching"]
            R3["Score Calculation"]
            R4["Job Ranking"]
        end
    end
    
    UserMgmt --> RecEngine
    JobMgmt --> RecEngine
    AppMgmt --> JobMgmt
```

---

## 7. REST API Documentation

### 7.1 API Interaction Diagram

```mermaid
flowchart TB
    subgraph ClientApps["Client Applications"]
        WebApp["🌐 Web App"]
        MobileApp["📱 Mobile App"]
    end
    
    subgraph APIEndpoints["REST API Endpoints"]
        subgraph AuthAPI["🔐 Auth APIs"]
            POST1["POST /api/auth/register"]
            POST2["POST /api/auth/login"]
            POST3["POST /api/auth/refresh"]
            POST4["POST /api/auth/logout"]
        end
        
        subgraph JobAPI["💼 Job APIs"]
            GET1["GET /api/jobs"]
            GET2["GET /api/jobs/{id}"]
            POST5["POST /api/jobs"]
            PUT1["PUT /api/jobs/{id}"]
            DEL1["DELETE /api/jobs/{id}"]
            GET3["GET /api/jobs/search"]
        end
        
        subgraph AppAPI["📋 Application APIs"]
            POST6["POST /api/apply/{jobId}"]
            GET4["GET /api/applications"]
            GET5["GET /api/applications/{id}"]
            PUT2["PUT /api/applications/{id}/status"]
        end
        
        subgraph RecAPI["🎯 Recommendation APIs"]
            GET6["GET /api/recommend/jobs"]
            GET7["GET /api/recommend/candidates/{jobId}"]
        end
        
        subgraph UserAPI["👤 User APIs"]
            GET8["GET /api/users/profile"]
            PUT3["PUT /api/users/profile"]
            POST7["POST /api/users/skills"]
            DEL2["DELETE /api/users/skills/{skillId}"]
        end
    end
    
    ClientApps --> AuthAPI
    ClientApps --> JobAPI
    ClientApps --> AppAPI
    ClientApps --> RecAPI
    ClientApps --> UserAPI
```

### 7.2 API Endpoints Specification

#### Authentication APIs

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:-------------:|
| `POST` | `/api/auth/register` | Register new user | ❌ |
| `POST` | `/api/auth/login` | User login | ❌ |
| `POST` | `/api/auth/refresh` | Refresh JWT token | ✅ |
| `POST` | `/api/auth/logout` | User logout | ✅ |

**Register Request:**
```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "role": "JOB_SEEKER"
}
```

**Login Response:**
```json
{
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "role": "JOB_SEEKER"
    }
}
```

#### Job APIs

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| `GET` | `/api/jobs` | List all jobs | All |
| `GET` | `/api/jobs/{id}` | Get job details | All |
| `POST` | `/api/jobs` | Create new job | Employer, Admin |
| `PUT` | `/api/jobs/{id}` | Update job | Owner, Admin |
| `DELETE` | `/api/jobs/{id}` | Delete job | Owner, Admin |
| `GET` | `/api/jobs/search?q={query}` | Search jobs | All |

**Create Job Request:**
```json
{
    "title": "Senior Java Developer",
    "description": "We are looking for an experienced Java developer...",
    "location": "New York, NY",
    "jobType": "FULL_TIME",
    "salaryMin": 100000,
    "salaryMax": 150000,
    "deadline": "2026-03-15",
    "requiredSkills": [
        {"skillId": 1, "isRequired": true},
        {"skillId": 2, "isRequired": false}
    ]
}
```

#### Application APIs

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| `POST` | `/api/apply/{jobId}` | Apply for job | Job Seeker |
| `GET` | `/api/applications` | List my applications | Job Seeker |
| `GET` | `/api/applications/job/{jobId}` | Get applications for job | Employer |
| `PUT` | `/api/applications/{id}/status` | Update application status | Employer |

#### Recommendation APIs

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| `GET` | `/api/recommend/jobs` | Get job recommendations | Job Seeker |
| `GET` | `/api/recommend/jobs?limit=10` | Get top N recommendations | Job Seeker |
| `GET` | `/api/recommend/candidates/{jobId}` | Get candidate recommendations | Employer |

---

## 8. Recommendation Engine

### 8.1 Job Recommendation Flow Diagram

```mermaid
flowchart TB
    subgraph Input["📥 Input"]
        User["Job Seeker Profile"]
        Skills["User Skills Set"]
    end
    
    subgraph Processing["⚙️ Processing Pipeline"]
        direction TB
        Step1["1️⃣ Extract User Skills"]
        Step2["2️⃣ Fetch Active Jobs"]
        Step3["3️⃣ Extract Job Required Skills"]
        Step4["4️⃣ Calculate Match Score"]
        Step5["5️⃣ Apply Weights"]
        Step6["6️⃣ Sort by Score"]
        Step7["7️⃣ Filter Top Results"]
    end
    
    subgraph Matching["🎯 Skill Matching Algorithm"]
        direction LR
        M1["Jaccard Similarity"]
        M2["Weighted Matching"]
        M3["Proficiency Bonus"]
    end
    
    subgraph Output["📤 Output"]
        Results["Ranked Job List"]
        Score["Match Percentage"]
    end
    
    User --> Step1
    Skills --> Step1
    Step1 --> Step2
    Step2 --> Step3
    Step3 --> Step4
    Step4 --> Matching
    Matching --> Step5
    Step5 --> Step6
    Step6 --> Step7
    Step7 --> Results
    Step7 --> Score
```

### 8.2 Recommendation Algorithm

```mermaid
flowchart LR
    subgraph Algorithm["Matching Algorithm"]
        direction TB
        
        A["User Skills: {Java, Spring, SQL, Docker}"]
        B["Job A Skills: {Java, Spring, AWS}"]
        C["Job B Skills: {Python, Django, PostgreSQL}"]
        D["Job C Skills: {Java, Spring, SQL, Kubernetes}"]
        
        subgraph Calculation["Score Calculation"]
            F1["Match Score = <br/>(Matched Skills / Total Required) × 100"]
            F2["Weighted Score = <br/>∑(Match × Skill Weight)"]
        end
        
        R1["Job A: 66.7% Match"]
        R2["Job B: 0% Match"]
        R3["Job C: 75% Match"]
        
        Sorted["Sorted: Job C → Job A → Job B"]
    end
    
    A --> Calculation
    B --> Calculation
    C --> Calculation
    D --> Calculation
    Calculation --> R1
    Calculation --> R2
    Calculation --> R3
    R1 --> Sorted
    R2 --> Sorted
    R3 --> Sorted
```

### 8.3 Recommendation Logic (Pseudocode)

```
FUNCTION getRecommendedJobs(userId, limit):
    // Step 1: Extract user skills
    userSkills = getUserSkills(userId)
    
    // Step 2: Fetch all active jobs
    activeJobs = getActiveJobs()
    
    // Step 3: Calculate match scores
    recommendations = []
    FOR EACH job IN activeJobs:
        jobSkills = getJobRequiredSkills(job.id)
        
        // Calculate Jaccard-like similarity
        matchedSkills = intersection(userSkills, jobSkills)
        matchScore = (matchedSkills.size / jobSkills.size) * 100
        
        // Apply weight for required vs optional skills
        weightedScore = calculateWeightedScore(matchedSkills, jobSkills)
        
        // Add proficiency bonus
        proficiencyBonus = calculateProficiencyBonus(userId, matchedSkills)
        
        finalScore = weightedScore + proficiencyBonus
        
        recommendations.add({
            job: job,
            matchPercentage: matchScore,
            weightedScore: finalScore
        })
    
    // Step 4: Sort by score descending
    recommendations.sortByDescending(r => r.weightedScore)
    
    // Step 5: Return top results
    RETURN recommendations.take(limit)
```

### 8.4 Match Score Calculation

**Formula:**
```
Basic Match Score = (Number of Matched Skills / Total Required Skills) × 100

Weighted Score = Σ (Is_Matched × Skill_Weight × Proficiency_Level) / Σ Skill_Weight

Final Score = (0.7 × Weighted Score) + (0.3 × Basic Match Score)
```

---

## 9. Project Structure

```
📁 job-portal/
├── 📁 src/main/java/com/enterprise/jobportal/
│   ├── 📁 config/
│   │   ├── SecurityConfig.java
│   │   ├── JwtConfig.java
│   │   └── SwaggerConfig.java
│   ├── 📁 controller/
│   │   ├── AuthController.java
│   │   ├── JobController.java
│   │   ├── ApplicationController.java
│   │   ├── UserController.java
│   │   └── RecommendationController.java
│   ├── 📁 dto/
│   │   ├── 📁 request/
│   │   │   ├── LoginRequest.java
│   │   │   ├── RegisterRequest.java
│   │   │   └── JobRequest.java
│   │   └── 📁 response/
│   │       ├── AuthResponse.java
│   │       ├── JobResponse.java
│   │       └── RecommendationResponse.java
│   ├── 📁 entity/
│   │   ├── User.java
│   │   ├── Job.java
│   │   ├── Application.java
│   │   ├── Skill.java
│   │   ├── UserSkill.java
│   │   └── JobSkill.java
│   ├── 📁 enums/
│   │   ├── Role.java
│   │   ├── JobType.java
│   │   └── ApplicationStatus.java
│   ├── 📁 exception/
│   │   ├── GlobalExceptionHandler.java
│   │   └── ResourceNotFoundException.java
│   ├── 📁 repository/
│   │   ├── UserRepository.java
│   │   ├── JobRepository.java
│   │   ├── ApplicationRepository.java
│   │   └── SkillRepository.java
│   ├── 📁 security/
│   │   ├── JwtTokenProvider.java
│   │   ├── JwtAuthenticationFilter.java
│   │   ├── JwtAuthenticationEntryPoint.java
│   │   └── CustomUserDetailsService.java
│   ├── 📁 service/
│   │   ├── AuthService.java
│   │   ├── JobService.java
│   │   ├── ApplicationService.java
│   │   ├── UserService.java
│   │   └── RecommendationService.java
│   └── JobPortalApplication.java
├── 📁 src/main/resources/
│   ├── application.yml
│   ├── application-dev.yml
│   └── application-prod.yml
├── 📁 src/test/java/
│   └── ...
├── pom.xml
└── README.md
```

---

## 10. Implementation Checklist

### Phase 1: Foundation
- [ ] Initialize Spring Boot project with dependencies
- [ ] Configure database connection (MySQL/PostgreSQL)
- [ ] Create entity classes with JPA annotations
- [ ] Configure Hibernate dialect and DDL auto-update

### Phase 2: Security
- [ ] Implement JWT token provider
- [ ] Create JWT authentication filter
- [ ] Configure Spring Security filter chain
- [ ] Implement user registration and login

### Phase 3: Core APIs
- [ ] Implement User CRUD operations
- [ ] Implement Job CRUD operations
- [ ] Implement Application management
- [ ] Add role-based access control

### Phase 4: Recommendation Engine
- [ ] Implement skill extraction logic
- [ ] Create matching algorithm
- [ ] Build scoring system
- [ ] Add recommendation endpoint

### Phase 5: Testing & Deployment
- [ ] Write unit tests
- [ ] Write integration tests
- [ ] Configure Docker containerization
- [ ] Setup CI/CD pipeline

---

## 11. Summary

This system design provides a comprehensive blueprint for building an **Enterprise Job Portal & Recommendation System** with the following key features:

| Feature | Description |
|---------|-------------|
| **Secure Authentication** | JWT-based auth with BCrypt password encryption |
| **Role-Based Access** | Three user roles with granular permissions |
| **Job Management** | Full CRUD operations for job listings |
| **Smart Recommendations** | Skill-based matching with weighted scoring |
| **Scalable Architecture** | Layered design with clear separation of concerns |

---

*Document Version: 1.0*  
*Created: January 2026*
