# 📚 Frontend Flow Samajhte Hain (Simple Hindi Mein)

## 🎯 Overall Flow (Kaise Kaam Karta Hai)

Frontend ek jewelry shop ki display window ki tarah hai jo:

1. **User ko products dikhata hai** (beautiful UI)
2. **Backend se data fetch karta hai** (API calls)
3. **User actions handle karta hai** (cart, wishlist, orders)
4. **State manage karta hai** (Zustand stores)
5. **Authentication handle karta hai** (Firebase + JWT)

---

## 📁 Frontend Folder Structure

```
frontend/
├── app/                    ← Next.js pages (routing)
│   ├── page.jsx           ← Home page
│   ├── products/          ← Products listing & details
│   ├── cart/              ← Shopping cart
│   ├── checkout/          ← Checkout page
│   ├── admin/             ← Admin dashboard
│   └── ...
├── components/            ← Reusable UI components
│   ├── Navbar.jsx
│   ├── ProductCard.jsx
│   ├── Footer.jsx
│   └── ...
├── lib/                   ← Utility libraries
│   ├── api.js            ← API calls (axios)
│   └── firebase.js       ← Firebase config
├── store/                 ← State management (Zustand)
│   ├── useAuthStore.js   ← Authentication state
│   ├── useCartStore.js   ← Cart state
│   └── useWishlistStore.js ← Wishlist state
└── public/                ← Static files (images, icons)
```

---

## 🚀 Technology Stack

- **Next.js 14** - React framework with App Router
- **React** - UI library
- **Tailwind CSS** - Styling
- **Zustand** - State management (localStorage persist)
- **Firebase** - Authentication (Google, Email)
- **Axios** - HTTP requests
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

---

## 📄 File-by-File Explanation

### 1️⃣ lib/firebase.js - Firebase Configuration

**Purpose:** Firebase authentication setup

```javascript
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  // ... other config
};
```

**Key Points:**
- Environment variables se config load hota hai
- `getApps()` check karta hai ki already initialized hai ya nahi
- `auth` object export hota hai for authentication

---

### 2️⃣ lib/api.js - API Client & All API Calls

**Axios Instance Setup:**

```javascript
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});
```

**Request Interceptor:**
- Har request mein automatically JWT token add karta hai
- `localStorage` se token fetch karta hai
- `Authorization: Bearer <token>` header add karta hai

**Response Interceptor:**
- 401 (Unauthorized) error pe automatically logout karta hai
- localStorage clear karta hai
- Login page pe redirect karta hai

**API Categories:**

1. **authAPI** - Login, register, profile
2. **productsAPI** - Products CRUD
3. **pricesAPI** - Live prices, calculate custom price
4. **cartAPI** - Cart operations
5. **wishlistAPI** - Wishlist operations
6. **ordersAPI** - Order management
7. **paymentAPI** - Stripe & Razorpay payments
8. **adminAPI** - Admin dashboard & management

---

### 3️⃣ store/useAuthStore.js - Authentication State

**Zustand Store with Persist:**

**State:**
- `user` - User object (name, email, role)
- `token` - JWT token
- `isAuthenticated` - Boolean flag

**Actions:**

1. **setAuth(user, token)** - Login success ke baad call hota hai
   - User aur token set karta hai
   - localStorage mein token save karta hai
   
2. **logout()** - Logout karne ke liye
   - User aur token clear karta hai
   - Cart aur wishlist bhi clear karta hai
   - localStorage se sab kuch remove karta hai

**Persist:**
- `localStorage` mein 'auth-storage' key se save hota hai
- Page refresh ke baad bhi user logged in rahta hai

---

### 4️⃣ store/useCartStore.js - Shopping Cart State

**State:**
- `items[]` - Cart items array
- `totalItems` - Total quantity
- `totalPrice` - Total amount

**Actions:**

1. **addItem(item)** - Cart mein add karo
   - Agar already hai toh quantity increase karo
   - Nahi hai toh naya item add karo
   
2. **removeItem(itemId)** - Item remove karo
   
3. **updateQuantity(itemId, quantity)** - Quantity change karo
   
4. **clearCart()** - Pura cart empty karo
   
5. **setCart(items, totalItems, totalPrice)** - Backend se cart sync karo
   - Backend response ko format karke store mein save karta hai

**Helper Function:**
- `calculateTotals(items)` - Total items aur price calculate karta hai

---

### 5️⃣ store/useWishlistStore.js - Wishlist State

**State:**
- `items[]` - Product IDs array (sirf IDs, pura product nahi)
- `totalItems` - Total wishlist items

**Actions:**

1. **addItem(productId)** - Wishlist mein add karo
   - Duplicate check karta hai
   
2. **removeItem(productId)** - Remove karo
   
3. **setWishlist(items)** - Backend se sync karo
   
4. **isInWishlist(productId)** - Check karo ki product wishlist mein hai ya nahi
   
5. **clearWishlist()** - Pura wishlist clear karo

---

### 6️⃣ components/Navbar.jsx - Navigation Bar

**Features:**
- Logo aur navigation links
- Cart icon with item count badge
- Wishlist icon with count badge
- User profile menu
- Login/Logout button
- Mobile responsive menu

**Key Functionality:**

```javascript
const handleLogout = async () => {
  await signOut(auth);      // Firebase logout
  clearCart();              // Cart clear
  clearWishlist();          // Wishlist clear
  logout();                 // Auth store clear
};
```

**Zustand Stores Used:**
- `useAuthStore` - User info, authentication status
- `useCartStore` - Cart item count
- `useWishlistStore` - Wishlist item count

**Conditional Rendering:**
- Cart & Wishlist icons sirf logged-in users ko dikhte hain
- Login button ya User menu conditionally show hota hai

---

### 7️⃣ components/ProductCard.jsx - Product Display Card

**Props:**
- `product` - Product object with all details

**Features:**
- Product image with fallback
- Product name, description
- Metal type, karat, weight display
- Current price (formatted in INR)
- "Add to Cart" button
- "Out of Stock" badge

**Key Function:**

```javascript
const handleAddToCart = async () => {
  // 1. Check if user logged in
  if (!isAuthenticated) {
    toast.error('Please login to add items to cart');
    return;
  }

  // 2. API call to add to cart
  const response = await cartAPI.add({
    productId: product._id,
    quantity: 1,
  });

  // 3. Update Zustand store
  setCart(cartData.items, totalItems, totalPrice);

  // 4. Show success message
  toast.success('Added to cart!');
};
```

**Price Formatting:**
- `toLocaleString('en-IN')` - Indian number format (₹1,23,456.00)

---

### 8️⃣ app/page.jsx - Home Page

**Sections:**

1. **Hero Section**
   - Main heading with tagline
   - "Shop Now" button → /products
   - "Custom Design" button → /configurator

2. **Live Price Display**
   - Current gold, silver, diamond prices
   - Real-time updates

3. **Features Section**
   - Live Pricing
   - Certified Quality
   - Free Shipping
   - Custom Design

**Components Used:**
- `LivePriceDisplay` - Shows current metal prices
- `CategoryNav` - Category navigation
- Lucide icons - Sparkles, Shield, Truck, Award

---

### 9️⃣ app/products/page.jsx - Products Listing

**Features:**
- Product grid with filters
- Category filter (ring, necklace, bracelet, etc.)
- Metal filter (gold, silver, platinum)
- Price range filter
- Karat filter
- Sort options (price, newest)
- Pagination

**State Management:**
- `useState` for filters, products, loading
- `useEffect` for fetching products on filter change

**API Call:**
```javascript
const response = await productsAPI.getAll({
  category,
  metal,
  minPrice,
  maxPrice,
  karat,
  sortBy,
  page,
  limit: 12,
});
```

---

### 🔟 app/cart/page.jsx - Shopping Cart

**Features:**
- Cart items list with images
- Quantity update buttons (+/-)
- Remove item button
- Total price calculation
- "Proceed to Checkout" button
- Empty cart message

**Key Functions:**

1. **fetchCart()** - Backend se cart fetch karo
2. **handleUpdateQuantity()** - Quantity change karo
3. **handleRemoveItem()** - Item remove karo
4. **handleCheckout()** - Checkout page pe redirect karo

**Flow:**
```
User clicks +/- → handleUpdateQuantity()
    ↓
API call to backend
    ↓
Backend updates cart
    ↓
Response aata hai
    ↓
Zustand store update
    ↓
UI re-render
```

---

### 1️⃣1️⃣ app/checkout/page.jsx - Checkout Page

**Steps:**

1. **Shipping Address Form**
   - Name, phone, address, city, state, pincode
   - Validation

2. **Payment Method Selection**
   - Stripe (Credit/Debit card)
   - Razorpay (UPI, Cards, Wallets)
   - Cash on Delivery

3. **Order Summary**
   - Cart items review
   - Total amount

4. **Place Order Button**

**Payment Flow (Stripe):**
```
User clicks "Pay with Stripe"
    ↓
Create payment intent (backend API)
    ↓
Get client secret
    ↓
Stripe payment form
    ↓
User enters card details
    ↓
Payment success/failure
    ↓
Verify payment (backend API)
    ↓
Create order (backend API)
    ↓
Redirect to order confirmation
```

---

### 1️⃣2️⃣ app/admin/page.jsx - Admin Dashboard

**Only accessible to admin users**

**Sections:**

1. **Statistics Cards**
   - Total Products
   - Total Orders
   - Total Users
   - Total Revenue
   - Pending Orders

2. **Recent Orders Table**
   - Order ID, customer, amount, status
   - Quick status update

3. **Low Stock Products**
   - Products with quantity < 5
   - Alert for restocking

4. **Quick Actions**
   - Update Live Prices button
   - Add New Product button

**API Calls:**
```javascript
const stats = await adminAPI.getStats();
// Returns: totalProducts, totalOrders, totalUsers,
//          totalRevenue, recentOrders, lowStockProducts
```

---

### 1️⃣3️⃣ app/admin/products/page.jsx - Product Management

**Features:**
- Products table with search
- Category filter
- Edit product button
- Delete product button
- Add new product button
- Pagination

**CRUD Operations:**

1. **Create** - Form with all product fields
2. **Read** - Products list with filters
3. **Update** - Edit form pre-filled with data
4. **Delete** - Confirmation dialog

---

### 1️⃣4️⃣ app/admin/orders/page.jsx - Order Management

**Features:**
- Orders table with filters
- Status filter (processing, shipped, delivered, etc.)
- Order details view
- Update order status
- Tracking number input
- Customer details

**Status Update Flow:**
```
Admin selects new status
    ↓
Confirmation dialog
    ↓
API call to update status
    ↓
Backend updates order
    ↓
Table refreshes
    ↓
Success notification
```

---

### 1️⃣5️⃣ components/AuthSync.jsx - Auth Synchronization

**Purpose:** Firebase aur Backend ko sync karna

**Flow:**
```
Firebase auth state change
    ↓
onAuthStateChanged listener
    ↓
Get Firebase user
    ↓
Get Firebase ID token
    ↓
Backend API call (/auth/firebase-auth)
    ↓
Backend creates/updates user
    ↓
Backend returns JWT token
    ↓
Save token in Zustand store
    ↓
Fetch cart & wishlist from backend
    ↓
Sync with Zustand stores
```

**Why needed?**
- Firebase handles authentication UI
- Backend needs its own JWT for API security
- Cart & wishlist need to sync from database

---

### 1️⃣6️⃣ components/LivePriceDisplay.jsx - Live Price Ticker

**Features:**
- Real-time gold, silver, diamond, platinum prices
- Auto-refresh every 5 minutes
- Last updated timestamp
- Animated price cards

**API Call:**
```javascript
const response = await pricesAPI.getLive();
// Returns: { gold, silver, diamond, platinum, lastUpdated }
```

**useEffect Hook:**
```javascript
useEffect(() => {
  fetchPrices();
  const interval = setInterval(fetchPrices, 5 * 60 * 1000); // 5 min
  return () => clearInterval(interval);
}, []);
```

---

### 1️⃣7️⃣ app/configurator/page.jsx - Custom Jewelry Designer

**Features:**
- Metal selection (gold, silver, platinum)
- Karat selection (for gold: 14K, 18K, 22K, 24K)
- Weight input (grams)
- Stone type selection (diamond, ruby, emerald, sapphire)
- Stone weight input (carats)
- Making charges percentage
- Real-time price calculation
- Price breakdown display

**Price Calculation:**
```javascript
const response = await pricesAPI.calculate({
  metal,
  weight,
  karat,
  stoneType,
  stoneWeight,
  makingCharges,
});

// Returns:
// {
//   estimatedPrice,
//   breakdown: {
//     metalPrice,
//     stonePrice,
//     makingCharges
//   }
// }
```

---

## 🔄 Complete User Journey Examples

### Example 1: User browses and buys product

```
1. User visits homepage (/)
   ↓
2. Clicks "Shop Now" → /products
   ↓
3. Filters by category "Ring" & metal "Gold"
   ↓
4. Clicks on product card → /products/[id]
   ↓
5. Views product details
   ↓
6. Clicks "Add to Cart"
   ↓
7. Goes to cart (/cart)
   ↓
8. Clicks "Proceed to Checkout" → /checkout
   ↓
9. Fills shipping address
   ↓
10. Selects payment method (Stripe)
   ↓
11. Enters card details
   ↓
12. Payment success
   ↓
13. Order created
   ↓
14. Redirected to /order-confirmation
```

### Example 2: Admin manages products

```
1. Admin logs in
   ↓
2. Goes to /admin
   ↓
3. Sees dashboard stats
   ↓
4. Clicks "Manage Products"
   ↓
5. Clicks "Add New Product"
   ↓
6. Fills product form
   ↓
7. Uploads images
   ↓
8. Clicks "Create Product"
   ↓
9. Product created
   ↓
10. Appears in products list
```

---

## 🎯 Key Frontend Concepts

### 1. State Management (Zustand)

**Why Zustand?**
- Simple API (easier than Redux)
- Built-in localStorage persistence
- No boilerplate code
- TypeScript support

**Stores:**
- `useAuthStore` - Global auth state
- `useCartStore` - Global cart state
- `useWishlistStore` - Global wishlist state

### 2. API Integration (Axios)

**Interceptors:**
- Request interceptor adds JWT token
- Response interceptor handles 401 errors

**Error Handling:**
- Try-catch blocks
- Toast notifications for user feedback

### 3. Authentication Flow

**Firebase → Backend:**
1. User logs in with Firebase (Google/Email)
2. Get Firebase ID token
3. Send to backend `/auth/firebase-auth`
4. Backend verifies Firebase token
5. Backend creates/updates user in MongoDB
6. Backend returns JWT token
7. Frontend stores JWT in localStorage
8. JWT used for all subsequent API calls

### 4. Protected Routes

**Client-side protection:**
```javascript
useEffect(() => {
  if (!isAuthenticated) {
    router.push('/login');
  }
}, [isAuthenticated]);
```

**Admin-only routes:**
```javascript
if (user?.role !== 'admin') {
  router.push('/');
}
```

---

## 📊 Data Flow Summary

```
User Action (Click, Form Submit)
    ↓
Event Handler Function
    ↓
API Call (axios)
    ↓
Backend Processing
    ↓
Database Operation
    ↓
Response to Frontend
    ↓
Update Zustand Store
    ↓
React Re-render
    ↓
UI Updates
    ↓
Toast Notification
```

---

## 🎨 Styling Approach

**Tailwind CSS:**
- Utility-first CSS framework
- Responsive design (sm:, md:, lg: breakpoints)
- Custom colors (amber for gold theme)
- Dark mode support

**Common Patterns:**
```javascript
// Button
className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700"

// Card
className="bg-white rounded-lg shadow-md p-6"

// Input
className="w-full border border-gray-300 rounded-lg px-4 py-2"
```

---

## 🔧 Environment Variables

**Required in `.env.local`:**

```
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Stripe (for payments)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_key

# Razorpay (for payments)
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key
```

---

## 🎯 Frontend Summary

**Total Components:** 15+ reusable components
**Total Pages:** 12+ pages (routes)
**State Stores:** 3 Zustand stores
**API Categories:** 8 API modules
**Authentication:** Firebase + JWT
**Payments:** Stripe + Razorpay
**Styling:** Tailwind CSS
**Framework:** Next.js 14 (App Router)


