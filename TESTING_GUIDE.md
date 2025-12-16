# API Testing Guide

Quick guide to test the E-Commerce API endpoints using the Swagger UI or curl/Postman.

## Access Swagger UI

Open your browser and navigate to: **http://localhost:3000/api/docs**

## Test Credentials

### Admin Account
- **Email**: `admin@ecommerce.com`
- **Password**: `Admin@123`

### Customer Accounts
- **Email**: `customer1@example.com` or `customer2@example.com`
- **Password**: `Customer@123`

## Testing Flow

### 1. Register a New User

**Endpoint**: `POST /auth/register`

```json
{
  "email": "newuser@example.com",
  "password": "Test@123",
  "name": "New User"
}
```

**Response**: You'll get an `access_token` and user details.

### 2. Login

**Endpoint**: `POST /auth/login`

```json
{
  "email": "admin@ecommerce.com",
  "password": "Admin@123"
}
```

**Response**: Copy the `access_token` from the response.

### 3. Authorize in Swagger

1. Click the **"Authorize"** button at the top right of Swagger UI
2. Enter: `Bearer <your_access_token>`
3. Click "Authorize"
4. Now all protected endpoints are accessible

### 4. Get All Products (Public)

**Endpoint**: `GET /products`

**Query Parameters** (optional):
- `category`: Filter by category (e.g., "Electronics")
- `minPrice`: Minimum price
- `maxPrice`: Maximum price
- `isAvailable`: true/false
- `search`: Search by name
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Example**: Get all Electronics under $1000
```
GET /products?category=Electronics&maxPrice=1000
```

### 5. Create a Product (Admin Only)

**Endpoint**: `POST /products`

```json
{
  "name": "New Product",
  "description": "Product description",
  "price": 99.99,
  "category": "Electronics",
  "stock": 50,
  "isAvailable": true,
  "imageUrl": "https://example.com/image.jpg"
}
```

**Note**: Must be logged in as Admin.

### 6. Update a Product (Admin Only)

**Endpoint**: `PATCH /products/{id}`

```json
{
  "price": 89.99,
  "stock": 45
}
```

### 7. Create an Order (Customer)

**Endpoint**: `POST /orders`

```json
{
  "items": [
    {
      "productId": "<product-id-from-get-products>",
      "quantity": 2
    },
    {
      "productId": "<another-product-id>",
      "quantity": 1
    }
  ]
}
```

**Important**: 
- Get product IDs from the `GET /products` endpoint
- System validates stock and calculates total automatically
- Order will be created with status "PENDING"

### 8. Get All Orders

**Endpoint**: `GET /orders`

- **Admin**: Sees all orders
- **Customer**: Sees only their own orders

### 9. Update Order Status (Admin Only)

**Endpoint**: `PATCH /orders/{id}/status`

```json
{
  "status": "PROCESSING"
}
```

**Valid Status Transitions**:
- PENDING → PROCESSING or CANCELLED
- PROCESSING → SHIPPED or CANCELLED
- SHIPPED → DELIVERED

## Testing Real-Time WebSocket Updates

### Using Browser Console

```javascript
// Connect to WebSocket (replace with your JWT token)
const socket = io('http://localhost:3000/orders', {
  auth: {
    token: 'your-jwt-token-here'
  }
});

// Listen for order status updates
socket.on('orderStatusUpdate', (data) => {
  console.log('Order status updated:', data);
});

// Listen for connection
socket.on('connect', () => {
  console.log('Connected to WebSocket');
});

// Listen for errors
socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
});
```

### Testing Flow
1. Login as a customer and get JWT token
2. Connect to WebSocket with the token
3. Create an order
4. In another browser/tab, login as admin
5. Update the order status
6. Customer's WebSocket connection will receive real-time update

## Curl Examples

### Register
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@123",
    "name": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@ecommerce.com",
    "password": "Admin@123"
  }'
```

### Get Products
```bash
curl http://localhost:3000/products
```

### Create Product (Admin)
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Test Product",
    "price": 99.99,
    "category": "Electronics",
    "stock": 10
  }'
```

### Create Order
```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "items": [
      {
        "productId": "PRODUCT_ID_HERE",
        "quantity": 2
      }
    ]
  }'
```

## Testing Cache Performance

1. **First Request** (Cache Miss):
```bash
curl http://localhost:3000/products
```
Check logs - you'll see "Cache miss" message and database query.

2. **Second Request** (Cache Hit):
```bash
curl http://localhost:3000/products
```
Check logs - you'll see "Cache hit" message, much faster response.

3. **Update Product** (Cache Invalidation):
```bash
curl -X PATCH http://localhost:3000/products/PRODUCT_ID \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"price": 99.99}'
```
Cache is automatically invalidated.

4. **Next Request** (Fresh Cache):
```bash
curl http://localhost:3000/products
```
Cache is repopulated with fresh data.

## Testing Rate Limiting

Try making multiple requests quickly to the same endpoint:

```bash
# This will eventually return 429 Too Many Requests
for i in {1..20}; do
  curl http://localhost:3000/products
done
```

Rate limits:
- Auth endpoints: 3-5 requests per minute
- Other endpoints: 100 requests per minute

## Testing Error Handling

### Invalid Data
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "password": "weak",
    "name": "A"
  }'
```
**Expected**: 400 Bad Request with validation errors

### Unauthorized Access
```bash
curl http://localhost:3000/orders
```
**Expected**: 401 Unauthorized

### Admin-Only Endpoint (Customer Token)
```bash
curl -X POST http://localhost:3000/products \
  -H "Authorization: Bearer CUSTOMER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test"}'
```
**Expected**: 403 Forbidden

### Non-Existent Resource
```bash
curl http://localhost:3000/products/invalid-id
```
**Expected**: 404 Not Found

## Performance Testing

### Simple Load Test
```bash
# Install Apache Bench
# Windows: Download from Apache HTTP Server
# Mac: brew install httpd
# Linux: apt-get install apache2-utils

# Test 100 requests, 10 concurrent
ab -n 100 -c 10 http://localhost:3000/products
```

### Check Logs

Watch the application logs for:
- Request logging (method, URL, status code, response time)
- Cache hits/misses
- Database queries
- Error messages

## Automated Testing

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
Open `coverage/lcov-report/index.html` to view coverage report.

## Common Issues & Solutions

### Issue: 401 Unauthorized
**Solution**: Make sure you're including the JWT token in the Authorization header: `Bearer YOUR_TOKEN`

### Issue: 403 Forbidden
**Solution**: You're trying to access an admin-only endpoint with a customer token. Login as admin.

### Issue: 404 Not Found for Product/Order
**Solution**: Use valid UUIDs. Get product/order IDs from the GET endpoints.

### Issue: 400 Validation Error
**Solution**: Check the error message for specific validation failures (email format, password strength, etc.)

### Issue: WebSocket Connection Failed
**Solution**: Ensure JWT token is valid and included in the auth object when connecting.

## Next Steps

After testing the basic functionality:

1. **Test Edge Cases**:
   - Order with insufficient stock
   - Invalid status transitions
   - Duplicate email registration
   - Pagination boundaries

2. **Test Performance**:
   - Load testing with multiple concurrent requests
   - Cache performance monitoring
   - Database query optimization

3. **Test Security**:
   - JWT token expiration
   - Rate limiting thresholds
   - SQL injection attempts (should be prevented by Prisma)
   - XSS attempts (should be sanitized)

4. **Test Monitoring**:
   - Check application logs
   - Monitor Docker container health
   - Watch Redis cache metrics
   - Track database connection pool

---

Happy Testing! 🚀
