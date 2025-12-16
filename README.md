# Production-Ready E-Commerce API

A robust, scalable, and secure backend API for an e-commerce platform built with NestJS, PostgreSQL, and Redis. Features include role-based access control, real-time order tracking, advanced caching, and comprehensive testing.

## 🚀 Features

### Core Functionality
- **Advanced Authentication & User Management**
  - Email/Password authentication with JWT
  - Strict password policy (min 8 chars, letter, number, special character)
  - Extensible architecture ready for OAuth providers
  - Role-Based Access Control (RBAC) - Admin & Customer roles

- **Product Inventory Management**
  - Full CRUD operations (Admin only)
  - Advanced filtering (category, price range, availability, search)
  - Pagination support
  - Redis caching for optimal performance
  - Automatic cache invalidation

- **Order System**
  - Multi-item order placement
  - Server-side total calculation
  - Stock validation
  - Order status management (Pending → Processing → Shipped → Delivered)
  - Real-time WebSocket updates
  - Order history tracking

### Technical Excellence
- **Security**
  - Password hashing with bcrypt (12 rounds)
  - JWT authentication
  - Rate limiting (prevention of API abuse)
  - Helmet security headers
  - CORS configuration
  - Input validation & sanitization

- **Performance**
  - Redis caching strategy
  - Database query optimization
  - Compression middleware
  - Multi-stage Docker builds

- **Developer Experience**
  - Swagger/OpenAPI documentation
  - Structured logging
  - Global exception handling
  - Database seeding
  - Comprehensive test coverage
  - Type-safe with TypeScript

## 📋 Prerequisites

- Node.js (v18 or higher)
- Docker & Docker Compose
- PostgreSQL (v15 or higher) - _if running locally without Docker_
- Redis (v7 or higher) - _if running locally without Docker_

## 🛠️ Installation & Setup

### Option 1: Docker (Recommended)

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd E-Commerce\ Api
```

2. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env if needed (defaults are configured for Docker)
```

3. **Start the application with Docker Compose**
```bash
docker-compose up -d
```

This will:
- Start PostgreSQL database on port 5432
- Start Redis cache on port 6379
- Build and start the API on port 3000
- Automatically run database migrations
- Seed the database with initial data

4. **Access the application**
- API: http://localhost:3000
- API Documentation: http://localhost:3000/api/docs
- Database: PostgreSQL on localhost:5432
- Redis: localhost:6379

### Option 2: Local Development

1. **Install dependencies**
```bash
npm install
```

2. **Set up environment variables**
```bash
cp .env.example .env
# Update .env with your local database credentials
```

3. **Start PostgreSQL and Redis**
```bash
# Using Docker for just the databases
docker-compose up -d postgres redis
```

4. **Run database migrations**
```bash
npm run prisma:migrate
```

5. **Seed the database**
```bash
npm run seed
```

6. **Start the development server**
```bash
npm run start:dev
```

## 🧪 Testing

### Run Unit Tests
```bash
npm test
```

### Run E2E Tests
```bash
npm run test:e2e
```

### Run Tests with Coverage
```bash
npm run test:cov
```

## 📚 API Documentation

Once the application is running, visit:
- **Swagger UI**: http://localhost:3000/api/docs

### Test Credentials

After seeding, use these credentials:

**Admin Account:**
- Email: `admin@ecommerce.com`
- Password: `Admin@123`

**Customer Accounts:**
- Email: `customer1@example.com` / `customer2@example.com`
- Password: `Customer@123`

## 🔑 API Endpoints Overview

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Products
- `GET /products` - Get all products (with filters)
- `GET /products/:id` - Get single product
- `POST /products` - Create product (Admin only)
- `PATCH /products/:id` - Update product (Admin only)
- `DELETE /products/:id` - Delete product (Admin only)

### Orders
- `POST /orders` - Create order (Customer)
- `GET /orders` - Get all orders (Admin: all, Customer: own)
- `GET /orders/:id` - Get order details
- `PATCH /orders/:id/status` - Update order status (Admin only)

### WebSocket (Real-time Updates)
- **Namespace**: `/orders`
- **Events**: 
  - `orderStatusUpdate` - Emitted when order status changes
  - `newOrder` - Emitted to admins on new order

## 🏗️ Architecture Decisions

### ORM Choice: Prisma
**Why Prisma?**
- Superior TypeScript support and type safety
- Intuitive schema definition language
- Excellent migration system
- Auto-generated type-safe client
- Great developer experience

**Alternatives Considered:**
- TypeORM: More traditional ORM, good NestJS integration
- Drizzle: Newer, very lightweight and fast

### Extensible Authentication Architecture

The authentication system is designed for future expansion:

```typescript
// Current: Email/Password
await authService.login({ email, password });

// Future: Easy to add OAuth providers
await authService.loginWithGoogle(googleToken);
await authService.loginWithGitHub(githubCode);
```

**Design Principles:**
1. **Provider Abstraction**: Core methods are provider-agnostic
2. **Token Management**: Centralized JWT generation
3. **User Creation**: Flexible for any auth provider
4. **Strategy Pattern**: Add new providers without modifying existing code

### Folder Structure

```
src/
├── auth/                 # Authentication module
│   ├── dto/             # Data transfer objects
│   ├── guards/          # JWT auth guard
│   ├── strategies/      # Passport strategies
│   └── auth.service.ts  # Auth business logic
├── users/               # User management
├── products/            # Product CRUD & filtering
├── orders/              # Order management
│   ├── orders.gateway.ts # WebSocket gateway
│   └── orders.service.ts
├── prisma/              # Database service
├── common/              # Shared utilities
│   ├── decorators/      # Custom decorators (Roles, CurrentUser)
│   ├── filters/         # Global exception filter
│   ├── guards/          # RBAC guards
│   └── interceptors/    # Logging interceptor
└── database/            # Seeding scripts
```

## 🔐 Security Features

1. **Password Security**
   - Bcrypt hashing with 12 rounds
   - Strict password policy enforced
   - No password returned in responses

2. **JWT Tokens**
   - Secure secret key (configurable)
   - Configurable expiration
   - Refresh token support ready

3. **Rate Limiting**
   - Auth endpoints: 3-5 requests per minute
   - API endpoints: 100 requests per minute
   - Configurable per endpoint

4. **Input Validation**
   - class-validator for DTOs
   - Automatic sanitization
   - Type transformation

5. **HTTP Security**
   - Helmet middleware
   - CORS configuration
   - Compression enabled

## 📊 Database Schema

### User
- Authentication and profile information
- Role-based access (ADMIN, CUSTOMER)

### Product
- Product details with inventory
- Category-based organization
- Availability tracking

### Order
- Order header with status tracking
- User relationship

### OrderItem
- Junction table for order-product relationship
- Quantity and price snapshot

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**
   - Use strong JWT secrets (min 32 characters)
   - Secure database credentials
   - Configure CORS for your frontend domain

2. **Database**
   - Run migrations: `npm run prisma:migrate:deploy`
   - Use connection pooling
   - Regular backups

3. **Caching**
   - Redis in production mode
   - Configure appropriate TTLs
   - Monitor cache hit rates

4. **Monitoring**
   - Structured logging enabled
   - Consider adding APM (Application Performance Monitoring)
   - Health check endpoints

### Docker Production Deployment

```bash
# Build production image
docker build -t ecommerce-api:latest .

# Run with docker-compose
docker-compose -f docker-compose.yml up -d
```

## 🧪 Testing Strategy

### Unit Tests
- Services tested with mocked dependencies
- Business logic validation
- Edge cases covered

### Integration Tests
- End-to-end API testing
- Database interactions
- Authentication flows

### Test Coverage Goals
- Services: 80%+
- Controllers: 70%+
- Overall: 75%+

## 📈 Performance Optimizations

1. **Redis Caching**
   - Product list cached for 60 seconds
   - Individual products cached for 5 minutes
   - Automatic cache invalidation on updates

2. **Database Optimization**
   - Indexes on frequently queried fields
   - Efficient pagination
   - Query optimization with Prisma

3. **API Optimization**
   - Compression middleware
   - Rate limiting
   - Efficient serialization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Docker issues
```bash
# Reset Docker environment
docker-compose down -v
docker-compose up -d --build
```

### Database connection issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure migrations are applied

### Redis connection issues
- Verify Redis is running on port 6379
- Check REDIS_HOST and REDIS_PORT in .env

### Port conflicts
- Change PORT in .env
- Update docker-compose.yml port mappings

## 📧 Support

For questions or issues, please open an issue on GitHub.

---

Built with ❤️ using NestJS, PostgreSQL, and Redis
