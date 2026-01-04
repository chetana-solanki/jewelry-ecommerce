'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { ordersAPI, paymentAPI } from '@/lib/api';
import { CreditCard, Truck, MapPin, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { items, totalPrice, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [emiOption, setEmiOption] = useState(0); // 0 = no EMI, 3, 6, 9, 12 months
  const [mounted, setMounted] = useState(false);

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  });

  // Wait for hydration before checking auth
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (!isAuthenticated) {
      toast.error('Please login to checkout');
      router.push('/login');
      return;
    }

    if (items.length === 0) {
      toast.error('Your cart is empty');
      router.push('/cart');
      return;
    }
  }, [mounted, isAuthenticated, items, router]);

  const handleInputChange = (e) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (!shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.addressLine1 ||
        !shippingAddress.city || !shippingAddress.state || !shippingAddress.pincode) {
      toast.error('Please fill all required fields');
      return false;
    }

    if (shippingAddress.phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return false;
    }

    if (shippingAddress.pincode.length !== 6) {
      toast.error('Please enter a valid 6-digit pincode');
      return false;
    }

    return true;
  };

  const handleStripePayment = async () => {
    try {
      const stripe = await stripePromise;
      if (!stripe) throw new Error('Stripe failed to load');

      // Create payment intent
      const response = await paymentAPI.createStripeIntent(totalPrice);
      const { clientSecret } = response.data;

      // Redirect to Stripe checkout
      toast.success('Redirecting to Stripe...');
      // In production, you'd use Stripe Elements or Checkout
      // For now, we'll create the order directly
      await createOrder('stripe', clientSecret);
    } catch (error) {
      console.error('Stripe payment error:', error);
      toast.error(error.response?.data?.message || 'Payment failed');
    }
  };

  const handleRazorpayPayment = async () => {
    try {
      // Create Razorpay order
      const response = await paymentAPI.createRazorpayOrder(totalPrice);
      const { orderId, amount, currency, key } = response.data;

      const options = {
        key,
        amount,
        currency,
        name: 'Jewelry Shop',
        description: 'Purchase jewelry',
        order_id: orderId,
        handler: async function (response) {
          try {
            // Verify payment
            await paymentAPI.verifyRazorpay({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            await createOrder('razorpay', response.razorpay_payment_id);
          } catch (error) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: shippingAddress.fullName,
          contact: shippingAddress.phone,
        },
        theme: {
          color: '#D97706',
        },
      };

      // Add EMI options if selected
      if (emiOption > 0) {
        options.emi_duration = emiOption;
      }

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Razorpay payment error:', error);
      toast.error(error.response?.data?.message || 'Payment failed');
    }
  };

  const createOrder = async (method, paymentId) => {
    try {
      const orderData = {
        items: items.map((item) => ({
          product: item.id,
          quantity: item.quantity,
          customization: item.customization,
        })),
        shippingAddress,
        paymentMethod: method,
        paymentId: paymentId || undefined,
      };

      const response = await ordersAPI.create(orderData);

      if (response.data.success) {
        clearCart();
        toast.success('Order placed successfully!');
        router.push('/');
      }
    } catch (error) {
      console.error('Create order error:', error);
      toast.error(error.response?.data?.message || 'Failed to create order');
    }
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      if (paymentMethod === 'cod') {
        await createOrder('cod');
      } else if (paymentMethod === 'stripe') {
        await handleStripePayment();
      } else if (paymentMethod === 'razorpay') {
        await handleRazorpayPayment();
      }
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated || items.length === 0) {
    return null;
  }

  // Calculate EMI amount
  const emiAmount = emiOption > 0 ? Math.ceil(totalPrice / emiOption) : 0;

  // Don't render until mounted to avoid hydration issues
  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-2 mb-6">
                <Truck className="w-6 h-6 text-amber-600" />
                <h2 className="text-2xl font-bold">Shipping Address</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={shippingAddress.fullName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={shippingAddress.phone}
                    onChange={handleInputChange}
                    placeholder="10-digit mobile number"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address Line 1 *
                  </label>
                  <input
                    type="text"
                    name="addressLine1"
                    value={shippingAddress.addressLine1}
                    onChange={handleInputChange}
                    placeholder="House No., Building Name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address Line 2
                  </label>
                  <input
                    type="text"
                    name="addressLine2"
                    value={shippingAddress.addressLine2}
                    onChange={handleInputChange}
                    placeholder="Road Name, Area, Colony"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={shippingAddress.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State *
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={shippingAddress.state}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    value={shippingAddress.pincode}
                    onChange={handleInputChange}
                    placeholder="6-digit pincode"
                    maxLength={6}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country *
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={shippingAddress.country}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent bg-gray-50"
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-2 mb-6">
                <CreditCard className="w-6 h-6 text-amber-600" />
                <h2 className="text-2xl font-bold">Payment Method</h2>
              </div>

              <div className="space-y-4">
                {/* Razorpay */}
                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 text-amber-600"
                  />
                  <div className="ml-4 flex-1">
                    <p className="font-semibold">Razorpay (UPI, Cards, NetBanking)</p>
                    <p className="text-sm text-gray-600">Pay securely with Razorpay - Supports EMI</p>
                  </div>
                </label>

                {/* Stripe */}
                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="stripe"
                    checked={paymentMethod === 'stripe'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 text-amber-600"
                  />
                  <div className="ml-4 flex-1">
                    <p className="font-semibold">Stripe (Credit/Debit Cards)</p>
                    <p className="text-sm text-gray-600">International payment gateway</p>
                  </div>
                </label>

                {/* Cash on Delivery */}
                <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-5 h-5 text-amber-600"
                  />
                  <div className="ml-4 flex-1">
                    <p className="font-semibold">Cash on Delivery</p>
                    <p className="text-sm text-gray-600">Pay when you receive</p>
                  </div>
                </label>
              </div>

              {/* EMI Options (only for Razorpay) */}
              {paymentMethod === 'razorpay' && totalPrice >= 5000 && (
                <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <h3 className="font-semibold mb-3 text-amber-900">EMI Options Available</h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    <label className="flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer hover:bg-white transition">
                      <input
                        type="radio"
                        name="emiOption"
                        value="0"
                        checked={emiOption === 0}
                        onChange={(e) => setEmiOption(Number(e.target.value))}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium">No EMI</span>
                    </label>
                    <label className="flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer hover:bg-white transition">
                      <input
                        type="radio"
                        name="emiOption"
                        value="3"
                        checked={emiOption === 3}
                        onChange={(e) => setEmiOption(Number(e.target.value))}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium">3 months</span>
                    </label>
                    <label className="flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer hover:bg-white transition">
                      <input
                        type="radio"
                        name="emiOption"
                        value="6"
                        checked={emiOption === 6}
                        onChange={(e) => setEmiOption(Number(e.target.value))}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium">6 months</span>
                    </label>
                    <label className="flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer hover:bg-white transition">
                      <input
                        type="radio"
                        name="emiOption"
                        value="9"
                        checked={emiOption === 9}
                        onChange={(e) => setEmiOption(Number(e.target.value))}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium">9 months</span>
                    </label>
                    <label className="flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer hover:bg-white transition">
                      <input
                        type="radio"
                        name="emiOption"
                        value="12"
                        checked={emiOption === 12}
                        onChange={(e) => setEmiOption(Number(e.target.value))}
                        className="mr-2"
                      />
                      <span className="text-sm font-medium">12 months</span>
                    </label>
                  </div>
                  {emiOption > 0 && (
                    <p className="mt-3 text-sm text-amber-900">
                      Pay ₹{emiAmount.toLocaleString('en-IN')}/month for {emiOption} months
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <div className="flex items-center gap-2 mb-6">
                <Package className="w-6 h-6 text-amber-600" />
                <h2 className="text-2xl font-bold">Order Summary</h2>
              </div>

              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 pb-4 border-b">
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 mb-6 pb-6 border-b">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-green-600">FREE</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (GST 3%)</span>
                  <span>₹{(totalPrice * 0.03).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex justify-between text-xl font-bold mb-6">
                <span>Total</span>
                <span className="text-amber-600">
                  ₹{(totalPrice * 1.03).toLocaleString('en-IN')}
                </span>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full bg-amber-600 text-white py-4 rounded-lg font-semibold hover:bg-amber-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Place Order'}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By placing your order, you agree to our terms and conditions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

