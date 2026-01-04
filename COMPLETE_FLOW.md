# 🔄 Complete Application Flow (End-to-End)

## 📋 Table of Contents
1. [Application Architecture](#application-architecture)
2. [User Registration & Login Flow](#user-registration--login-flow)
3. [Product Browsing Flow](#product-browsing-flow)
4. [Shopping Cart Flow](#shopping-cart-flow)
5. [Checkout & Payment Flow](#checkout--payment-flow)
6. [Order Management Flow](#order-management-flow)
7. [Admin Dashboard Flow](#admin-dashboard-flow)
8. [Live Price Update Flow](#live-price-update-flow)

---

## 🏗️ Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER BROWSER                         │
│  ┌────────────────────────────────────────────────────────┐ │
│  │           Frontend (Next.js + React)                   │ │
│  │  - Pages (routing)                                     │ │
│  │  - Components (UI)                                     │ │
│  │  - Zustand Stores (state)                              │ │
│  │  - API Client (axios)                                  │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/HTTPS
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Node.js + Express)               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Routes → Middleware → Controllers → Models            │ │
│  │  - Authentication (JWT)                                │ │
│  │  - Business Logic                                      │ │
│  │  - Data Validation                                     │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    Database (MongoDB)                        │
│  - Users Collection                                          │
│  - Products Collection                                       │
│  - Orders Collection                                         │
│  - Carts Collection                                          │
│  - LivePrices Collection                                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   External Services                          │
│  - Firebase (Authentication)                                 │
│  - GoldAPI.io (Live metal prices)                            │
│  - Stripe (Payment gateway)                                  │
│  - Razorpay (Payment gateway)                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 User Registration & Login Flow

### Step-by-Step Process:

```
1. User visits /login page
   ↓
2. User clicks "Sign in with Google" or enters email/password
   ↓
3. Firebase Authentication handles login
   ↓
4. Firebase returns user object + ID token
   ↓
5. Frontend calls backend API: POST /api/auth/firebase-auth
   Request Body: {
     firebaseUid: "abc123",
     email: "user@example.com",
     name: "John Doe",
     photoURL: "https://..."
   }
   ↓
6. Backend receives request
   ↓
7. Backend checks if user exists in MongoDB
   - If YES: Update user info
   - If NO: Create new user
   ↓
8. Backend generates JWT token
   jwt.sign({ userId, email }, SECRET, { expiresIn: '7d' })
   ↓
9. Backend sends response:
   {
     success: true,
     token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     user: { id, email, name, role }
   }
   ↓
10. Frontend receives response
    ↓
11. Frontend saves token in:
    - localStorage (key: 'token')
    - Zustand store (useAuthStore)
    ↓
12. Frontend fetches user's cart & wishlist from backend
    ↓
13. Frontend syncs cart & wishlist with Zustand stores
    ↓
14. User is redirected to homepage or previous page
    ↓
15. All subsequent API calls include JWT token in headers:
    Authorization: Bearer <token>
```

### Code Flow:

**Frontend (AuthSync.jsx):**
```javascript
onAuthStateChanged(auth, async (firebaseUser) => {
  if (firebaseUser) {
    const idToken = await firebaseUser.getIdToken();
    const response = await authAPI.firebaseAuth({
      firebaseUid: firebaseUser.uid,
      email: firebaseUser.email,
      name: firebaseUser.displayName,
      photoURL: firebaseUser.photoURL
    });
    setAuth(response.data.user, response.data.token);
  }
});
```

**Backend (routes/auth.js):**
```javascript
router.post('/firebase-auth', async (req, res) => {
  const { firebaseUid, email, name, photoURL } = req.body;
  
  let user = await User.findOne({ firebaseUid });
  if (!user) {
    user = new User({ firebaseUid, email, name, photoURL });
    await user.save();
  }
  
  const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, token, user });
});
```

---

## 🛍️ Product Browsing Flow

### Step-by-Step Process:

```
1. User visits /products page
   ↓
2. Frontend renders ProductFilter component
   ↓
3. User selects filters:
   - Category: "Ring"
   - Metal: "Gold"
   - Price Range: ₹10,000 - ₹50,000
   - Karat: 18K
   ↓
4. Frontend calls API: GET /api/products?category=ring&metal=gold&minPrice=10000&maxPrice=50000&karat=18
   ↓
5. Backend receives request
   ↓
6. Backend builds MongoDB filter query:
   {
     category: "ring",
     metal: "gold",
     currentPrice: { $gte: 10000, $lte: 50000 },
     karat: 18
   }
   ↓
7. Backend executes query with pagination:
   Product.find(filter)
     .sort({ createdAt: -1 })
     .limit(12)
     .skip(0)
   ↓
8. Backend sends response:
   {
     success: true,
     products: [...],
     pagination: { page: 1, limit: 12, total: 45, pages: 4 }
   }
   ↓
9. Frontend receives products array
   ↓
10. Frontend renders ProductCard for each product
    ↓
11. User clicks on a product card
    ↓
12. Frontend navigates to /products/[productId]
    ↓
13. Frontend calls API: GET /api/products/:id
    ↓
14. Backend fetches single product from MongoDB
    ↓
15. Frontend displays product details page with:
    - Images gallery
    - Name, description
    - Metal, karat, weight
    - Current price (calculated with live rates)
    - Add to Cart button
    - Add to Wishlist button
```

---

## 🛒 Shopping Cart Flow

### Adding Product to Cart:

```
1. User clicks "Add to Cart" button on ProductCard
   ↓
2. Frontend checks if user is authenticated
   - If NO: Show "Please login" toast → STOP
   - If YES: Continue
   ↓
3. Frontend calls API: POST /api/cart/add
   Request Body: {
     productId: "507f1f77bcf86cd799439011",
     quantity: 1,
     customization: { ... } // optional
   }
   Headers: {
     Authorization: "Bearer <JWT_TOKEN>"
   }
   ↓
4. Backend auth middleware verifies JWT token
   - Extracts userId from token
   - Attaches to req.userId
   ↓
5. Backend checks if product exists and is in stock
   ↓
6. Backend finds or creates user's cart:
   Cart.findOne({ userId: req.userId })
   ↓
7. Backend checks if product already in cart:
   - If YES: Increase quantity
   - If NO: Add new item to cart.items[]
   ↓
8. Backend saves cart to MongoDB
   ↓
9. Backend populates product details:
   cart.populate('items.product')
   ↓
10. Backend sends response:
    {
      success: true,
      cart: {
        items: [
          {
            product: { _id, name, currentPrice, images, ... },
            quantity: 2,
            customization: { ... }
          }
        ]
      }
    }
    ↓
11. Frontend receives response
    ↓
12. Frontend calculates totals:
    totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    totalPrice = items.reduce((sum, item) => sum + (item.product.currentPrice * item.quantity), 0)
    ↓
13. Frontend updates Zustand cart store:
    setCart(items, totalItems, totalPrice)
    ↓
14. Frontend shows success toast: "Added to cart!"
    ↓
15. Cart icon badge updates with new count
```

### Viewing Cart:

```
1. User clicks cart icon in navbar
   ↓
2. Frontend navigates to /cart
   ↓
3. Frontend calls API: GET /api/cart
   ↓
4. Backend fetches user's cart with populated products
   ↓
5. Frontend displays cart items with:
   - Product image, name
   - Quantity controls (+/-)
   - Remove button
   - Price per item
   - Subtotal
   ↓
6. Frontend shows total price and "Proceed to Checkout" button
```

### Updating Quantity:

```
1. User clicks + or - button
   ↓
2. Frontend calls API: PUT /api/cart/update
   Request Body: {
     productId: "...",
     quantity: 3
   }
   ↓
3. Backend updates cart item quantity
   - If quantity <= 0: Remove item from cart
   ↓
4. Backend saves and returns updated cart
   ↓
5. Frontend updates Zustand store
   ↓
6. UI re-renders with new quantity and total
```

---

## 💳 Checkout & Payment Flow

### Complete Checkout Process:

```
1. User clicks "Proceed to Checkout" from cart
   ↓
2. Frontend navigates to /checkout
   ↓
3. Frontend displays checkout form with 3 sections:
   - Shipping Address
   - Payment Method
   - Order Summary
   ↓
4. User fills shipping address:
   - Full Name
   - Phone Number
   - Address Line 1 & 2
   - City, State, Pincode
   - Country
   ↓
5. User selects payment method:
   - Stripe (Credit/Debit Card)
   - Razorpay (UPI, Cards, Wallets)
   - Cash on Delivery
   ↓
6. User clicks "Place Order" button
```

### Payment Flow (Stripe Example):

```
7. Frontend calls API: POST /api/payment/stripe/create-intent
   Request Body: {
     amount: 25000 // Total cart amount
   }
   ↓
8. Backend creates Stripe Payment Intent:
   stripe.paymentIntents.create({
     amount: 25000 * 100, // Convert to cents
     currency: 'usd',
     metadata: { userId }
   })
   ↓
9. Backend returns client secret:
   {
     success: true,
     clientSecret: "pi_xxx_secret_yyy",
     paymentIntentId: "pi_xxx"
   }
   ↓
10. Frontend displays Stripe payment form
    ↓
11. User enters card details:
    - Card Number
    - Expiry Date
    - CVV
    ↓
12. Stripe processes payment
    ↓
13. Payment Success/Failure
    ↓
14. Frontend calls API: POST /api/payment/stripe/verify
    Request Body: {
      paymentIntentId: "pi_xxx"
    }
    ↓
15. Backend verifies payment with Stripe:
    stripe.paymentIntents.retrieve(paymentIntentId)
    ↓
16. If payment succeeded:
    Frontend calls API: POST /api/orders
    Request Body: {
      items: [...cart items...],
      shippingAddress: { ... },
      paymentMethod: "stripe",
      paymentId: "pi_xxx"
    }
    ↓
17. Backend creates order:
    - Validates items and stock
    - Calculates total amount
    - Creates Order document
    - Clears user's cart
    - Decreases product stock quantities
    ↓
18. Backend returns order:
    {
      success: true,
      order: {
        _id: "order_123",
        orderStatus: "processing",
        totalAmount: 25000,
        items: [...],
        shippingAddress: {...}
      }
    }
    ↓
19. Frontend redirects to /order-confirmation?orderId=order_123
    ↓
20. Frontend displays order confirmation with:
    - Order ID
    - Order details
    - Estimated delivery date
    - "Track Order" button
```

---

## 📦 Order Management Flow

### User Views Orders:

```
1. User goes to /profile → My Orders tab
   ↓
2. Frontend calls API: GET /api/orders/my-orders
   ↓
3. Backend fetches all orders for user:
   Order.find({ userId })
     .populate('items.product')
     .sort({ createdAt: -1 })
   ↓
4. Backend returns orders array
   ↓
5. Frontend displays orders list with:
   - Order ID
   - Order Date
   - Total Amount
   - Order Status (processing/shipped/delivered)
   - Items count
   ↓
6. User clicks on an order
   ↓
7. Frontend calls API: GET /api/orders/:orderId
   ↓
8. Backend fetches order details
   ↓
9. Frontend displays full order details:
   - All items with images
   - Shipping address
   - Payment status
   - Tracking number (if shipped)
   - Order timeline
```

### Admin Updates Order Status:

```
1. Admin goes to /admin/orders
   ↓
2. Frontend calls API: GET /admin/orders
   ↓
3. Backend returns all orders with pagination
   ↓
4. Admin clicks "Update Status" on an order
   ↓
5. Admin selects new status:
   - Processing → Confirmed
   - Confirmed → Shipped
   - Shipped → Delivered
   ↓
6. Admin enters tracking number (if shipping)
   ↓
7. Frontend calls API: PUT /admin/orders/:id/status
   Request Body: {
     status: "shipped",
     trackingNumber: "TRACK123456"
   }
   ↓
8. Backend updates order:
   order.orderStatus = "shipped"
   order.trackingNumber = "TRACK123456"
   order.save()
   ↓
9. Backend returns updated order
   ↓
10. Frontend refreshes orders list
    ↓
11. User can now see updated status and tracking number
```

---

## 👨‍💼 Admin Dashboard Flow

### Dashboard Statistics:

```
1. Admin logs in and goes to /admin
   ↓
2. Frontend calls API: GET /admin/stats
   ↓
3. Backend performs multiple database queries:

   a) Total Products:
      Product.countDocuments()

   b) Total Orders:
      Order.countDocuments()

   c) Total Users:
      User.countDocuments()

   d) Pending Orders:
      Order.countDocuments({ orderStatus: 'processing' })

   e) Total Revenue:
      Order.aggregate([
        { $match: { paymentStatus: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ])

   f) Recent Orders:
      Order.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(10)

   g) Low Stock Products:
      Product.find({ stockQuantity: { $lt: 5 } })
        .limit(10)
   ↓
4. Backend returns all stats
   ↓
5. Frontend displays dashboard with:
   - Statistics cards (total products, orders, users, revenue)
   - Recent orders table
   - Low stock alerts
   - Quick action buttons
```

### Product Management:

```
1. Admin clicks "Manage Products"
   ↓
2. Frontend calls API: GET /admin/products
   ↓
3. Backend returns products with search & filter
   ↓
4. Admin clicks "Add New Product"
   ↓
5. Frontend shows product form with fields:
   - Name, Description
   - Category (ring, necklace, etc.)
   - Metal (gold, silver, platinum)
   - Karat (for gold)
   - Weight (grams)
   - Stone Type & Weight
   - Base Price
   - Making Charges %
   - Images (URLs)
   - Stock Quantity
   ↓
6. Admin fills form and clicks "Create"
   ↓
7. Frontend calls API: POST /admin/products
   Request Body: { ...all product fields... }
   ↓
8. Backend creates product:
   - Validates data
   - Calculates currentPrice using live rates
   - Saves to MongoDB
   ↓
9. Backend returns created product
   ↓
10. Frontend shows success message
    ↓
11. Product appears in products list
```

---

## 💰 Live Price Update Flow

### Automatic Price Update (Server Startup):

```
1. Backend server starts (npm start)
   ↓
2. server.js executes:
   app.listen(PORT, async () => {
     await updateLivePrices();
   })
   ↓
3. priceService.updateLivePrices() is called
   ↓
4. Service calls GoldAPI.io:

   a) GET https://www.goldapi.io/api/XAU/INR
      → Gold price per gram (24K)

   b) GET https://www.goldapi.io/api/XAG/INR
      → Silver price per gram

   c) GET https://www.goldapi.io/api/XPT/INR
      → Platinum price per gram
   ↓
5. Service receives live prices:
   {
     gold: 6500,      // ₹ per gram
     silver: 85,      // ₹ per gram
     platinum: 3200,  // ₹ per gram
     diamond: 400000  // ₹ per carat (fixed)
   }
   ↓
6. Service updates LivePrice collection:
   LivePrice.findOneAndUpdate(
     {},
     { gold, silver, platinum, diamond, lastUpdated: new Date() },
     { upsert: true }
   )
   ↓
7. Service fetches all products from database
   ↓
8. For each product, calculate new price:

   Example for Gold Ring:
   - Metal Price = gold_rate × weight × (karat/24)
                 = 6500 × 5 × (18/24)
                 = 24,375

   - Stone Price = diamond_rate × stone_weight
                 = 400000 × 0.5
                 = 200,000

   - Making Charges = (Metal Price + Stone Price) × (making_charges_percent/100)
                    = (24,375 + 200,000) × (10/100)
                    = 22,437.5

   - Final Price = Metal Price + Stone Price + Making Charges + Base Price
                 = 24,375 + 200,000 + 22,437.5 + 5000
                 = ₹251,812.50
   ↓
9. Service updates each product's currentPrice
   ↓
10. All products now have updated prices
    ↓
11. Console logs: "✅ Live prices updated successfully"
```

### Manual Price Update (Admin):

```
1. Admin goes to /admin dashboard
   ↓
2. Admin clicks "Update Live Prices" button
   ↓
3. Frontend calls API: POST /admin/update-prices
   ↓
4. Backend triggers same updateLivePrices() flow
   ↓
5. Backend returns updated prices
   ↓
6. Frontend shows success message
   ↓
7. All product prices are now updated
```

### Frontend Live Price Display:

```
1. User visits homepage
   ↓
2. LivePriceDisplay component mounts
   ↓
3. Component calls API: GET /api/prices/live
   ↓
4. Backend fetches from LivePrice collection
   ↓
5. Backend returns:
   {
     gold: 6500,
     silver: 85,
     diamond: 400000,
     platinum: 3200,
     lastUpdated: "2024-01-04T10:30:00Z"
   }
   ↓
6. Frontend displays price cards with:
   - Metal name & icon
   - Current price
   - Last updated time
   ↓
7. Component sets interval to refresh every 5 minutes:
   setInterval(fetchPrices, 5 * 60 * 1000)
```

---

## 🎨 Custom Jewelry Configurator Flow

```
1. User goes to /configurator
   ↓
2. User selects options:
   - Metal: Gold
   - Karat: 18K
   - Weight: 10 grams
   - Stone: Diamond
   - Stone Weight: 1 carat
   - Making Charges: 15%
   ↓
3. On each change, frontend calls API: POST /api/prices/calculate
   Request Body: {
     metal: "gold",
     weight: 10,
     karat: 18,
     stoneType: "diamond",
     stoneWeight: 1,
     makingCharges: 15
   }
   ↓
4. Backend fetches current live prices
   ↓
5. Backend calculates estimated price:
   - Metal: 6500 × 10 × (18/24) = ₹48,750
   - Stone: 400000 × 1 = ₹400,000
   - Making: (48,750 + 400,000) × 0.15 = ₹67,312.50
   - Total: ₹516,062.50
   ↓
6. Backend returns:
   {
     estimatedPrice: 516062.50,
     breakdown: {
       metalPrice: 48750,
       stonePrice: 400000,
       makingCharges: 67312.50
     }
   }
   ↓
7. Frontend displays:
   - Total estimated price
   - Price breakdown
   - "Add to Cart" button (to create custom order)
```

---

## 🔒 Security Flow

### JWT Token Verification:

```
Every Protected API Request:

1. Frontend sends request with header:
   Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   ↓
2. Request reaches backend
   ↓
3. Auth middleware intercepts:
   const token = req.header('Authorization')?.replace('Bearer ', '')
   ↓
4. Middleware verifies token:
   const decoded = jwt.verify(token, JWT_SECRET)
   ↓
5. If valid:
   - Extract userId from token
   - Fetch user from database
   - Attach to req.user and req.userId
   - Call next() → Continue to route handler
   ↓
6. If invalid/expired:
   - Return 401 Unauthorized
   - Frontend intercepts 401
   - Clears localStorage
   - Redirects to /login
```

### Admin Authorization:

```
Admin-Only Routes:

1. Request passes through auth middleware (JWT verification)
   ↓
2. Request reaches isAdmin middleware
   ↓
3. Middleware checks:
   if (req.user.role !== 'admin') {
     return 403 Forbidden
   }
   ↓
4. If admin:
   - Call next() → Continue to route handler
   ↓
5. If not admin:
   - Return 403 Forbidden
   - Frontend shows "Access Denied" message
```

---

## 📊 Complete Data Flow Diagram

```
┌──────────────┐
│   Browser    │
│  (Frontend)  │
└──────┬───────┘
       │
       │ 1. User Action (Click, Submit)
       ↓
┌──────────────┐
│ React Event  │
│   Handler    │
└──────┬───────┘
       │
       │ 2. API Call (axios)
       ↓
┌──────────────┐
│   Axios      │
│ Interceptor  │ → Add JWT Token
└──────┬───────┘
       │
       │ 3. HTTP Request
       ↓
┌──────────────┐
│   Backend    │
│   Express    │
└──────┬───────┘
       │
       │ 4. Middleware Chain
       ↓
┌──────────────┐
│ Auth/Admin   │
│  Middleware  │ → Verify Token
└──────┬───────┘
       │
       │ 5. Route Handler
       ↓
┌──────────────┐
│  Controller  │
│   Logic      │
└──────┬───────┘
       │
       │ 6. Database Query
       ↓
┌──────────────┐
│   MongoDB    │
│   Mongoose   │
└──────┬───────┘
       │
       │ 7. Data Response
       ↓
┌──────────────┐
│   Backend    │
│   Response   │
└──────┬───────┘
       │
       │ 8. HTTP Response
       ↓
┌──────────────┐
│   Axios      │
│ Interceptor  │ → Handle 401
└──────┬───────┘
       │
       │ 9. Response Data
       ↓
┌──────────────┐
│   Zustand    │
│    Store     │ → Update State
└──────┬───────┘
       │
       │ 10. State Change
       ↓
┌──────────────┐
│    React     │
│  Re-render   │
└──────┬───────┘
       │
       │ 11. UI Update
       ↓
┌──────────────┐
│   Browser    │
│   Display    │
└──────────────┘
```

---

## 🎯 Key Takeaways

1. **Authentication**: Firebase → Backend JWT → localStorage → All API calls
2. **State Management**: Zustand stores with localStorage persistence
3. **API Communication**: Axios with interceptors for token & error handling
4. **Real-time Pricing**: GoldAPI.io → Backend calculation → Product prices
5. **Payment**: Stripe/Razorpay → Verify → Create Order → Clear Cart
6. **Admin**: Role-based access control with isAdmin middleware
7. **Security**: JWT tokens, CORS, input validation, error handling

---

## 📝 Summary

This jewelry e-commerce application follows a modern full-stack architecture with:

- **Frontend**: Next.js (React) with Zustand for state management
- **Backend**: Node.js (Express) with MongoDB database
- **Authentication**: Firebase + JWT dual authentication
- **Payments**: Stripe & Razorpay integration
- **Real-time Features**: Live metal prices from GoldAPI.io
- **Admin Panel**: Complete product, order, and user management
- **Security**: JWT tokens, role-based access, CORS protection

The application handles the complete e-commerce flow from browsing products to order delivery, with real-time pricing updates and secure payment processing.


