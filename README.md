# 📧 MailBlast — MERN Bulk Mail Application
## Complete Step-by-Step Setup Guide

---

## 📁 FOLDER STRUCTURE (What to Create)

```
bulk-mail-app/
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Email.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── email.js
│   ├── .env             ← You create this (copy from .env.example)
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Auth.css
        │   ├── ComposeMail.css
        │   ├── ComposeMail.js
        │   ├── Dashboard.css
        │   ├── Dashboard.js
        │   ├── EmailHistory.css
        │   ├── EmailHistory.js
        │   ├── Layout.css
        │   ├── Layout.js
        │   ├── Login.js
        │   └── Register.js
        ├── context/
        │   └── AuthContext.js
        ├── api.js
        ├── App.js
        ├── index.css
        └── index.js
```

---

## ✅ PREREQUISITES — Install These First

Before starting, make sure you have these installed on your computer:

### 1. Node.js (v18 or higher)
- Download from: https://nodejs.org
- After install, verify: open Terminal/Command Prompt and run:
  ```
  node --version
  npm --version
  ```
  You should see version numbers like `v18.x.x` and `9.x.x`

### 2. MongoDB
**Option A — MongoDB Compass (Recommended for beginners):**
- Download from: https://www.mongodb.com/try/download/community
- Install and open MongoDB Compass
- Click "Connect" (default localhost:27017)
- The database `bulkmail` will be created automatically when the app runs

**Option B — MongoDB Atlas (Cloud, no install needed):**
- Go to https://cloud.mongodb.com
- Create a free account → Create a free cluster
- Click "Connect" → "Connect your application"
- Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/bulkmail`)
- Use this string in your `.env` file instead of the localhost one

### 3. Gmail App Password (for sending real emails)
If you have 2-Factor Authentication on Gmail:
1. Go to https://myaccount.google.com/security
2. Under "2-Step Verification" → click "App passwords"
3. Select "Mail" and "Windows Computer" (or your device)
4. Click Generate — copy the 16-character password
5. Use this password in your `.env` file (NOT your regular Gmail password)

**For Testing Only — Use Mailtrap (No real emails sent):**
- Go to https://mailtrap.io — create free account
- Go to Inbox → SMTP Settings → copy Host, Port, Username, Password

---

## 🚀 STEP-BY-STEP SETUP

### STEP 1 — Create the Project Folder

Open Terminal (Mac/Linux) or Command Prompt (Windows):

```bash
# Go to your Desktop or any folder you prefer
cd Desktop

# Create the main folder
mkdir bulk-mail-app
cd bulk-mail-app
```

---

### STEP 2 — Set Up the Backend

```bash
# Go into the backend folder
cd backend

# Install all dependencies
npm install
```

This will install: express, mongoose, nodemailer, multer, xlsx, bcryptjs, jsonwebtoken, cors, dotenv, nodemon

---

### STEP 3 — Create the .env File (IMPORTANT!)

Inside the `backend/` folder, create a file called `.env` (no extension):

**On Windows:** Right-click → New → Text Document → rename it to `.env` (remove `.txt`)
**On Mac/Linux:** `touch .env`

Copy and paste this into it — fill in your own values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/bulkmail
JWT_SECRET=mySecretKey123ChangeThis

# For Gmail (use App Password if 2FA is on):
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password

# For Mailtrap (testing only - no real emails):
# EMAIL_HOST=smtp.mailtrap.io
# EMAIL_PORT=2525
# EMAIL_USER=your_mailtrap_user
# EMAIL_PASS=your_mailtrap_password
```

⚠️ NEVER share or push your `.env` file to GitHub!

---

### STEP 4 — Copy All Backend Code Files

Using the provided code files, place them in these exact locations:

| File | Goes in |
|------|---------|
| `server.js` | `backend/` |
| `package.json` | `backend/` |
| `models/Email.js` | `backend/models/` |
| `models/User.js` | `backend/models/` |
| `routes/auth.js` | `backend/routes/` |
| `routes/email.js` | `backend/routes/` |
| `middleware/auth.js` | `backend/middleware/` |

Create folders if they don't exist:
```bash
mkdir models routes middleware
```

---

### STEP 5 — Set Up the Frontend

Open a **new terminal window** (keep the old one open):

```bash
# From the bulk-mail-app folder:
cd frontend

# Install all React dependencies
npm install
```

This installs: react, react-router-dom, axios, react-hot-toast, xlsx

---

### STEP 6 — Copy All Frontend Code Files

Place files in these exact locations inside `frontend/`:

| File | Goes in |
|------|---------|
| `public/index.html` | `frontend/public/` |
| `src/index.js` | `frontend/src/` |
| `src/index.css` | `frontend/src/` |
| `src/App.js` | `frontend/src/` |
| `src/api.js` | `frontend/src/` |
| `src/context/AuthContext.js` | `frontend/src/context/` |
| `src/components/Login.js` | `frontend/src/components/` |
| `src/components/Register.js` | `frontend/src/components/` |
| `src/components/Auth.css` | `frontend/src/components/` |
| `src/components/Layout.js` | `frontend/src/components/` |
| `src/components/Layout.css` | `frontend/src/components/` |
| `src/components/Dashboard.js` | `frontend/src/components/` |
| `src/components/Dashboard.css` | `frontend/src/components/` |
| `src/components/ComposeMail.js` | `frontend/src/components/` |
| `src/components/ComposeMail.css` | `frontend/src/components/` |
| `src/components/EmailHistory.js` | `frontend/src/components/` |
| `src/components/EmailHistory.css` | `frontend/src/components/` |

Create folders if they don't exist:
```bash
mkdir src/context src/components
```

---

### STEP 7 — Start the Backend Server

In Terminal 1 (inside `backend/` folder):

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected
🚀 Server running on http://localhost:5000
```

If you see a MongoDB error → Make sure MongoDB Compass is open and connected.

---

### STEP 8 — Start the Frontend

In Terminal 2 (inside `frontend/` folder):

```bash
npm start
```

Your browser will automatically open: **http://localhost:3000**

---

## 🖥️ HOW TO USE THE APP

### 1. Create an Account
- Go to http://localhost:3000/register
- Enter your name, email, and password
- You'll be automatically logged in

### 2. Compose & Send Bulk Email

**Method A — Type emails manually:**
- Go to "Compose" page
- Type recipient emails in the input box
- Press Enter, comma, or space after each email
- You can also paste multiple emails (comma/space separated)

**Method B — Upload Excel/CSV:**
- Click the "📂 Drop Excel/CSV here" area
- Select your `.xlsx`, `.xls`, or `.csv` file
- The app will automatically scan ALL cells in ALL sheets
- Any valid email addresses found will be added as recipients

**Then:**
- Fill in the Subject and Email Body
- Click "Send to X Recipients"
- Watch the real-time result showing sent/failed counts

### 3. View Email History
- Go to "History" page
- Click any campaign to see full details:
  - Which recipients got the email
  - Which failed and why
  - Delivery rate percentage

---

## 📊 EXCEL FILE FORMAT

Your Excel file can have ANY format. Examples:

**Format 1 — Single column:**
```
Email
user1@gmail.com
user2@gmail.com
user3@gmail.com
```

**Format 2 — Multiple columns (emails anywhere):**
```
Name        | Age | Email               | City
John Doe    | 25  | john@gmail.com      | Chennai
Jane Smith  | 30  | jane@outlook.com    | Mumbai
```

**Format 3 — Messy data (still works!):**
The scanner checks EVERY cell in EVERY sheet for valid email format — no matter where they are.

---

## 🔧 TROUBLESHOOTING

### "MongoDB connection failed"
- Make sure MongoDB Compass is open
- Or check your `.env` MONGO_URI is correct

### "Email not sending"
- Check EMAIL_USER and EMAIL_PASS in `.env`
- For Gmail: use App Password (not your real password)
- Try Mailtrap first to test without real emails

### "CORS error" in browser
- Make sure backend is running on port 5000
- Check `server.js` has `origin: 'http://localhost:3000'`

### Frontend shows blank page
- Check browser console (F12 → Console) for errors
- Make sure you're in the `frontend/` folder when running `npm start`

### "npm install" fails
- Delete `node_modules` folder and `package-lock.json`
- Run `npm install` again

---

## 🌐 API ENDPOINTS REFERENCE

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/email/parse-excel` | Upload Excel → extract emails |
| POST | `/api/email/send` | Send bulk emails |
| GET | `/api/email/history` | Get email history (paginated) |
| GET | `/api/email/history/:id` | Get single campaign details |

---

## 📱 RESPONSIVE DESIGN

The app is fully responsive:
- **Desktop (1024px+):** Sidebar navigation + two-column compose layout
- **Tablet (768px):** Stacked layouts, still sidebar accessible
- **Mobile (<768px):** Hamburger menu, single-column layout, touch-friendly

---

## 🚢 DEPLOYMENT (Optional)

### Deploy Backend to Render.com (Free):
1. Push your code to GitHub
2. Go to https://render.com → New Web Service
3. Connect your GitHub repo
4. Set Root Directory: `backend`
5. Build Command: `npm install`
6. Start Command: `npm start`
7. Add all `.env` variables in the "Environment" section

### Deploy Frontend to Vercel (Free):
1. Go to https://vercel.com → New Project
2. Connect your GitHub repo
3. Set Root Directory: `frontend`
4. Add env variable: `REACT_APP_API_URL=https://your-render-url.com/api`
5. Deploy!

---

## 📦 TECHNOLOGIES USED

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 | UI framework |
| Routing | React Router v6 | Page navigation |
| HTTP Client | Axios | API calls |
| Notifications | React Hot Toast | Success/error alerts |
| Excel Parsing | SheetJS (xlsx) | Read Excel/CSV files |
| Backend | Node.js + Express | REST API server |
| Database | MongoDB + Mongoose | Store email logs & users |
| Email | Nodemailer | Send emails via SMTP |
| Auth | JWT + bcrypt | Secure authentication |
| File Upload | Multer | Handle file uploads |

---

Built with ❤️ — MERN Stack Bulk Mail Application
