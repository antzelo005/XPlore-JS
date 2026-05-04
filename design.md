# Σχεδιασμός Εκπαιδευτικού Λογισμικού JavaScript

## 1. Σκοπός του έργου
Να δημιουργηθεί ένα εκπαιδευτικό web app για φοιτητική εργασία που καλύπτει τις βασικές ενότητες JavaScript και προσφέρει ασκήσεις, quiz και σύστημα προόδου.

## 2. Απαιτήσεις
- 3 εκπαιδευτικές ενότητες JavaScript
- περιεχόμενο και παραδείγματα κώδικα
- quiz πολλαπλής επιλογής ανά ενότητα
- επαναληπτικό quiz με ερωτήσεις από όλες τις ενότητες
- παρακολούθηση προόδου χρήστη
- dashboard στατιστικών και adaptive learning
- authentication με register/login

## 3. Αρχιτεκτονική
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Authentication: JWT + middleware
- UI: καθαρή και απλή με responsive ενεργές κάρτες και πίνακες

## 4. Data Model
- users
- units
- quiz_questions
- quiz_attempts

## 5. API Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/units`
- `GET /api/units/:id`
- `GET /api/units/:id/quiz`
- `POST /api/units/:id/quiz/submit`
- `GET /api/review-quiz`
- `POST /api/review-quiz/submit`
- `GET /api/progress`
- `GET /api/dashboard`

## 6. UI Pages
- Login
- Register
- Dashboard
- Unit details
- Quiz
- Επαναληπτικό quiz

## 7. Adaptive learning
- χαμηλό score → προτείνονται review units και βοηθητικό υλικό
- καλό score → ξεκλειδώνει επόμενη ενότητα ή advanced quiz
- στατιστικές recommendation cards στο dashboard
