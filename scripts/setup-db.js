import pg from 'pg';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbUser = process.env.DB_USER || process.env.USER || 'eventro';
const dbPassword = process.env.DB_PASSWORD || undefined;
const dbHost = process.env.DB_HOST || '/var/run/postgresql';
const dbPort = process.env.DB_PORT || 5432;
const dbName = process.env.DB_NAME || 'handylink';

function getClientConfig(databaseName) {
  const config = {
    user: dbUser,
    host: dbHost,
    port: dbPort,
    database: databaseName,
  };
  if (dbPassword) {
    config.password = dbPassword;
  }
  return config;
}

async function setupDatabase() {
  console.log(`Connecting to PostgreSQL as user '${dbUser}'...`);

  // First connection to default 'postgres' database to check/create 'handylink' DB
  const rootClient = new pg.Client(getClientConfig('postgres'));

  try {
    await rootClient.connect();
    const res = await rootClient.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
    if (res.rows.length === 0) {
      console.log(`Database '${dbName}' does not exist. Creating...`);
      await rootClient.query(`CREATE DATABASE ${dbName}`);
      console.log(`Database '${dbName}' created successfully.`);
    } else {
      console.log(`Database '${dbName}' already exists.`);
    }
  } catch (err) {
    console.error('Error connecting to root postgres db:', err.message);
  } finally {
    await rootClient.end();
  }

  // Connect to handylink database
  const client = new pg.Client(getClientConfig(dbName));

  try {
    await client.connect();
    console.log(`Connected to database '${dbName}'. Executing migration...`);

    const sqlPath = path.join(__dirname, '../migrations/001_init.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await client.query(sql);
    console.log('Migration tables created or updated successfully.');

    // Seed Data
    console.log('Seeding initial data...');

    // Categories
    const categoriesData = [
      { name: 'Plumbing', slug: 'plumbing', icon: 'wrench', description: 'Pipe repairs, leak fixes, drainage, & bathroom fittings' },
      { name: 'Electrical', slug: 'electrical', icon: 'zap', description: 'Wiring, circuit breakers, light fixtures, & generator repairs' },
      { name: 'Carpentry', slug: 'carpentry', icon: 'hammer', description: 'Custom furniture, door fittings, cabinets, & woodwork' },
      { name: 'Painting', slug: 'painting', icon: 'palette', description: 'Interior/exterior wall painting, waterproofing, & textured finishes' },
      { name: 'Cleaning', slug: 'cleaning', icon: 'sparkles', description: 'Deep home cleaning, post-construction, & upholstery wash' },
      { name: 'Gardening', slug: 'gardening', icon: 'flower', description: 'Lawn mowing, landscaping, tree trimming, & pest treatment' },
      { name: 'Appliance Repair', slug: 'appliance-repair', icon: 'tv', description: 'Washing machines, fridges, microwave & oven repairs' },
      { name: 'AC Repair', slug: 'ac-repair', icon: 'wind', description: 'AC servicing, gas refilling, installation, & cooling maintenance' },
      { name: 'Roofing', slug: 'roofing', icon: 'home', description: 'Roof leak sealing, tile replacement, & gutter cleaning' },
      { name: 'Tiling & Flooring', slug: 'tiling-flooring', icon: 'grid', description: 'Interlocking, marble, granite, ceramic tiling, & floor polished' },
      { name: 'Plastering', slug: 'plastering', icon: 'layers', description: 'POP ceiling, wall plastering, screeding, & stucco finish' },
      { name: 'Welding', slug: 'welding', icon: 'shield', description: 'Metal gates, burglar proofing, iron railings, & steel structures' },
    ];

    for (const cat of categoriesData) {
      await client.query(
        `INSERT INTO categories (name, slug, icon, description)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (slug) DO UPDATE SET name = $1, icon = $3, description = $4`,
        [cat.name, cat.slug, cat.icon, cat.description]
      );
    }
    console.log('Categories seeded.');

    // Seed Users (Clients & Artisans)
    const hashedPass = await bcrypt.hash('password123', 10);

    const usersData = [
      { name: 'Sandra O.', email: 'sandra@handylink.com', role: 'artisan', phone: '+234 802 123 4567', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150' },
      { name: 'Emmanuel K.', email: 'emmanuel@handylink.com', role: 'artisan', phone: '+234 803 234 5678', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
      { name: 'David M.', email: 'david@handylink.com', role: 'artisan', phone: '+234 804 345 6789', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
      { name: 'Blessing A.', email: 'blessing@handylink.com', role: 'artisan', phone: '+234 805 456 7890', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
      { name: 'Grace P.', email: 'grace@example.com', role: 'client', phone: '+234 806 567 8901', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
      { name: 'Ayomide R.', email: 'ayomide@example.com', role: 'client', phone: '+234 807 678 9012', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150' }
    ];

    const insertedUserIds = {};
    for (const u of usersData) {
      const res = await client.query(
        `INSERT INTO users (full_name, email, password_hash, role, phone, avatar_url)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (email) DO UPDATE SET full_name = $1, phone = $5, avatar_url = $6
         RETURNING id, email`,
        [u.name, u.email, hashedPass, u.role, u.phone, u.avatar]
      );
      insertedUserIds[u.email] = res.rows[0].id;
    }
    console.log('Users seeded.');

    // Fetch Category IDs
    const catRes = await client.query('SELECT id, slug FROM categories');
    const catMap = {};
    catRes.rows.forEach(r => { catMap[r.slug] = r.id; });

    // Seed Artisan Profiles
    const artisansData = [
      {
        email: 'sandra@handylink.com',
        catSlug: 'plumbing',
        tagline: 'Master Plumber & Pipe Leakage Specialist',
        bio: 'Over 8 years experience fixing high-pressure leaks, bath fittings, and complex sewage systems in residential and commercial buildings.',
        hourly_rate: 28.00,
        rating: 4.85,
        total_reviews: 42,
        verified: true,
        years_experience: 8,
        location: 'Lagos Island, Lagos',
        skills: ['Leak Detection', 'Pipe Fitting', 'Water Heater Repair', 'Drainage Unclogging'],
        jobs_completed: 64
      },
      {
        email: 'emmanuel@handylink.com',
        catSlug: 'electrical',
        tagline: 'Licensed Electrical Engineer & Solar Installer',
        bio: 'Certified electrician specializing in home rewiring, inverter installation, fault finding, and automated light fittings.',
        hourly_rate: 35.00,
        rating: 4.92,
        total_reviews: 58,
        verified: true,
        years_experience: 10,
        location: 'Ikeja, Lagos',
        skills: ['House Rewiring', 'Solar & Inverter', 'Circuit Breakers', 'Generator Coupling'],
        jobs_completed: 89
      },
      {
        email: 'david@handylink.com',
        catSlug: 'carpentry',
        tagline: 'Custom Woodworker & Kitchen Cabinet Maker',
        bio: 'Expert carpenter crafting custom wardrobes, kitchen units, solid wood doors, and roof structural repairs.',
        hourly_rate: 30.00,
        rating: 4.78,
        total_reviews: 29,
        verified: true,
        years_experience: 6,
        location: 'Lekki Phase 1, Lagos',
        skills: ['Cabinetry', 'Door Fitting', 'Furniture Repair', 'Roof Trusses'],
        jobs_completed: 41
      },
      {
        email: 'blessing@handylink.com',
        catSlug: 'painting',
        tagline: 'Interior Designer & Screeding Specialist',
        bio: 'Transforming homes with precision wall screeding, POP design painting, moisture sealing, and vibrant color blending.',
        hourly_rate: 25.00,
        rating: 4.88,
        total_reviews: 36,
        verified: true,
        years_experience: 5,
        location: 'Yaba, Lagos',
        skills: ['Wall Screeding', 'POP Finishing', 'Exterior Painting', 'Waterproofing'],
        jobs_completed: 53
      }
    ];

    for (const art of artisansData) {
      const uId = insertedUserIds[art.email];
      const cId = catMap[art.catSlug];

      await client.query(
        `INSERT INTO artisan_profiles (user_id, category_id, tagline, bio, hourly_rate, rating, total_reviews, verified, years_experience, location, skills, jobs_completed)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         ON CONFLICT (user_id) DO UPDATE SET tagline = $3, bio = $4, hourly_rate = $5, rating = $6, total_reviews = $7, location = $10, skills = $11`,
        [uId, cId, art.tagline, art.bio, art.hourly_rate, art.rating, art.total_reviews, art.verified, art.years_experience, art.location, art.skills, art.jobs_completed]
      );
    }
    console.log('Artisan profiles seeded.');

    // Seed Sample Job & Booking
    const clientUser = insertedUserIds['grace@example.com'];
    const sandraUser = insertedUserIds['sandra@handylink.com'];

    const artProfileRes = await client.query('SELECT id FROM artisan_profiles WHERE user_id = $1', [sandraUser]);
    const sandraArtisanId = artProfileRes.rows[0]?.id;

    if (clientUser && sandraArtisanId) {
      const jobRes = await client.query(
        `INSERT INTO jobs (client_id, category_id, title, description, budget, address, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id`,
        [
          clientUser,
          catMap['plumbing'],
          'Fix Leaking Kitchen Sink and Pipe Replacement',
          'The PVC pipe under the kitchen sink is leaking heavily when water runs. Need immediate inspection and fitting replacement.',
          45.00,
          '14 Victoria Island Road, Lagos',
          'in_progress'
        ]
      );
      const jobId = jobRes.rows[0].id;

      const bookingRes = await client.query(
        `INSERT INTO bookings (job_id, client_id, artisan_id, scheduled_date, status, total_price, notes)
         VALUES ($1, $2, $3, NOW() + INTERVAL '1 day', 'accepted', $4, $5)
         RETURNING id`,
        [jobId, clientUser, sandraArtisanId, 50.00, 'Please bring extra 3/4 inch flexible hose.']
      );

      const bookingId = bookingRes.rows[0].id;

      // Seed Reviews
      await client.query(
        `INSERT INTO reviews (booking_id, client_id, artisan_id, rating, comment)
         VALUES ($1, $2, $3, $4, $5)`,
        [bookingId, clientUser, sandraArtisanId, 5, 'Sandra arrived right on time! Fixed the leak cleanly and gave great advice. Very professional!']
      );

      // Seed Sample Messages
      await client.query(
        `INSERT INTO messages (job_id, sender_id, receiver_id, content) VALUES
         ($1, $2, $3, 'Hello Sandra! I posted the leak job. Are you available tomorrow morning?'),
         ($1, $3, $2, 'Hi Grace! Yes, I can be at your place by 9:00 AM. Please ensure the main water valve is accessible.')`,
        [jobId, clientUser, sandraUser]
      );
      console.log('Sample job, booking, reviews, and messages seeded.');
    }

    console.log('=== HANDYLINK DATABASE SETUP FINISHED CLEANLY ===');
  } catch (err) {
    console.error('Error during database setup:', err);
  } finally {
    await client.end();
  }
}

setupDatabase();
