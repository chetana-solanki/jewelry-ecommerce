# 💎 Jewelry E-Commerce Platform

A full-stack jewelry e-commerce application with real-time pricing, custom jewelry configurator, and integrated payment gateways.

## 🚀 Features

- **Live Metal Pricing**: Real-time gold, silver, and platinum prices from GoldAPI.io
- **Custom Jewelry Designer**: Configure your own jewelry with live price calculation
- **Dual Authentication**: Firebase (Google/Email) + JWT backend authentication
- **Payment Integration**: Stripe and Razorpay payment gateways
- **Admin Dashboard**: Complete product, order, and user management
- **Shopping Cart & Wishlist**: Persistent cart and wishlist with backend sync
- **Order Tracking**: Real-time order status updates
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** (React framework with App Router)
- **Zustand** (State management)
- **Tailwind CSS** (Styling)
- **Firebase** (Authentication)
- **Axios** (HTTP client)
- **React Hot Toast** (Notifications)

### Backend
- **Node.js** (Runtime)
- **Express.js** (Web framework)
- **MongoDB** (Database)
- **Mongoose** (ODM)
- **JWT** (Authentication)
- **Stripe & Razorpay** (Payment gateways)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (local or MongoDB Atlas account)
- **Git**

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd jewelry-ecommerce
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

**Configure Backend Environment Variables** (`.env`):

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/jewelry-ecommerce
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jewelry-ecommerce

# JWT Secret (generate a random string)
JWT_SECRET=your_super_secret_jwt_key_here

# Frontend URL
FRONTEND_URL=http://localhost:3000

# GoldAPI.io (Get free API key from https://www.goldapi.io/)
GOLD_API_KEY=your_goldapi_key_here

# Stripe (Get from https://stripe.com/docs/keys)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# Razorpay (Get from https://razorpay.com/)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

**Start Backend Server:**

```bash
npm start
# Server will run on http://localhost:5000
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local
```

**Configure Frontend Environment Variables** (`.env.local`):

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Firebase Configuration (Get from Firebase Console)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef

# Stripe Publishable Key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Razorpay Key ID
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
```

**Start Frontend Development Server:**

```bash
npm run dev
# Frontend will run on http://localhost:3000
```

### 4. Set Admin Role for User

After a user signs up through the application, you can make them an admin by updating their role in MongoDB:

**Using MongoDB Compass or MongoDB Shell:**

```javascript
// Connect to your database and run:
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```

**Or using MongoDB Shell command:**

```bash
mongosh "mongodb://localhost:27017/jewelry-ecommerce"
db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "admin" } })
```

## 🔑 Getting API Keys

### Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication → Sign-in methods → Enable Google & Email/Password
4. Go to Project Settings → General → Your apps → Web app
5. Copy the Firebase configuration

### GoldAPI.io
1. Go to [GoldAPI.io](https://www.goldapi.io/)
2. Sign up for free account
3. Get your API key from dashboard
4. Free tier: 100 requests/month

### Stripe
1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Create account
3. Get test API keys from Developers → API keys
4. Use test keys for development

### Razorpay
1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Create account
3. Get test API keys from Settings → API Keys
4. Use test mode for development

## 📁 Project Structure

```
jewelry-ecommerce/
├── backend/
│   ├── config/          # Database configuration
│   ├── middleware/      # Auth middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── services/        # Business logic (price service)
│   └── server.js        # Entry point
├── frontend/
│   ├── app/             # Next.js pages (App Router)
│   ├── components/      # React components
│   ├── lib/             # Utilities (API, Firebase)
│   ├── store/           # Zustand stores
│   └── public/          # Static files
├── COMPLETE_FLOW.md     # Complete application flow
├── backend_explain.md   # Backend documentation
├── frontend_explain.md  # Frontend documentation
└── README.md            # This file
```

## 🚦 Running the Application

1. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

2. **Start Backend** (Terminal 1):
   ```bash
   cd backend
   npm start
   ```

3. **Start Frontend** (Terminal 2):
   ```bash
   cd frontend
   npm run dev
   ```

4. **Open Browser**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api/health

## 👤 User Roles

- **Customer**: Any user who signs up gets 'customer' role by default
- **Admin**: Update user role to 'admin' in MongoDB (see step 4 above)

## 📚 Documentation

- **[Backend Documentation](backend/backend_explain.md)** - Detailed backend file explanations
- **[Frontend Documentation](frontend/frontend_explain.md)** - Detailed frontend file explanations
- **[Complete Flow](COMPLETE_FLOW.md)** - End-to-end application flow diagrams

## 🧪 Testing

### Test Payment Cards

**Stripe Test Cards:**
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Expiry: Any future date
- CVV: Any 3 digits

**Razorpay Test:**
- Use test mode in Razorpay dashboard
- Any card details will work in test mode

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- For Atlas, check network access and credentials

### Firebase Authentication Error
- Verify Firebase configuration in .env.local
- Check if authentication methods are enabled in Firebase Console

### API Key Errors
- Verify all API keys are correctly set in .env files
- Check API key quotas (GoldAPI has 100 requests/month free)

### Port Already in Use
```bash
# Kill process on port 5000 (Backend)
npx kill-port 5000

# Kill process on port 3000 (Frontend)
npx kill-port 3000
```

## 📝 License

This project is for educational purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue in the repository.

---

**Happy Coding! 💎✨**
