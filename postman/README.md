# Postman Collections for E-Commerce API

This folder contains Postman collections and environment files for testing the E-Commerce API.

## Files

- **E-Commerce-API.postman_collection.json** - Complete API collection with all endpoints
- **E-Commerce-Environment.postman_environment.json** - Environment variables for local development

## Import Instructions

### 1. Import Collection

1. Open Postman
2. Click **Import** button (top left)
3. Select **E-Commerce-API.postman_collection.json**
4. Click **Import**

### 2. Import Environment

1. Click **Import** button again
2. Select **E-Commerce-Environment.postman_environment.json**
3. Click **Import**
4. Select "E-Commerce Local Environment" from the environment dropdown (top right)

## Quick Start Guide

### Step 1: Login as Admin

1. Go to **Authentication** folder
2. Run **Login as Admin** request
3. Token will be automatically saved to `admin_token` variable

### Step 2: Login as Customer

1. Run **Login as Customer** request
2. Token will be automatically saved to `customer_token` variable

### Step 3: Test Product Endpoints

1. Run **Get All Products** (no auth required)
2. Switch to admin token to create/update/delete products
3. Try filtering products by category, price, etc.

### Step 4: Test Order Flow

1. Switch to customer token
2. Get a product ID from products list
3. Update the **Create Order** request with real product ID
4. Create an order
5. Switch to admin token
6. Update order status (PROCESSING → SHIPPED → DELIVERED)

## Collection Structure

### 📁 Authentication
- Register Customer
- Login as Admin
- Login as Customer
- Register Invalid Password (validation test)

### 📁 Products
- Get All Products (with filters)
- Get Products by Category
- Get Products by Price Range
- Search Products
- Get Product by ID
- Create Product (Admin)
- Update Product (Admin)
- Delete Product (Admin)

### 📁 Orders
- Create Order
- Get All Orders
- Get Order by ID
- Update Order Status to PROCESSING (Admin)
- Update Order Status to SHIPPED (Admin)
- Update Order Status to DELIVERED (Admin)

### 📁 Testing & Validation
- Test Rate Limiting
- Test Unauthorized Access
- Test Invalid Product ID
- Test Customer Creating Product (should fail)

## Variables

The collection uses these variables:

- `base_url` - API base URL (default: http://localhost:3000)
- `access_token` - Current active token
- `admin_token` - Admin user token
- `customer_token` - Customer user token
- `product_id` - Product ID for CRUD operations
- `order_id` - Order ID for status updates

## Authentication

Most endpoints require authentication. The collection is configured to automatically use the `access_token` variable.

**Pre-request Scripts** automatically switch between admin and customer tokens based on the endpoint requirements.

### Manual Token Switching

If needed, you can manually switch tokens:

```javascript
// Use admin token
pm.collectionVariables.set("access_token", pm.collectionVariables.get("admin_token"));

// Use customer token
pm.collectionVariables.set("access_token", pm.collectionVariables.get("customer_token"));
```

## Example Workflows

### Workflow 1: Admin Managing Products

1. **Login as Admin**
2. **Create Product** - Save product ID automatically
3. **Get All Products** - See the new product
4. **Update Product** - Change price or stock
5. **Get Product by ID** - Verify changes
6. **Delete Product** - Clean up

### Workflow 2: Customer Ordering

1. **Login as Customer**
2. **Get All Products** - Browse available products
3. **Create Order** - Use product IDs from step 2
4. **Get All Orders** - See your order with PENDING status
5. **Login as Admin** (separate tab/request)
6. **Update Order Status** - Change to PROCESSING
7. Check customer order again - See real-time update

### Workflow 3: Testing Filters

1. **Get Products by Category** - Filter by "Electronics"
2. **Get Products by Price Range** - $100-$500
3. **Search Products** - Search for "iPhone"
4. Compare results and cache performance in logs

### Workflow 4: Testing Security

1. **Test Unauthorized Access** - Try creating product without token
2. **Test Customer Creating Product** - Should be forbidden
3. **Test Rate Limiting** - Run multiple requests quickly
4. **Test Invalid Product ID** - Should return 404

## Response Handling

The collection includes test scripts that:

1. **Auto-save tokens** when logging in
2. **Auto-save IDs** when creating products/orders
3. **Log results** to Postman console
4. **Validate responses** automatically

## Tips

### Viewing Logs

1. Open Postman Console (View → Show Postman Console or Ctrl+Alt+C)
2. Run requests to see detailed logs
3. Check token saves and variable updates

### Cache Testing

1. Run **Get All Products** twice
2. First request: Cache miss (slower)
3. Second request: Cache hit (faster)
4. Check server logs for cache performance

### Testing Filters

Enable/disable query parameters by toggling checkboxes in the request URL to test different filter combinations.

### Rate Limiting

To test rate limiting:
1. Select **Test Rate Limiting** request
2. Use Postman Runner
3. Set iterations to 20
4. Run collection
5. Should see 429 errors after threshold

## Common Issues

### Issue: 401 Unauthorized

**Solution**: Make sure you've logged in and the token is saved. Check the Authorization tab.

### Issue: 403 Forbidden

**Solution**: Endpoint requires admin role. Switch to admin token using the pre-request script.

### Issue: 404 Not Found

**Solution**: Product or order ID doesn't exist. Run "Get All Products" or "Get All Orders" first to get valid IDs.

### Issue: Product ID not set

**Solution**: 
1. Run "Get All Products"
2. Copy a product ID from the response
3. Set it in the collection variables (product_id)


## Advanced Usage

### Running Full Test Suite

1. Click on collection name
2. Click **Run** button
3. Select all requests
4. Set delay to 500ms
5. Click **Run E-Commerce API**

This will run all requests in sequence with automatic token management.

### Exporting Test Results

1. Run collection with Runner
2. Click **Export Results**
3. Save as JSON or HTML

## Support

For issues or questions:
1. Check the main README.md
2. Review TESTING_GUIDE.md
3. Check Swagger documentation at http://localhost:3000/api/docs

---

Happy Testing! 🚀
