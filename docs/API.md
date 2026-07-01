# API Documentation

Base URL: `http://localhost:5000/api`

Protected endpoints require:

```http
Authorization: Bearer <jwt>
```

## Auth

### Register Student

`POST /auth/register`

```json
{
  "name": "Sample Student",
  "email": "student@example.com",
  "password": "Student@12345",
  "careerGoal": "Frontend Developer"
}
```

### Login

`POST /auth/login`

```json
{
  "email": "student@skillsmart.test",
  "password": "Student@12345"
}
```

### Current User

`GET /auth/me`

### Update Profile

`PUT /auth/profile`

```json
{
  "name": "Sample Student",
  "profile": {
    "phone": "9999999999",
    "location": "Hyderabad",
    "education": "B.Tech",
    "careerGoal": "Backend Developer",
    "bio": "Interested in APIs and cloud."
  }
}
```

## Skills

### List Skill Catalog

`GET /skills?category=Programming`

### Create Skill

Admin only: `POST /skills`

```json
{
  "name": "React.js",
  "category": "Programming",
  "description": "Component-driven UI development"
}
```

### Update or Delete Skill

Admin only:

- `PUT /skills/:id`
- `DELETE /skills/:id`

### Student Skill Tracking

- `GET /skills/me/list`
- `POST /skills/me`
- `PUT /skills/me/:id`
- `DELETE /skills/me/:id`

```json
{
  "skill": "SKILL_OBJECT_ID",
  "proficiency": "Intermediate",
  "progress": 70,
  "notes": "Built two projects"
}
```

## Jobs

### List and Filter Jobs

`GET /jobs?search=frontend&level=Entry&skill=React.js`

### Job Matches

`GET /jobs/matches`

Returns jobs sorted by match percentage with matched skills, missing skills, and recommended courses.

### Career Guidance

`GET /jobs/:jobId/guidance`

Returns match details, missing skills, courses, and roadmap steps.

### Resume Based Job Suggestions

`POST /jobs/resume-match`

Prototype endpoint. Accepts a PDF resume encoded as Base64 and returns job suggestions using simple keyword matching against stored skills. It does not use machine learning.

```json
{
  "fileName": "resume.pdf",
  "mimeType": "application/pdf",
  "dataBase64": "JVBERi0x..."
}
```

### Manage Jobs

Admin only:

- `POST /jobs`
- `PUT /jobs/:id`
- `DELETE /jobs/:id`

```json
{
  "title": "Frontend Developer",
  "description": "Build accessible React interfaces.",
  "level": "Entry",
  "location": "Remote",
  "averageSalary": "INR 4-8 LPA",
  "roadmap": ["JavaScript", "React", "API integration"],
  "skills": [
    {
      "skill": "SKILL_OBJECT_ID",
      "requiredProficiency": "Intermediate",
      "weight": 5
    }
  ]
}
```

## Courses

- `GET /courses`
- Admin only: `POST /courses`
- Admin only: `PUT /courses/:id`
- Admin only: `DELETE /courses/:id`

## Dashboards

- Student: `GET /dashboard/student`
- Admin: `GET /dashboard/admin`

## Admin

- `GET /admin/students`
- `DELETE /admin/students/:id`
