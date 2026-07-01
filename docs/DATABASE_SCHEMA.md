# Database Schema

## Users

Stores students and admins.

- `name`: string, required
- `email`: string, unique, required
- `password`: hashed string, required
- `role`: `student` or `admin`
- `profile`: phone, location, education, careerGoal, bio

## Skills

Skill catalog managed by admins.

- `name`: string, unique
- `category`: `Programming`, `Communication`, `Technical`, `Soft Skills`
- `description`: string

## UserSkills

Student-owned skill progress.

- `user`: Users reference
- `skill`: Skills reference
- `proficiency`: `Beginner`, `Intermediate`, `Advanced`
- `progress`: number from 0 to 100
- `notes`: string

Unique index: `user + skill`.

## Jobs

Career paths and job roles.

- `title`: string
- `company`: string
- `description`: string
- `location`: string
- `level`: `Entry`, `Junior`, `Mid`, `Senior`
- `averageSalary`: string
- `roadmap`: string array

## JobSkills

Required skills for each job.

- `job`: Jobs reference
- `skill`: Skills reference
- `requiredProficiency`: `Beginner`, `Intermediate`, `Advanced`
- `weight`: number from 1 to 5

Unique index: `job + skill`.

## Courses

Learning recommendations tied to skills.

- `title`: string
- `provider`: string
- `url`: string
- `skill`: Skills reference
- `level`: `Beginner`, `Intermediate`, `Advanced`
- `duration`: string

## Recommendations

Stores generated student-job matches.

- `user`: Users reference
- `job`: Jobs reference
- `matchPercentage`: number from 0 to 100
- `missingSkills`: Skills references
- `recommendedCourses`: Courses references

Unique index: `user + job`.
