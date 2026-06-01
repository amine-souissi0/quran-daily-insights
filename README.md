# Quran Daily Insights

One authentic Quran reflection per day based on trusted Islamic sources.

## Mission

Provide daily Quran reflections grounded in classical tafsir, linguistic analysis, practical guidance, and carefully verified observations — with scholarly accuracy prioritized over engagement metrics.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 · TypeScript · Tailwind CSS · Shadcn-style UI |
| Database | PostgreSQL · Prisma ORM |
| Auth | NextAuth.js (credentials) |
| Deploy | Vercel |

## Content Distribution

- **40%** Classical Tafsir (Ibn Kathir, Tabari, Qurtubi, Baghawi, As-Sa'di)
- **30%** Linguistic & rhetorical reflections (Lisan al-Arab, Al-Mufradat)
- **20%** Practical life lessons
- **10%** Scientific/historical observations (with strict verification)

## Features

- Daily Verse & Verse of the Day
- Search Quran & Search Tafsir
- Daily Reflections archive
- Bookmarks & User Notes
- Arabic RTL + English support
- Share Cards & Open Graph images
- Admin Dashboard (review, approve, edit, citation verification)
- Source Explorer & Citation Viewer
- SEO: structured data, sitemap, bilingual metadata

## Quick Start

```bash
cd quran-daily-insights

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit DATABASE_URL and AUTH_SECRET

# Start PostgreSQL (Docker)
docker run -d --name qdi-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=quran_daily_insights \
  -p 5432:5432 postgres:16

# Run migrations & seed
npx prisma migrate dev --name init
npx tsx prisma/seed.ts

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Default admin:** `admin@qurandaily.com` / `admin123!`

## AI Content Workflow

Before any reflection is published:

1. Retrieve source material from trusted references
2. Verify source authenticity
3. Generate structured summary (40/30/20/10 weighting)
4. Label confidence level per section
5. Store citations with source references
6. Submit for admin moderation — **never auto-published**

## Source Policy

Only recognized sources are used. Prohibited:

- Fabricated hadith
- Weak references presented as facts
- Sensational miracle claims
- Unsupported scientific miracle claims
- AI hallucinations

Uncertain scientific content displays: *"This is a contemporary observation and not an established tafsir."*

## Project Structure

```
quran-daily-insights/
├── prisma/
│   ├── schema.prisma      # Verse, Reflection, Citation, User models
│   └── seed.ts            # Trusted sources + sample reflection
├── src/
│   ├── app/
│   │   ├── page.tsx       # Daily reflection (home)
│   │   ├── reflections/   # Archive + detail pages
│   │   ├── search/        # Quran & tafsir search
│   │   ├── sources/       # Source explorer
│   │   ├── admin/         # Moderation dashboard
│   │   └── api/           # REST endpoints
│   ├── components/
│   │   ├── reflection/    # Verse card, sections, actions
│   │   └── layout/        # Header, footer, RTL locale
│   └── lib/
│       ├── auth.ts          # NextAuth config
│       ├── content-service.ts  # AI workflow + policy validation
│       └── queries.ts       # Database queries
```

## Deploy to Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables: `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`
4. Use Vercel Postgres or external PostgreSQL
5. Run `npx prisma migrate deploy` in build step

## License

Private — scholarly content requires human review before publication.
