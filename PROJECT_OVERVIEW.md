# Project Overview

## Selected Assignment Topic

This project implements `Theme 2: Educational Software for Learning a Programming Language`.

The chosen programming language is `JavaScript`.

## Educational Goal

The application helps learners build JavaScript knowledge gradually through:
- structured lesson content
- worked code examples
- self-assessment quizzes
- review activities across multiple units
- adaptive recommendations based on performance

The aim is not only to test learners, but to support study, revision, and targeted improvement.

## Learning Units

The system currently includes six units:

1. Introduction to JavaScript
2. Variables, Data Types, and Functions
3. Control Flow and Logic
4. Arrays and Loops
5. Objects and the DOM
6. Async JavaScript and Fetch

Each unit includes:
- overview
- core theory
- multiple theory sections
- code examples
- beginner tips
- common mistakes
- practice prompts
- optional media links

## Quiz Model

The project supports two types of assessment:

- `Unit quiz`: focused on the current unit
- `Review quiz`: combines questions from multiple units

Question records include:
- options
- correct answer
- explanation
- hint
- difficulty level
- topic tag
- bonus flag

This allows the app to support richer feedback and adaptive selection.

## Progress Storage

The database stores:
- users
- units
- quiz questions
- quiz attempts
- question-level attempt details
- unit visits

The system records:
- score per attempt
- max score
- pass/fail
- selected answers
- correct answers
- question correctness
- attempt duration
- lesson visit duration
- lesson visit frequency

## Adaptive Learning

Adaptive learning is implemented through performance bands:

- `< 60%`: remedial path
- `60% - 85%`: guided/normal path
- `> 85%`: advanced path

Behavior includes:
- easier question sets for weaker performance
- bonus/advanced challenge access for strong performance
- hints during quiz interaction
- recommendations with explicit reasons
- review guidance based on weak topics and repeated mistakes
- lesson unlocking based on earlier performance

## Statistics and Reports

The dashboard presents:
- completed units
- average score
- completion rate
- total attempts
- total learning time
- total unit visits
- best and average score per unit
- weak topics
- frequent mistakes
- adaptive recommendations

These statistics support learner self-monitoring and align with the assignment requirement for reports and progress presentation.

## Assignment Coverage

The implementation covers the assignment requirements as follows:

- `At least three units`: covered with six units
- `Educational content`: covered with theory, examples, tips, mistakes, practice prompts, and media links
- `Self-assessment per unit`: covered with unit quizzes
- `Cross-unit review assessment`: covered with review quiz
- `Database-backed progress tracking`: covered with PostgreSQL tables for attempts, visits, and answer details
- `User statistics and reports`: covered with dashboard analytics and progress summaries
- `Adaptive learning`: covered with lock flow, easier/harder question paths, hints, and recommendation reasons
- `Programming-based implementation`: covered through custom frontend, backend, and database logic

## Technical Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Authentication: JWT

## Final Positioning

The project is designed to function as an educational software product rather than a simple quiz interface. It combines lesson delivery, self-assessment, adaptive support, tracking, and reporting in a unified workflow.
