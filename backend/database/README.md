# Database Setup

1. **Create database** (if not exists):
   `psql -U postgres -c "CREATE DATABASE smart_blood_bank;"`

2. **Run schema**:
   `psql -U postgres -d smart_blood_bank -f backend/database/schema.sql`

3. **(Optional) Seed data**:
   `psql -U postgres -d smart_blood_bank -f backend/database/seed.sql`

4. **Update `.env`** with your database credentials.

5. **Start backend**:
   `cd backend && npm run dev`