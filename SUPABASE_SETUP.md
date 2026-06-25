# 🗄️ Supabase Setup & Configuration Guide

This document explains how your Student Registration Application uses Supabase and how to manage it.

---

## 📊 Database Schema

Your Supabase project has three main tables:

### 1. Users Table
Stores user accounts (teachers and assistants)

```sql
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  username VARCHAR(255) UNIQUE NOT NULL,
  name TEXT,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_signed_in TIMESTAMP DEFAULT NOW()
);
```

**Fields:**
- `id` - Unique user identifier
- `email` - User's email (used for login)
- `username` - Unique username
- `password_hash` - Hashed password (bcrypt)
- `name` - User's full name
- `role` - User role ('user' or 'admin')
- `created_at` - Account creation date
- `updated_at` - Last update date
- `last_signed_in` - Last login time

### 2. Classes Table
Stores class/group information

```sql
CREATE TABLE classes (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Fields:**
- `id` - Unique class identifier
- `user_id` - Owner of the class (foreign key to users)
- `class_name` - Name of the class (e.g., "الصف الأول الإعدادي 2027")
- `created_at` - Class creation date
- `updated_at` - Last update date

### 3. Students Table
Stores student information

```sql
CREATE TABLE students (
  id BIGSERIAL PRIMARY KEY,
  class_id BIGINT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_name VARCHAR(255) NOT NULL,
  student_phone VARCHAR(20),
  parent_phone VARCHAR(20),
  school_name VARCHAR(255),
  address TEXT,
  row_number INT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Fields:**
- `id` - Unique student identifier
- `class_id` - Class the student belongs to
- `student_name` - Student's name (اسم الطالب)
- `student_phone` - Student's phone (رقم الموبيل الطالب)
- `parent_phone` - Parent's phone (رقم الموبيل ولي الامر)
- `school_name` - School name (اسم المدرسة)
- `address` - Student's address (المحل)
- `row_number` - Auto-generated row number in table
- `created_at` - Record creation date
- `updated_at` - Last update date

---

## 🔑 Environment Variables

Your application needs these Supabase credentials:

```env
# Supabase Configuration
SUPABASE_URL=https://wmrhxogkxubrjdrcevza.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key_here
```

### Where to Find These:

1. Go to [supabase.com](https://supabase.com)
2. Log in to your account
3. Select your project "Students-Registration"
4. Click **Settings** (gear icon)
5. Click **API** tab
6. You'll see:
   - **Project URL** → Use as `SUPABASE_URL`
   - **Service Role Key** → Use as `SUPABASE_SERVICE_KEY`

---

## 🔐 Security & Best Practices

### 1. Protect Your Service Role Key

⚠️ **CRITICAL**: Your Service Role Key is like a master password!

- ✅ Store ONLY in environment variables
- ✅ Never commit to GitHub
- ✅ Never share with anyone
- ❌ Never put in client-side code
- ❌ Never log it

### 2. Password Security

- Passwords are hashed with bcrypt (10 rounds)
- Never stored in plain text
- Cannot be recovered (only reset)

### 3. Data Isolation

- Each user only sees their own classes
- Each class only shows its own students
- Enforced at database and application level

### 4. Backups

Supabase automatically backs up your data:
- ✅ Daily backups (free tier)
- ✅ 7-day retention
- ✅ Point-in-time recovery available

---

## 📱 Managing Users

### Add a New User (Teacher/Assistant)

Users sign up through the application:
1. Go to your app URL
2. Click "إنشاء حساب جديد" (Create New Account)
3. Enter email, username, password
4. Account is created automatically

### Promote User to Admin

To make a user an admin:

1. Go to Supabase dashboard
2. Go to **SQL Editor**
3. Run this query:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'teacher@example.com';
```

### Reset User Password

Users can reset their own password through the app (if implemented). To manually reset:

1. Use the app's password reset feature, or
2. Delete the user and have them sign up again

### Delete a User

```sql
DELETE FROM users WHERE id = 123;
```

This automatically deletes all their classes and students (CASCADE delete).

---

## 📊 Managing Data

### View All Users

```sql
SELECT id, email, username, name, role, created_at FROM users;
```

### View All Classes

```sql
SELECT c.id, c.class_name, u.email, c.created_at
FROM classes c
JOIN users u ON c.user_id = u.id
ORDER BY c.created_at DESC;
```

### View All Students in a Class

```sql
SELECT * FROM students
WHERE class_id = 123
ORDER BY row_number ASC;
```

### Export Data to CSV

1. Go to Supabase SQL Editor
2. Run your query
3. Click **Download** button
4. Select CSV format

---

## 🔄 Backing Up Your Data

### Automatic Backups

Supabase creates automatic backups:
- Stored for 7 days (free tier)
- Accessible via Supabase dashboard

### Manual Backup

To manually backup your data:

1. Go to Supabase dashboard
2. Go to **Backups** section
3. Click **Create Backup**
4. Wait for completion
5. Download if needed

### Restore from Backup

1. Go to **Backups**
2. Click the backup you want to restore
3. Click **Restore**
4. Confirm (this will overwrite current data)

---

## 📈 Monitoring & Performance

### Check Database Health

1. Go to Supabase dashboard
2. Go to **Logs** section
3. View recent queries and errors

### Monitor Storage Usage

1. Go to **Settings** → **Usage**
2. See storage, bandwidth, and connection usage
3. Upgrade plan if needed

### Optimize Queries

Your tables have indexes on:
- `users.email` - For fast login
- `users.username` - For unique checks
- `classes.user_id` - For listing user's classes
- `students.class_id` - For listing class students

---

## 🚀 Scaling Your Application

### When to Upgrade Supabase Plan

- **Free Plan**: Good for testing (up to 500MB storage)
- **Pro Plan**: Recommended for production (100GB storage, better performance)

### Upgrade Steps

1. Go to Supabase dashboard
2. Go to **Settings** → **Billing**
3. Select **Pro** plan
4. Update payment method
5. Upgrade is instant

---

## 🆘 Troubleshooting

### "Invalid API Key" Error

**Cause**: Wrong or expired key

**Solution**:
1. Verify you're using Service Role Key (not Anon Key)
2. Go to Settings → API
3. Regenerate key if needed
4. Update environment variable

### "Connection Refused"

**Cause**: Supabase project is paused or down

**Solution**:
1. Go to Supabase dashboard
2. Check project status
3. If paused, click **Resume**
4. Wait 1-2 minutes for restart

### Slow Queries

**Cause**: Missing indexes or too much data

**Solution**:
1. Check query performance in Logs
2. Add indexes if needed
3. Upgrade to Pro plan for better performance

### Data Not Showing

**Cause**: User doesn't have access or data doesn't exist

**Solution**:
1. Verify user is logged in
2. Check user_id matches in database
3. Run SQL query to verify data exists

---

## 📞 Support & Resources

### Supabase Documentation
- https://supabase.com/docs
- https://supabase.com/docs/guides/database

### SQL Reference
- https://www.postgresql.org/docs/current/sql.html

### Getting Help
- Supabase Discord: https://discord.supabase.com
- GitHub Issues: https://github.com/supabase/supabase/issues

---

## ✅ Checklist for Production

Before going live:

- [ ] All environment variables are set
- [ ] Database backups are enabled
- [ ] Users can sign up and log in
- [ ] Data is being saved correctly
- [ ] Exports (PDF, Excel) work
- [ ] Performance is acceptable
- [ ] Security policies are in place
- [ ] Team members have access
- [ ] Monitoring is set up
- [ ] Support plan is in place

---

You now have complete control over your Supabase database and can manage all aspects of your application data! 🎉
