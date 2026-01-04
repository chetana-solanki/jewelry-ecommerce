'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { useAuthStore } from '@/store/useAuthStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { authAPI, wishlistAPI, ordersAPI } from '@/lib/api';
import { User, Mail, Phone, MapPin, Package, Heart, Settings, Trash2, ShoppingCart, Truck, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { setWishlist, removeItem: removeFromWishlistStore } = useWishlistStore();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  // Wait for hydration before checking auth
  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch wishlist
  const { data: wishlistData, isLoading: wishlistLoading, refetch: refetchWishlist } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const response = await wishlistAPI.get();
      return response.data;
    },
    enabled: isAuthenticated && activeTab === 'wishlist' && mounted,
  });

  // Fetch orders
  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['user-orders'],
    queryFn: async () => {
      const response = await ordersAPI.getAll();
      return response.data;
    },
    enabled: isAuthenticated && activeTab === 'orders' && mounted,
  });

  useEffect(() => {
    if (wishlistData?.wishlist) {
      const productIds = wishlistData.wishlist.map((product) => product._id);
      setWishlist(productIds);
    }
  }, [wishlistData, setWishlist]);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [mounted, isAuthenticated, user, router]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authAPI.updateProfile({
        name: formData.name,
        phone: formData.phone,
      });

      if (response.data.success) {
        toast.success('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const response = await wishlistAPI.remove(productId);
      if (response.data.success) {
        removeFromWishlistStore(productId);
        refetchWishlist();
        toast.success('Removed from wishlist');
      }
    } catch (error) {
      toast.error('Failed to remove from wishlist');
      console.error(error);
    }
  };

  // Don't render until mounted to avoid hydration issues
  if (!mounted) {
    return null;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-amber-100 rounded-full p-4">
              <User className="w-12 h-12 text-amber-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-600">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('profile')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'profile'
                    ? 'border-amber-600 text-amber-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Settings className="w-5 h-5 inline mr-2" />
                Profile Settings
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'orders'
                    ? 'border-amber-600 text-amber-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Package className="w-5 h-5 inline mr-2" />
                My Orders
              </button>
              <button
                onClick={() => setActiveTab('wishlist')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'wishlist'
                    ? 'border-amber-600 text-amber-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Heart className="w-5 h-5 inline mr-2" />
                Wishlist
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'profile' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Profile Information</h2>
                <form onSubmit={handleUpdateProfile} className="space-y-6 max-w-2xl">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4 inline mr-2" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4 inline mr-2" />
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                      disabled
                    />
                    <p className="text-sm text-gray-500 mt-1">Email cannot be changed</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-2" />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-600 focus:border-transparent"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">My Orders</h2>
                {ordersLoading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Loading orders...</p>
                  </div>
                ) : ordersData?.orders && ordersData.orders.length > 0 ? (
                  <div className="space-y-4">
                    {ordersData.orders.map((order) => (
                      <div key={order._id} className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                          <div>
                            <p className="text-sm text-gray-500">Order ID</p>
                            <p className="font-mono font-semibold text-sm">{order._id}</p>
                          </div>
                          <div className="mt-2 md:mt-0">
                            <p className="text-sm text-gray-500">Order Date</p>
                            <p className="font-semibold">{new Date(order.createdAt).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}</p>
                          </div>
                          <div className="mt-2 md:mt-0">
                            <p className="text-sm text-gray-500">Total Amount</p>
                            <p className="font-bold text-amber-600 text-lg">₹{order.totalAmount.toLocaleString('en-IN')}</p>
                          </div>
                        </div>

                        <div className="border-t pt-4 mb-4">
                          <div className="flex items-center gap-2 mb-3">
                            <Package className="w-5 h-5 text-amber-600" />
                            <p className="font-semibold">Items ({order.items.length})</p>
                          </div>
                          <div className="space-y-2">
                            {order.items.slice(0, 2).map((item, index) => (
                              <div key={index} className="flex justify-between text-sm">
                                <span className="text-gray-700">{item.product?.name || 'Product'} x {item.quantity}</span>
                                <span className="font-semibold">₹{((item.product?.price || 0) * item.quantity).toLocaleString('en-IN')}</span>
                              </div>
                            ))}
                            {order.items.length > 2 && (
                              <p className="text-sm text-gray-500">+ {order.items.length - 2} more items</p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                              <Truck className="w-5 h-5 text-blue-600" />
                              <div>
                                <p className="text-xs text-gray-500">Status</p>
                                <p className="font-semibold capitalize text-sm">
                                  {order.status === 'pending' && <span className="text-yellow-600">Pending</span>}
                                  {order.status === 'processing' && <span className="text-blue-600">Processing</span>}
                                  {order.status === 'shipped' && <span className="text-purple-600">Shipped</span>}
                                  {order.status === 'delivered' && <span className="text-green-600">Delivered</span>}
                                  {order.status === 'cancelled' && <span className="text-red-600">Cancelled</span>}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-5 h-5 text-green-600" />
                              <div>
                                <p className="text-xs text-gray-500">Payment</p>
                                <p className="font-semibold capitalize text-sm">
                                  {order.paymentStatus === 'completed' ? (
                                    <span className="text-green-600">Paid</span>
                                  ) : (
                                    <span className="text-yellow-600">Pending</span>
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                          <a
                            href={`/order-confirmation/${order._id}`}
                            className="inline-block bg-amber-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-amber-700 transition text-center"
                          >
                            View Details
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">No orders yet</p>
                    <p className="text-gray-400 mb-6">Start shopping to see your orders here</p>
                    <a
                      href="/products"
                      className="inline-block bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-700 transition"
                    >
                      Browse Products
                    </a>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">My Wishlist</h2>
                {wishlistLoading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Loading wishlist...</p>
                  </div>
                ) : wishlistData?.wishlist && wishlistData.wishlist.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlistData.wishlist.map((product) => (
                      <div key={product._id} className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition">
                        <a href={`/products/${product._id}`}>
                          <div className="relative h-48 bg-gray-100">
                            {product.images && product.images.length > 0 ? (
                              <Image
                                src={product.images[0]}
                                alt={product.name}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full text-gray-400">
                                No Image
                              </div>
                            )}
                          </div>
                        </a>
                        <div className="p-4">
                          <a href={`/products/${product._id}`}>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2 hover:text-amber-600 transition">
                              {product.name}
                            </h3>
                          </a>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                          <div className="flex items-center justify-between mb-3">
                            <div className="text-xl font-bold text-amber-600">
                              ₹{product.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <a
                              href={`/products/${product._id}`}
                              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition text-sm font-semibold"
                            >
                              <ShoppingCart className="w-4 h-4" />
                              View Details
                            </a>
                            <button
                              onClick={() => handleRemoveFromWishlist(product._id)}
                              className="px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition"
                              title="Remove from wishlist"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">Your wishlist is empty</p>
                    <p className="text-gray-400 mb-6">Save your favorite items for later</p>
                    <a
                      href="/products"
                      className="inline-block bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-700 transition"
                    >
                      Browse Products
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

