# TapRewards - NFC-Enabled Customer Loyalty System

A full-stack web application that simulates an NFC (Near Field Communication)-based customer loyalty platform, allowing users to earn and redeem rewards through contactless transactions.

![Next.js](https://img.shields.io/badge/Next.js%2015-black?style=flat&logo=next.js)
![React](https://img.shields.io/badge/React%2019-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

## ?? Overview

TapRewards enhances customer engagement and transaction efficiency in retail environments by leveraging modern web technologies and NFC simulation APIs. The platform provides real-time reward management, transaction analytics, and a seamless user experience for both customers and merchants.

## ? Features

### ?? NFC Simulation
- Virtual NFC tag detection for quick and secure customer identification
- Simulated tap-and-pay interactions during checkout
- Real-time customer recognition and transaction processing

### ?? Loyalty Rewards System
- **Multi-tier membership**: Bronze ? Silver ? Gold ? Platinum
- Automated point calculation and allocation based on transactions
- Dynamic reward catalog with 200-3000 point redemptions
- Progress tracking to next membership tier

### ?? Customer Portal
- **Dashboard**: Key metrics, spending trends, monthly activity
- **Rewards Catalog**: Browse and redeem available rewards
- **Transaction History**: Complete purchase and redemption records
- **Analytics**: Spending by category, points activity, monthly trends

### ?? Merchant Dashboard
- Transaction monitoring and management
- Customer analytics and insights
- Reward inventory management
- Revenue tracking and reporting

### ?? Authentication & Security
- Bcrypt password hashing
- JWT-based session management
- Role-based access control (Customer/Merchant)
- Secure API route protection

### ? Performance Optimization
- Turso database with Drizzle ORM
- Optimized API routes with efficient queries
- Real-time data synchronization
- Responsive UI with loading and error states

## ??? Tech Stack

**Frontend:**
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Shadcn/UI Components
- Framer Motion (animations)
- Lucide React (icons)

**Backend:**
- Next.js API Routes (Node.js)
- Drizzle ORM
- Turso Database (SQLite)
- Bcrypt (password hashing)

**Development:**
- ESLint
- PostCSS

## ?? Project Structure

```
??? src/
?   ??? app/
?   ?   ??? api/              # API route handlers
?   ?   ?   ??? db/           # Database API routes
?   ?   ?   ?   ??? auth/     # Authentication endpoints
?   ?   ?   ?   ??? transactions/ # Transaction management
?   ?   ?   ?   ??? loyalty/  # Loyalty points & redemption
?   ?   ?   ?   ??? rewards/  # Rewards catalog
?   ?   ?   ?   ??? analytics/ # Analytics data
?   ?   ?   ??? nfc/          # NFC simulation endpoints
?   ?   ?   ??? ...           # Legacy API routes
?   ?   ??? customer/         # Customer portal page
?   ?   ??? merchant/         # Merchant dashboard page
?   ?   ??? page.tsx          # Homepage
?   ??? components/
?   ?   ??? ui/               # Shadcn UI components
?   ??? db/
?   ?   ??? schema.ts         # Database schema definitions
?   ?   ??? index.ts          # Database connection
?   ?   ??? seeds/            # Database seeders
?   ??? lib/                  # Utility functions
??? drizzle/                  # Database migrations
??? public/                   # Static assets
```

## ??? Database Schema

### Users Table
```typescript
- id (integer, primary key)
- email (text, unique)
- name (text)
- password (text, hashed)
- role (text: 'customer' | 'merchant')
- nfcId (text, optional)
- createdAt (timestamp)
```

### Transactions Table
```typescript
- id (integer, primary key)
- userId (integer, foreign key)
- merchantId (integer, foreign key)
- amount (real)
- points (integer)
- type (text: 'purchase' | 'redemption')
- status (text)
- items (text)
- nfcId (text)
- date (timestamp)
```

### Loyalty Points Table
```typescript
- id (integer, primary key)
- userId (integer, foreign key, unique)
- points (integer)
- lifetimePoints (integer)
- tier (text: 'Bronze' | 'Silver' | 'Gold' | 'Platinum')
- lastUpdated (timestamp)
```

### Rewards Table
```typescript
- id (integer, primary key)
- name (text)
- description (text)
- points (integer)
- category (text)
- available (boolean)
- createdAt (timestamp)
```

## ?? API Routes

### Authentication
- `POST /api/db/auth/register` - Register new user
- `POST /api/db/auth/login` - User login

### Transactions
- `GET /api/db/transactions` - Fetch transaction history
- `POST /api/db/transactions` - Create new transaction

### Loyalty Points
- `GET /api/db/loyalty/points` - Get user's point balance
- `POST /api/db/loyalty/points` - Add/subtract points
- `POST /api/db/loyalty/redeem` - Redeem rewards

### Rewards
- `GET /api/db/rewards` - Browse rewards catalog

### Analytics
- `GET /api/db/analytics` - Get customer/merchant analytics

### NFC Simulation
- `POST /api/nfc/tap` - Simulate NFC tap transaction

## ?? Getting Started

### Prerequisites
- Node.js 18+ or Bun
- npm, yarn, or bun

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd taprewards
```

2. **Install dependencies**
```bash
npm install
# or
bun install
```

3. **Set up environment variables**
Create a `.env` file in the root directory:
```env
# Database
TURSO_DATABASE_URL=your_turso_database_url
TURSO_AUTH_TOKEN=your_turso_auth_token

# Optional: Add other configuration
```

4. **Run database migrations**
```bash
npm run db:push
# or
bun run db:push
```

5. **Seed the database** (optional)
```bash
npm run db:seed
# or
bun run db:seed
```

6. **Start the development server**
```bash
npm run dev
# or
bun dev
```

7. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## ?? Database Management

Access the **Database Studio** tab at the top right of the application (next to "Analytics") to:
- View all tables
- Query data directly
- Inspect relationships
- Monitor database performance

## ?? Usage

### Customer Portal
1. Navigate to `/customer` to access the customer dashboard
2. View your loyalty points and membership tier
3. Browse available rewards in the "Rewards" tab
4. Redeem rewards using your points
5. Track spending and transaction history
6. View analytics on your shopping patterns

### Merchant Dashboard
1. Navigate to `/merchant` to access the merchant portal
2. View transaction analytics and revenue metrics
3. Monitor customer activity and engagement
4. Manage reward inventory
5. Track business performance

### NFC Simulation
1. Use the NFC tap component on the homepage
2. Simulate contactless payment transactions
3. Automatically earn loyalty points on purchases

## ?? Demo Data

The seeded database includes:
- **4 demo users**: 3 customers (with NFC IDs) and 1 merchant
- **8 sample transactions**: Mix of purchases and redemptions
- **3 loyalty records**: Various tier levels and point balances
- **8 rewards**: Ranging from 200 to 3000 points

**Demo Customer:**
- Name: John Doe
- Email: john@customer.com
- Tier: Silver (500 points)
- NFC ID: nfc_john_123

## ?? Design System

The application uses a modern design system with:
- **Tailwind CSS v4** with custom design tokens
- **Shadcn/UI** component library
- **Dark mode** support
- **Responsive design** for all screen sizes
- **Smooth animations** with Framer Motion

## ?? Security Features

- Bcrypt password hashing (10 rounds)
- Secure session management
- Protected API routes
- Role-based access control
- Input validation and sanitization

## ?? Performance

- **Optimized database queries** with Drizzle ORM
- **Efficient data fetching** with parallel API calls
- **Client-side caching** for improved UX
- **Lazy loading** for heavy components
- **Code splitting** for faster page loads

## ?? Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## ?? License

This project is open source and available under the [MIT License](LICENSE).

## ?? Authors

- Saini Patro

## ?? Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Shadcn/UI](https://ui.shadcn.com/)
- Database powered by [Turso](https://turso.tech/)
- Icons by [Lucide](https://lucide.dev/)

---
