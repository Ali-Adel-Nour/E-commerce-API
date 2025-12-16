# 🏗️ System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Web App    │  │  Mobile App  │  │   Admin UI   │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                  │                  │                   │
│         └──────────────────┴──────────────────┘                   │
│                            │                                      │
│                    HTTP/WebSocket                                 │
└────────────────────────────┼─────────────────────────────────────┘
                             │
┌────────────────────────────┼─────────────────────────────────────┐
│                    API Gateway Layer                              │
│  ┌──────────────────────────┴──────────────────────────┐        │
│  │              NestJS Application                      │         │
│  │  ┌────────────────────────────────────────────┐    │         │
│  │  │  Security Middleware                        │    │         │
│  │  │  • Helmet (Security Headers)                │    │         │
│  │  │  • CORS                                     │    │         │
│  │  │  • Rate Limiting (Throttler)                │    │         │
│  │  │  • Global Exception Filter                  │    │         │
│  │  │  • Logging Interceptor                      │    │         │
│  │  └────────────────────────────────────────────┘    │         │
│  │                                                      │         │
│  │  ┌────────────────────────────────────────────┐    │         │
│  │  │  Authentication & Authorization             │    │         │
│  │  │  • JWT Strategy (Passport)                  │    │         │
│  │  │  • JWT Auth Guard                           │    │         │
│  │  │  • RBAC Guard (Roles: Admin, Customer)     │    │         │
│  │  │  • bcrypt Password Hashing                  │    │         │
│  │  └────────────────────────────────────────────┘    │         │
│  │                                                      │         │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐  │         │
│  │  │   Auth      │ │  Products   │ │   Orders    │  │         │
│  │  │   Module    │ │   Module    │ │   Module    │  │         │
│  │  │             │ │             │ │             │  │         │
│  │  │ • Register  │ │ • CRUD      │ │ • Create    │  │         │
│  │  │ • Login     │ │ • Filter    │ │ • List      │  │         │
│  │  │ • JWT       │ │ • Search    │ │ • Update    │  │         │
│  │  │             │ │ • Paginate  │ │ • Status    │  │         │
│  │  └─────────────┘ └─────────────┘ └─────────────┘  │         │
│  │                                                      │         │
│  │  ┌────────────────────────────────────────────┐    │         │
│  │  │  WebSocket Gateway (/orders namespace)     │    │         │
│  │  │  • Real-time order status updates          │    │         │
│  │  │  • JWT authentication on connect           │    │         │
│  │  │  • User-specific rooms                     │    │         │
│  │  └────────────────────────────────────────────┘    │         │
│  └──────────────────────────────────────────────────┘          │
└──────────────────────┬──────────────────┬──────────────────────┘
                       │                   │
           ┌───────────┴──────┐   ┌───────┴──────────┐
           │                  │   │                   │
┌──────────┴──────────┐  ┌───┴────────┐  ┌──────────┴────────┐
│   Data Layer        │  │  Cache     │  │   ORM Layer       │
│                     │  │  Layer     │  │                   │
│  ┌───────────────┐  │  │ ┌────────┐ │  │  ┌─────────────┐ │
│  │  PostgreSQL   │  │  │ │ Redis  │ │  │  │   Prisma    │ │
│  │               │  │  │ │        │ │  │  │   Client    │ │
│  │ • Users       │  │  │ │ • TTL  │ │  │  │             │ │
│  │ • Products    │◄─┼──┼─┤ • Cache│ │  │  │ • Type-safe │ │
│  │ • Orders      │  │  │ │ • Pub  │ │  │  │ • Migrations│ │
│  │ • OrderItems  │  │  │ └────────┘ │  │  │ • Relations │ │
│  └───────────────┘  │  │            │  │  └─────────────┘ │
│                     │  │            │  │                   │
└─────────────────────┘  └────────────┘  └───────────────────┘
```

## Request Flow

### 1. Authentication Flow

```
Client                     API                    Database
  │                         │                         │
  │  POST /auth/register    │                         │
  ├────────────────────────►│                         │
  │                         │  Validate Input         │
  │                         │  (class-validator)      │
  │                         │                         │
  │                         │  Hash Password          │
  │                         │  (bcrypt, 12 rounds)    │
  │                         │                         │
  │                         │   INSERT User           │
  │                         ├────────────────────────►│
  │                         │                         │
  │                         │◄────────────────────────┤
  │                         │   User Created          │
  │                         │                         │
  │                         │  Generate JWT           │
  │                         │  (JWT Service)          │
  │                         │                         │
  │  { token, user }        │                         │
  │◄────────────────────────┤                         │
  │                         │                         │
```

### 2. Product Query with Caching

```
Client              API              Redis          Database
  │                  │                 │               │
  │  GET /products   │                 │               │
  ├─────────────────►│                 │               │
  │                  │  Check Cache    │               │
  │                  ├────────────────►│               │
  │                  │                 │               │
  │                  │◄────────────────┤               │
  │                  │  Cache Miss     │               │
  │                  │                 │               │
  │                  │  Query Products │               │
  │                  ├─────────────────────────────────►│
  │                  │                 │               │
  │                  │◄─────────────────────────────────┤
  │                  │  Products Data  │               │
  │                  │                 │               │
  │                  │  Store in Cache │               │
  │                  ├────────────────►│               │
  │                  │  (TTL: 60s)     │               │
  │                  │                 │               │
  │  Products (JSON) │                 │               │
  │◄─────────────────┤                 │               │
  │                  │                 │               │
  │  GET /products   │                 │               │
  │  (2nd request)   │                 │               │
  ├─────────────────►│                 │               │
  │                  │  Check Cache    │               │
  │                  ├────────────────►│               │
  │                  │                 │               │
  │                  │◄────────────────┤               │
  │                  │  Cache Hit!     │               │
  │                  │  (Fast!)        │               │
  │  Products (JSON) │                 │               │
  │◄─────────────────┤                 │               │
  │                  │                 │               │
```

### 3. Order Creation with Real-time Updates

```
Customer         API           Database      WebSocket       Admin
  │               │                │              │            │
  │ POST /orders  │                │              │            │
  ├──────────────►│                │              │            │
  │               │  Validate JWT  │              │            │
  │               │  Check Stock   │              │            │
  │               ├───────────────►│              │            │
  │               │                │              │            │
  │               │◄───────────────┤              │            │
  │               │  Stock OK      │              │            │
  │               │                │              │            │
  │               │  Calculate $   │              │            │
  │               │  Create Order  │              │            │
  │               ├───────────────►│              │            │
  │               │                │              │            │
  │               │◄───────────────┤              │            │
  │               │  Order Created │              │            │
  │               │                │              │            │
  │  Order JSON   │                │              │            │
  │◄──────────────┤                │              │            │
  │               │                │              │            │
  │               │  Emit Event    │              │            │
  │               ├────────────────┴──────────────►│            │
  │               │  "newOrder"    │              │            │
  │               │                │              │            │
  │               │                │              │  New Order!│
  │               │                │              ├───────────►│
  │               │                │              │            │
  │               │                │              │  Update    │
  │ PATCH status  │                │              │  Status    │
  │◄──────────────┼────────────────┼──────────────┼────────────┤
  │               │  Update Status │              │            │
  │               ├───────────────►│              │            │
  │               │                │              │            │
  │               │  Emit Update   │              │            │
  │               ├────────────────┴──────────────►│            │
  │               │  "orderStatusUpdate"          │            │
  │               │                │              │            │
  │  Status Update│                │              │            │
  │  (Real-time!) │                │              │            │
  │◄──────────────┼────────────────┼──────────────┤            │
  │               │                │              │            │
```

## Module Dependencies

```
┌─────────────────────────────────────────────────────────────┐
│                        AppModule                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Global Modules                                       │  │
│  │  • ConfigModule (Environment variables)              │  │
│  │  • ThrottlerModule (Rate limiting)                   │  │
│  │  • CacheModule (Redis)                               │  │
│  │  • PrismaModule (Database)                           │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐  │
│  │  AuthModule   │  │ ProductsModule│  │  OrdersModule │  │
│  │               │  │               │  │               │  │
│  │  imports:     │  │  imports:     │  │  imports:     │  │
│  │  • UsersModule│  │  • None       │  │  • AuthModule │  │
│  │  • JwtModule  │  │               │  │               │  │
│  │  • Passport   │  │  providers:   │  │  providers:   │  │
│  │               │  │  • Service    │  │  • Service    │  │
│  │  providers:   │  │  • Controller │  │  • Gateway    │  │
│  │  • Service    │  │               │  │  • Controller │  │
│  │  • Strategy   │  │  exports:     │  │               │  │
│  │  • Controller │  │  • Service    │  │  exports:     │  │
│  │               │  │               │  │  • Service    │  │
│  │  exports:     │  └───────────────┘  └───────────────┘  │
│  │  • Service    │                                         │
│  │  • JwtModule  │                                         │
│  │  • Passport   │                                         │
│  └───────────────┘                                         │
│                                                             │
│  ┌──────────────┐                                          │
│  │ UsersModule  │                                          │
│  │              │                                          │
│  │  providers:  │                                          │
│  │  • Service   │                                          │
│  │              │                                          │
│  │  exports:    │                                          │
│  │  • Service   │                                          │
│  └──────────────┘                                          │
└─────────────────────────────────────────────────────────────┘
```

## Security Layers

```
┌──────────────────────────────────────────────────────────────┐
│  Layer 1: Network Security                                   │
│  • HTTPS (in production)                                     │
│  • Firewall rules                                            │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────┴───────────────────────────────────────┐
│  Layer 2: Application Gateway                                │
│  • Helmet (Security Headers)                                 │
│  • CORS (Controlled Origins)                                 │
│  • Rate Limiting (DDoS Protection)                           │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────┴───────────────────────────────────────┐
│  Layer 3: Authentication                                      │
│  • JWT Token Verification                                    │
│  • Token Expiration Check                                    │
│  • User Identity Validation                                  │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────┴───────────────────────────────────────┐
│  Layer 4: Authorization (RBAC)                               │
│  • Role Verification (Admin, Customer)                       │
│  • Permission Check                                          │
│  • Resource Ownership Validation                             │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────┴───────────────────────────────────────┐
│  Layer 5: Input Validation                                   │
│  • DTO Validation (class-validator)                          │
│  • Type Transformation                                       │
│  • Sanitization                                              │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────┴───────────────────────────────────────┐
│  Layer 6: Business Logic                                     │
│  • Custom Validation Rules                                   │
│  • Transaction Management                                    │
│  • Error Handling                                            │
└──────────────────────┬───────────────────────────────────────┘
                       │
┌──────────────────────┴───────────────────────────────────────┐
│  Layer 7: Data Access                                        │
│  • Prisma (SQL Injection Prevention)                         │
│  • Parameterized Queries                                     │
│  • Data Encryption at Rest                                   │
└──────────────────────────────────────────────────────────────┘
```

## Database Schema

```
┌─────────────────────┐
│       Users         │
├─────────────────────┤
│ id (PK, UUID)       │
│ email (UNIQUE)      │
│ password (hashed)   │
│ name                │
│ role (ENUM)         │
│ createdAt           │
│ updatedAt           │
└──────────┬──────────┘
           │
           │ 1:N
           │
           ▼
┌─────────────────────┐
│       Orders        │
├─────────────────────┤
│ id (PK, UUID)       │
│ userId (FK) ────────┼─────┐
│ status (ENUM)       │     │
│ totalAmount         │     │
│ createdAt           │     │
│ updatedAt           │     │
└──────────┬──────────┘     │
           │                 │
           │ 1:N             │
           │                 │
           ▼                 │
┌─────────────────────┐     │
│     OrderItems      │     │
├─────────────────────┤     │
│ id (PK, UUID)       │     │
│ orderId (FK) ───────┼─────┘
│ productId (FK) ─────┼─────┐
│ quantity            │     │
│ price (snapshot)    │     │
│ createdAt           │     │
└─────────────────────┘     │
                             │
                             │ N:1
                             │
                             ▼
                ┌─────────────────────┐
                │      Products       │
                ├─────────────────────┤
                │ id (PK, UUID)       │
                │ name                │
                │ description         │
                │ price               │
                │ category (indexed)  │
                │ stock               │
                │ isAvailable         │
                │ imageUrl            │
                │ createdAt           │
                │ updatedAt           │
                └─────────────────────┘

Enums:
• UserRole: ADMIN, CUSTOMER
• OrderStatus: PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED
```

## Deployment Architecture

```
┌────────────────────────────────────────────────────────────┐
│                     Docker Compose                         │
│                                                            │
│  ┌────────────────┐  ┌────────────────┐  ┌─────────────┐ │
│  │   PostgreSQL   │  │     Redis      │  │   NestJS    │ │
│  │   Container    │  │   Container    │  │   App       │ │
│  │                │  │                │  │  Container  │ │
│  │  Port: 5435    │  │  Port: 6380    │  │  Port: 3000 │ │
│  │                │  │                │  │             │ │
│  │  Volume:       │  │  Volume:       │  │  Volumes:   │ │
│  │  postgres_data │  │  redis_data    │  │  • ./src    │ │
│  └────────┬───────┘  └────────┬───────┘  └──────┬──────┘ │
│           │                   │                  │         │
│           └───────────────────┴──────────────────┘         │
│                    ecommerce_network                       │
└────────────────────────────────────────────────────────────┘

Production Deployment:
- Cloud provider (AWS, GCP, Azure)
- Container orchestration (Kubernetes, ECS)
- Managed PostgreSQL (RDS, Cloud SQL)
- Managed Redis (ElastiCache, MemoryStore)
- Load balancer (ALB, Cloud Load Balancer)
- Auto-scaling groups
- CI/CD pipeline (GitHub Actions, GitLab CI)
```

## Caching Strategy

```
Request Flow with Cache:

Client Request
      │
      ▼
┌─────────────┐
│ Cache Check │
└──────┬──────┘
       │
   ┌───┴───┐
   │       │
   ▼       ▼
Cache    Cache
Hit      Miss
│         │
│         ▼
│    ┌─────────┐
│    │ Database│
│    │  Query  │
│    └────┬────┘
│         │
│         ▼
│    ┌─────────┐
│    │  Cache  │
│    │  Store  │
│    └────┬────┘
│         │
└────┬────┘
     │
     ▼
  Response

Cache Keys:
• products:${filters} - Product list with filters
• product:${id} - Individual product
• TTL: 60s (list), 300s (individual)

Cache Invalidation:
• On product CREATE - Clear all list caches
• On product UPDATE - Clear specific + list
• On product DELETE - Clear specific + list
```

---

**This architecture ensures**:
- ✅ Scalability (stateless, horizontal scaling)
- ✅ Security (multiple layers)
- ✅ Performance (caching, optimization)
- ✅ Maintainability (clean architecture)
- ✅ Reliability (error handling, logging)
- ✅ Extensibility (modular design)
