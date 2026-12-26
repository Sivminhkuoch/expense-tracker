# Expense Tracker

Full-stack Expense Tracker built with **React + Vite** (`frontend/`) and **Laravel** (`backend/`).

## Project Structure

```text
Expense-Tracker/
├── frontend/       # React + Vite (npm run dev)
├── backend/        # Laravel API (php artisan serve)
├── database.sql    # phpMyAdmin import script
└── README.md
```

## Setup

### 1. Database
Import `database.sql` in phpMyAdmin, or create the `expense_tracker` database in MySQL and run Laravel migrations:

```powershell
cd backend
php artisan migrate
```

### 2. Backend (Laravel API)
```powershell
cd backend
php artisan serve
```
API runs at `http://127.0.0.1:8000/api`.

### 3. Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
App runs at `http://localhost:5173`.
