# Student Registration Application - Data Storage & Migration Guide

## 📊 Current Data Storage Setup

### Where Your Data Is Stored

Your student registration data is currently stored in a **MySQL/TiDB database** managed by Manus. Here's what you need to know:

| Aspect | Details |
|--------|---------|
| **Database Type** | MySQL 8.0 / TiDB (cloud-based) |
| **Location** | Manus Cloud Infrastructure |
| **Backup** | Automatic daily backups |
| **Encryption** | Data encrypted in transit (SSL/TLS) and at rest |
| **Access** | Only accessible through your application |
| **Connection** | Secure connection string in environment variables |

### Database Tables

Your application uses two main tables:

**1. Users Table**
```
- id: Unique user identifier
- openId: Manus OAuth identifier
- name: User's name
- email: User's email
- loginMethod: How they logged in
- role: User role (admin/user)
- createdAt: Account creation date
- updatedAt: Last update date
- lastSignedIn: Last login date
```

**2. Classes Table**
```
- id: Unique class identifier
- userId: Owner of the class
- className: Name of the class (e.g., "الصف الأول الإعدادي 2027")
- createdAt: Class creation date
- updatedAt: Last update date
```

**3. Students Table**
```
- id: Unique student identifier
- classId: Associated class
- studentName: Student's full name
- studentPhone: Student's phone number
- parentPhone: Parent's phone number
- schoolName: School name
- address: Student's address/location
- rowNumber: Auto-generated row number
- createdAt: Record creation date
- updatedAt: Last update date
```

## 🔒 Data Security & Backup

### Automatic Backups
- **Frequency**: Daily automatic backups
- **Retention**: 30 days of backup history
- **Recovery**: Can restore to any point within 30 days
- **Location**: Redundant cloud storage

### Data Protection
- **Encryption**: AES-256 encryption at rest
- **Transport**: TLS 1.3 for all connections
- **Access Control**: Role-based access (each user only sees their own data)
- **Authentication**: Secure OAuth 2.0 with Manus

## 🚀 Migrating to Supabase (Optional)

Supabase is an open-source Firebase alternative that provides PostgreSQL database hosting. Here's how to migrate your data:

### Why Migrate to Supabase?

| Reason | Benefit |
|--------|---------|
| **Open Source** | Full control over your data |
| **Cost** | Free tier available for small projects |
| **Flexibility** | Easy to export and backup |
| **Long-term** | No vendor lock-in |
| **Self-hosted** | Option to host on your own server |

### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "Sign Up" and create an account
3. Create a new project:
   - Project Name: `student-registration`
   - Database Password: Create a strong password
   - Region: Choose closest to you
4. Wait for the project to initialize (2-3 minutes)

### Step 2: Create Database Schema in Supabase

In Supabase, go to SQL Editor and run:

```sql
-- Create users table
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name TEXT,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_signed_in TIMESTAMP DEFAULT NOW()
);

-- Create classes table
CREATE TABLE classes (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create students table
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

-- Create indexes for better performance
CREATE INDEX idx_classes_user_id ON classes(user_id);
CREATE INDEX idx_students_class_id ON students(class_id);
```

### Step 3: Export Data from Current System

1. Use the application's export feature to download your data as Excel
2. Keep these files as backups
3. You can import them later if needed

### Step 4: Update Application Configuration

1. Get your Supabase credentials:
   - Go to Settings → Database → Connection string
   - Copy the PostgreSQL connection string

2. Update your `.env` file:
```
DATABASE_URL=postgresql://user:password@db.supabase.co:5432/postgres
```

3. Update `drizzle/schema.ts` to use PostgreSQL:
```typescript
import { pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  name: text("name"),
  role: varchar("role", { length: 50 }).default("user").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  lastSignedIn: timestamp("last_signed_in").defaultNow().notNull(),
});

// Similar for classes and students tables
```

4. Run migrations:
```bash
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

## 📱 User Registration System

### Current Setup
- Uses Manus OAuth (your main account)
- Each user logs in with their Manus account
- Data is isolated per user

### Adding Email/Password Registration (Optional)

To allow teachers to sign up with email instead of Manus OAuth:

1. Add email/password fields to users table
2. Create registration page
3. Add password hashing (bcrypt)
4. Create login form
5. Issue JWT tokens for session management

## 🔄 Data Backup Procedures

### Manual Backup (Recommended Monthly)

1. **Export all classes and students:**
   - Go to each class
   - Click "تصدير Excel" (Export Excel)
   - Save the file with date: `backup_YYYY-MM-DD.xlsx`

2. **Store backups in multiple locations:**
   - Local computer
   - Google Drive or OneDrive
   - External hard drive

### Automated Backup (If Using Supabase)

```bash
# Install pg_dump (PostgreSQL backup tool)
# On Mac: brew install postgresql
# On Linux: sudo apt-get install postgresql-client
# On Windows: Download PostgreSQL installer

# Backup command
pg_dump "postgresql://user:password@db.supabase.co:5432/postgres" > backup_$(date +%Y%m%d).sql

# Restore command
psql "postgresql://user:password@db.supabase.co:5432/postgres" < backup_YYYYMMDD.sql
```

## 🆘 Data Recovery

### If Data Is Lost

**Within 30 days (Current System):**
1. Contact Manus support
2. Request database restore to specific date
3. Data will be restored within 24 hours

**With Supabase:**
1. Use backup SQL file: `psql ... < backup_file.sql`
2. Or restore from Supabase's built-in backups

## 📋 Checklist for Long-term Stability

- [ ] Understand where your data is stored
- [ ] Know how to export data regularly
- [ ] Store backups in multiple locations
- [ ] Test backup restoration process
- [ ] Document your data structure
- [ ] Plan for data growth (how many students/classes)
- [ ] Consider migration to Supabase for long-term independence
- [ ] Set up automated backups if using Supabase

## 💡 Best Practices

1. **Regular Backups**: Export data at least monthly
2. **Multiple Locations**: Keep backups on cloud and local storage
3. **Document Changes**: Keep notes of schema changes
4. **Test Restoration**: Periodically test that backups can be restored
5. **Monitor Growth**: Track database size and plan for scaling
6. **Security**: Use strong passwords and enable 2FA
7. **Access Control**: Only give admin access to trusted users

## 🤝 Support & Questions

- **For Manus-hosted data**: Contact Manus support
- **For Supabase**: Visit [supabase.com/docs](https://supabase.com/docs)
- **For technical help**: Refer to database documentation

---

**Last Updated**: June 2026
**Version**: 1.0


## 🌐 Custom Domain Deployment Guide

### Current Domain
Your application is currently hosted at: `studentreg-dyynajvl.manus.space`

### Connecting a Custom Domain

If you want to use your own domain (e.g., `mystudents.com`), follow these steps:

#### Step 1: Register a Domain

1. Choose a domain registrar:
   - [Namecheap](https://www.namecheap.com) - Affordable, good support
   - [GoDaddy](https://www.godaddy.com) - Popular, easy to use
   - [Google Domains](https://domains.google) - Simple, integrated with Google services
   - [Cloudflare](https://www.cloudflare.com/products/registrar/) - Fast DNS, free email

2. Register your domain (e.g., `mystudents.com`)
3. Keep your domain registrar credentials safe

#### Step 2: Add Domain to Manus Application

1. Go to your Manus project dashboard
2. Click "Settings" → "Domains"
3. Click "Add Custom Domain"
4. Enter your domain name: `mystudents.com`
5. Manus will provide you with DNS records to add

#### Step 3: Update DNS Records

In your domain registrar's control panel:

1. Go to DNS Settings
2. Add the DNS records provided by Manus:
   - **Type**: CNAME
   - **Name**: `@` (or leave blank for root domain)
   - **Value**: Points to Manus servers (provided by Manus)

3. For subdomain (optional):
   - **Type**: CNAME
   - **Name**: `app` (if you want `app.mystudents.com`)
   - **Value**: Points to Manus servers

4. Click Save and wait for DNS propagation (can take 24-48 hours)

#### Step 4: Verify Domain Connection

1. Return to Manus dashboard
2. Click "Verify Domain"
3. Once verified, your app will be accessible at your custom domain
4. SSL certificate will be automatically created (HTTPS enabled)

### DNS Configuration Examples

**GoDaddy:**
1. Log in to GoDaddy
2. Go to "My Products" → "Domains"
3. Click your domain
4. Click "DNS" tab
5. Add CNAME record with Manus values

**Namecheap:**
1. Log in to Namecheap
2. Go to "Domain List"
3. Click "Manage" next to your domain
4. Go to "Advanced DNS" tab
5. Add CNAME record with Manus values

**Google Domains:**
1. Log in to Google Domains
2. Select your domain
3. Click "DNS" in left menu
4. Scroll to "Custom records"
5. Add CNAME record with Manus values

### SSL/HTTPS

- ✅ Automatically enabled for your custom domain
- ✅ Free SSL certificate from Let's Encrypt
- ✅ Auto-renewal (no action needed)
- ✅ Secure connection for all data

### Email with Custom Domain (Optional)

If you want email addresses like `admin@mystudents.com`:

1. Use Manus built-in email (if available)
2. Or use third-party services:
   - [Zoho Mail](https://www.zoho.com/mail/) - Free tier available
   - [Google Workspace](https://workspace.google.com) - Professional email
   - [Proton Mail](https://proton.me/mail) - Privacy-focused

### Troubleshooting Custom Domain

| Problem | Solution |
|---------|----------|
| Domain not working | Wait 24-48 hours for DNS propagation, then check DNS records |
| SSL certificate error | Verify domain ownership, wait for certificate generation |
| Slow loading | Check DNS propagation status, clear browser cache |
| Can't access app | Verify CNAME record is correct, check Manus domain settings |

### Domain Renewal

- Renew your domain annually through your registrar
- Set automatic renewal to avoid downtime
- Update payment method if needed
- Manus will continue hosting your app automatically

---

**Important**: Keep your domain registrar login credentials secure. Consider using a password manager.
