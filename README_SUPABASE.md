# 📚 Student Registration Application - Supabase Edition

A professional Arabic RTL student registration system powered by **Supabase**, **React**, and **Node.js**.

---

## 🎯 Overview

This application helps teachers and assistants manage student registrations with:

- ✅ **Email/Password Authentication** - Each user has their own secure account
- ✅ **Class Management** - Organize students by class/grade
- ✅ **Student Records** - Store complete student information
- ✅ **Data Export** - Export to PDF, Word, or Excel
- ✅ **Arabic RTL Support** - Full right-to-left interface
- ✅ **Supabase Backend** - Your data, your control

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│           Frontend (React + TypeScript)              │
│  - Login/Signup pages                               │
│  - Dashboard (class management)                      │
│  - Student registration form                        │
│  - Live table preview                               │
│  - Export functionality                             │
└────────────────┬────────────────────────────────────┘
                 │ tRPC API Calls
┌────────────────▼────────────────────────────────────┐
│         Backend (Node.js + Express)                  │
│  - Authentication service                           │
│  - tRPC routers                                      │
│  - PDF/Excel export                                 │
│  - Database queries                                 │
└────────────────┬────────────────────────────────────┘
                 │ SQL Queries
┌────────────────▼────────────────────────────────────┐
│      Supabase (PostgreSQL + Auth)                    │
│  - Users table                                       │
│  - Classes table                                     │
│  - Students table                                    │
│  - Automatic backups                                │
└─────────────────────────────────────────────────────┘
```

---

## 📦 Project Structure

```
student_registration_app/
├── client/                          # React Frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.tsx           # Login page
│   │   │   ├── Signup.tsx          # Signup page
│   │   │   ├── Dashboard.tsx       # Class management
│   │   │   ├── ClassDetail.tsx     # Student management
│   │   │   └── Home.tsx            # Landing page
│   │   ├── components/             # Reusable UI components
│   │   ├── lib/                    # Utilities
│   │   └── index.css               # Global styles (RTL)
│   └── index.html
│
├── server/                          # Node.js Backend
│   ├── auth-service.ts             # Authentication logic
│   ├── supabase.ts                 # Supabase client
│   ├── supabase-db.ts              # Database queries
│   ├── supabase-routers.ts         # tRPC routers
│   ├── export.ts                   # PDF/Excel export
│   ├── routers.ts                  # Main tRPC router
│   └── _core/                      # Framework code
│
├── drizzle/                         # Database schema (legacy)
├── shared/                          # Shared types
│
├── DEPLOYMENT_GUIDE.md             # How to deploy
├── SUPABASE_SETUP.md               # Database documentation
├── QUICK_START.md                  # User guide
├── DATA_STORAGE_GUIDE.md           # Data backup info
├── package.json                    # Dependencies
└── vite.config.ts                  # Build configuration
```

---

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 22+
- pnpm (package manager)
- Supabase account with project created
- Git (for deployment)

### 2. Install Dependencies

```bash
cd student_registration_app
pnpm install
```

### 3. Set Environment Variables

Create `.env.local` in the project root:

```env
SUPABASE_URL=https://wmrhxogkxubrjdrcevza.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key_here
VITE_APP_TITLE=Student Registration
```

### 4. Run Development Server

```bash
pnpm dev
```

Server runs at: `http://localhost:5173`

### 5. Build for Production

```bash
pnpm build
```

Output: `dist/` folder (ready to deploy)

---

## 🔐 Authentication

### Sign Up

```
POST /api/trpc/auth.signup
{
  "email": "teacher@example.com",
  "username": "teacher_name",
  "password": "secure_password",
  "name": "Teacher Full Name"
}
```

### Sign In

```
POST /api/trpc/auth.signin
{
  "email": "teacher@example.com",
  "password": "secure_password"
}
```

Response includes JWT token for subsequent requests.

---

## 📊 Database Schema

### Users Table
```sql
- id (BIGSERIAL PRIMARY KEY)
- email (VARCHAR UNIQUE)
- password_hash (VARCHAR)
- username (VARCHAR UNIQUE)
- name (TEXT)
- role (VARCHAR) - 'user' or 'admin'
- created_at, updated_at, last_signed_in
```

### Classes Table
```sql
- id (BIGSERIAL PRIMARY KEY)
- user_id (BIGINT FK → users)
- class_name (VARCHAR)
- created_at, updated_at
```

### Students Table
```sql
- id (BIGSERIAL PRIMARY KEY)
- class_id (BIGINT FK → classes)
- student_name (VARCHAR)
- student_phone (VARCHAR)
- parent_phone (VARCHAR)
- school_name (VARCHAR)
- address (TEXT)
- row_number (INT)
- created_at, updated_at
```

---

## 🔌 API Endpoints

### Classes

```
POST   /api/trpc/classes.create     - Create class
GET    /api/trpc/classes.list       - List user's classes
DELETE /api/trpc/classes.delete     - Delete class
```

### Students

```
POST   /api/trpc/students.create    - Add student
GET    /api/trpc/students.list      - List class students
POST   /api/trpc/students.update    - Update student
DELETE /api/trpc/students.delete    - Delete student
POST   /api/trpc/students.exportPDF - Export to PDF
POST   /api/trpc/students.exportDOC - Export to Word
POST   /api/trpc/students.exportExcel - Export to Excel
```

---

## 🎨 Features

### 1. User Management
- ✅ Email/password signup
- ✅ Secure login
- ✅ Session management
- ✅ User profiles

### 2. Class Management
- ✅ Create multiple classes
- ✅ Name classes (e.g., "الصف الأول الإعدادي 2027")
- ✅ Delete classes
- ✅ View all classes

### 3. Student Registration
- ✅ Add students to classes
- ✅ Auto-generated row numbers
- ✅ Store phone numbers (student & parent)
- ✅ School name and address
- ✅ Edit student information
- ✅ Delete students

### 4. Data Export
- ✅ **PDF Export** - Professional document for printing
- ✅ **Word Export** - Editable document
- ✅ **Excel Export** - Spreadsheet for analysis

### 5. User Interface
- ✅ Arabic RTL support
- ✅ Responsive design (mobile/tablet/desktop)
- ✅ Professional styling
- ✅ Toast notifications
- ✅ Loading states

---

## 🛠️ Development

### Available Commands

```bash
# Development
pnpm dev              # Start dev server

# Building
pnpm build            # Build for production
pnpm preview          # Preview production build

# Testing
pnpm test             # Run tests
pnpm test:ui          # Test UI

# Code Quality
pnpm check            # TypeScript check
pnpm format           # Format code
```

### Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, tRPC
- **Database**: Supabase (PostgreSQL)
- **Authentication**: bcryptjs + JWT
- **Export**: PDFKit, docx, xlsx
- **Build**: Vite
- **Testing**: Vitest

---

## 📝 File Descriptions

### Key Files

| File | Purpose |
|------|---------|
| `server/auth-service.ts` | Email/password authentication |
| `server/supabase.ts` | Supabase client setup |
| `server/supabase-db.ts` | Database query helpers |
| `server/supabase-routers.ts` | tRPC API routes |
| `server/export.ts` | PDF/Excel export logic |
| `client/src/pages/Login.tsx` | Login page |
| `client/src/pages/Signup.tsx` | Signup page |
| `client/src/pages/Dashboard.tsx` | Class management |
| `client/src/pages/ClassDetail.tsx` | Student management |

---

## 🚀 Deployment

### Deploy to Vercel

```bash
# 1. Push to GitHub
git push origin main

# 2. Go to vercel.com
# 3. Import your GitHub repository
# 4. Add environment variables
# 5. Deploy!
```

See `DEPLOYMENT_GUIDE.md` for detailed instructions.

### Deploy to Netlify

```bash
# 1. Push to GitHub
git push origin main

# 2. Go to netlify.com
# 3. Connect your GitHub repository
# 4. Add environment variables
# 5. Deploy!
```

---

## 🔒 Security

### Best Practices

- ✅ Passwords hashed with bcrypt
- ✅ JWT tokens for sessions
- ✅ Environment variables for secrets
- ✅ SQL injection prevention
- ✅ CORS configured
- ✅ HTTPS enforced (on deployment)

### What NOT to Do

- ❌ Never commit `.env.local` to GitHub
- ❌ Never share your Service Role Key
- ❌ Never log sensitive data
- ❌ Never use weak passwords
- ❌ Never disable HTTPS

---

## 📊 Monitoring

### Supabase Dashboard

Monitor your application:
- Database performance
- Query logs
- Storage usage
- User activity
- Backups

### Deployment Logs

- **Vercel**: Deployments → Logs
- **Netlify**: Deploys → Deploy log

---

## 🆘 Troubleshooting

### Common Issues

**"Invalid API Key"**
- Verify `SUPABASE_SERVICE_KEY` is correct
- Check it's not expired
- Regenerate if needed

**"Connection Refused"**
- Check Supabase project is active
- Verify internet connection
- Check firewall settings

**"Build Fails"**
- Clear `node_modules` and reinstall
- Check Node.js version (22+)
- Verify environment variables

**"Slow Performance"**
- Check database indexes
- Monitor Supabase logs
- Upgrade to Pro plan if needed

---

## 📚 Documentation

- `DEPLOYMENT_GUIDE.md` - How to deploy to Vercel/Netlify
- `SUPABASE_SETUP.md` - Database management
- `QUICK_START.md` - User guide
- `DATA_STORAGE_GUIDE.md` - Backup and migration

---

## 📞 Support

### Resources

- [Supabase Docs](https://supabase.com/docs)
- [React Docs](https://react.dev)
- [Node.js Docs](https://nodejs.org/docs)
- [tRPC Docs](https://trpc.io)

### Getting Help

1. Check documentation files
2. Review error messages
3. Check Supabase logs
4. Check deployment logs
5. Contact support

---

## 📄 License

This project is provided as-is for educational and professional use.

---

## ✨ Features Roadmap

- [ ] Password reset via email
- [ ] Share classes with other users
- [ ] Student photos/avatars
- [ ] Attendance tracking
- [ ] Grade management
- [ ] SMS notifications
- [ ] Mobile app
- [ ] Advanced reporting

---

## 🎉 Ready to Deploy!

Your application is ready for production. Follow the `DEPLOYMENT_GUIDE.md` to get started!

**Happy teaching! 📚**
