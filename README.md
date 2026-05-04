# EkpLog - Εκπαιδευτικό Λογισμικό JavaScript

Αυτό το project είναι ένα εκπαιδευτικό web app για την εκμάθηση JavaScript με React frontend, Node.js/Express backend και PostgreSQL database.

## Δομή έργου
- `server.js` - κύρια εφαρμογή Express
- `db/` - schema αρχείο και seed data για PostgreSQL
- `client/` - React/Vite frontend

## Εγκατάσταση
1. Δημιουργήστε τη βάση δεδομένων PostgreSQL:
   - `createdb ekplog`
   - Ελέγξτε ότι η σύνδεση στη `DATABASE_URL` στο `.env` είναι σωστή.
2. Αντιγράψτε `.env.example` σε `.env` και ενημερώστε τις ρυθμίσεις.
3. Εγκαταστήστε dependencies:
   - `npm install`
   - `npm install --prefix client`
4. Φορτώστε το schema και τα seed δεδομένα:
   - `psql "$DATABASE_URL" -f db/init.sql`
   - `psql "$DATABASE_URL" -f db/seed.sql`
5. Εκκινήστε backend και frontend:
   - Backend: `npm run dev`
   - Frontend: `npm run client`

## Scripts
- `npm start` - εκκινεί τον backend server
- `npm run dev` - εκκινεί τον backend server με nodemon
- `npm run client` - εκκινεί το React frontend
- `npm run install-all` - εγκαθιστά dependencies backend και frontend

## Προτεινόμενο εγχειρίδιο ανάλυσης και σχεδιασμού
Δείτε το `design.md` για προτάσεις περιεχομένου εγχειριδίου, αρχιτεκτονική και use cases.
