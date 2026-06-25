# 🚀 Deployment Guide - Student Registration Application

This guide will help you deploy your Supabase-powered student registration application to **Vercel** or **Netlify**.

---

## 📋 Prerequisites

Before deploying, make sure you have:

1. ✅ **Supabase Account** - Already created with your project
2. ✅ **GitHub Account** - For connecting your repository
3. ✅ **Vercel or Netlify Account** - For hosting
4. ✅ **Your Supabase Credentials**:
   - Project URL: `https://wmrhxogkxubrjdrcevza.supabase.co`
   - Service Role Key: (your private key)
   - Anon Key: (from Settings → API)

---

## 🔧 Option 1: Deploy to Vercel (Recommended)

Vercel is optimized for Node.js applications and provides the best performance for this app.

### Step 1: Push Code to GitHub

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: Student Registration App with Supabase"

# Create a new repository on GitHub at https://github.com/new
# Then push your code:
git remote add origin https://github.com/YOUR_USERNAME/student-registration-app.git
git branch -M main
git push -u origin main
```

### Step 2: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **"New Project"**
3. Click **"Import Git Repository"**
4. Select your GitHub repository
5. Click **"Import"**

### Step 3: Configure Environment Variables

In the Vercel dashboard:

1. Go to **Settings** → **Environment Variables**
2. Add the following variables:

| Variable Name | Value |
|---------------|-------|
| `SUPABASE_URL` | `https://wmrhxogkxubrjdrcevza.supabase.co` |
| `SUPABASE_SERVICE_KEY` | Your Service Role Key from Supabase |
| `VITE_APP_TITLE` | `Student Registration` |

**Important**: Make sure these variables are available in:
- ✅ Production
- ✅ Preview
- ✅ Development

### Step 4: Deploy

1. Click **"Deploy"**
2. Wait for the build to complete (usually 2-5 minutes)
3. Your app will be available at: `https://your-project-name.vercel.app`

### Step 5: Custom Domain (Optional)

1. In Vercel dashboard, go to **Settings** → **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions
4. SSL certificate will be automatically created

---

## 🌐 Option 2: Deploy to Netlify

Netlify is another excellent option with easy setup.

### Step 1: Push Code to GitHub

(Same as Vercel - see Step 1 above)

### Step 2: Connect to Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click **"New site from Git"**
3. Select **GitHub**
4. Authorize Netlify to access your GitHub account
5. Select your repository
6. Click **"Deploy site"**

### Step 3: Configure Build Settings

Netlify should auto-detect these settings, but verify:

- **Build command**: `pnpm build`
- **Publish directory**: `dist`
- **Node version**: `22` (or latest)

### Step 4: Add Environment Variables

1. Go to **Site settings** → **Build & deploy** → **Environment**
2. Add the same variables as Vercel:

| Variable Name | Value |
|---------------|-------|
| `SUPABASE_URL` | `https://wmrhxogkxubrjdrcevza.supabase.co` |
| `SUPABASE_SERVICE_KEY` | Your Service Role Key |
| `VITE_APP_TITLE` | `Student Registration` |

### Step 5: Trigger Deploy

1. Click **"Trigger deploy"** → **"Deploy site"**
2. Wait for build to complete
3. Your app will be available at the provided URL

### Step 6: Custom Domain (Optional)

1. Go to **Site settings** → **Domain management**
2. Click **"Add custom domain"**
3. Follow DNS instructions
4. SSL is automatic

---

## 🔐 Security Best Practices

### 1. Protect Your Service Role Key

⚠️ **IMPORTANT**: Your Service Role Key is sensitive!

- ✅ Store it ONLY in environment variables
- ✅ Never commit it to GitHub
- ❌ Never share it publicly
- ❌ Never put it in client-side code

### 2. Environment Variables

Make sure your `.env.local` file is in `.gitignore`:

```bash
# .gitignore
.env.local
.env.*.local
```

### 3. Supabase Row-Level Security (RLS)

For production, enable RLS on your tables:

1. Go to Supabase dashboard
2. Go to **Authentication** → **Policies**
3. Enable RLS on `users`, `classes`, and `students` tables
4. Create policies to ensure users can only access their own data

Example policy for `students` table:
```sql
CREATE POLICY "Users can only access their own students"
ON students
FOR ALL
USING (
  class_id IN (
    SELECT id FROM classes WHERE user_id = auth.uid()
  )
);
```

---

## 📊 Monitoring & Logs

### Vercel

- Go to **Deployments** to see build logs
- Go to **Functions** to see runtime logs
- Check **Analytics** for performance metrics

### Netlify

- Go to **Deploys** to see build logs
- Check **Analytics** for performance data
- Use **Functions** tab for serverless logs

### Supabase

- Go to your project dashboard
- Check **Logs** for database queries
- Monitor **Performance** metrics

---

## 🐛 Troubleshooting

### Build Fails with "pnpm not found"

**Solution**: Ensure `pnpm` is specified in your build environment:

For Vercel:
- Go to **Settings** → **General**
- Set **Node Version** to `22`

For Netlify:
- Add to `netlify.toml`:
```toml
[build]
  command = "pnpm install && pnpm build"
  publish = "dist"
  node_version = "22"
```

### Environment Variables Not Working

**Solution**: 
1. Verify variables are set in deployment platform
2. Redeploy after adding variables
3. Check that variable names match exactly

### Supabase Connection Errors

**Solution**:
1. Verify `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` are correct
2. Check Supabase project is active (not paused)
3. Verify database tables exist
4. Check Supabase logs for errors

### "Invalid API Key" Error

**Solution**:
1. Make sure you're using **Service Role Key** (not Anon Key)
2. Check the key hasn't been rotated
3. Regenerate key if needed in Supabase Settings → API

---

## 📈 Performance Optimization

### 1. Database Indexing

Your tables already have indexes on:
- `users.email` and `users.username`
- `classes.user_id`
- `students.class_id`

### 2. Caching

Consider adding caching headers in your deployment:

**Vercel** (`vercel.json`):
```json
{
  "headers": [
    {
      "source": "/api/trpc/:path*",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "no-cache"
        }
      ]
    }
  ]
}
```

### 3. Database Optimization

- Keep your Supabase project on a paid plan for production
- Monitor query performance in Supabase logs
- Add more indexes if needed for slow queries

---

## 🔄 Continuous Deployment

Both Vercel and Netlify support automatic deployments:

1. **Push to GitHub** → Automatic build and deploy
2. **Pull Requests** → Preview deployments
3. **Rollback** → Easy version management

---

## 📞 Getting Help

### Vercel Support
- Documentation: https://vercel.com/docs
- Support: https://vercel.com/support

### Netlify Support
- Documentation: https://docs.netlify.com
- Support: https://support.netlify.com

### Supabase Support
- Documentation: https://supabase.com/docs
- Support: https://supabase.com/support

---

## ✅ Deployment Checklist

Before deploying to production:

- [ ] All environment variables are set
- [ ] Supabase project is active and accessible
- [ ] Database tables are created and populated
- [ ] Authentication is working (signup/login)
- [ ] File exports (PDF, Excel) are working
- [ ] Custom domain is configured (if needed)
- [ ] SSL certificate is active
- [ ] Monitoring and logging are enabled
- [ ] Backup strategy is in place
- [ ] Team members have access

---

## 🎉 You're Ready!

Your application is now deployed and ready for use. Share the URL with your teachers and assistants to start managing student registrations!

**Next Steps:**
1. Test the application thoroughly
2. Set up regular backups in Supabase
3. Monitor performance and logs
4. Add team members as needed
5. Plan for scaling if needed

Good luck! 🚀
