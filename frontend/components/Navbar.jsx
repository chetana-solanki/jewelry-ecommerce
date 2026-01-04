'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { ShoppingCart, User, LogOut, Menu, Heart } from 'lucide-react';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { totalItems, clearCart } = useCartStore();
  const { totalItems: wishlistCount, clearWishlist } = useWishlistStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    // Clear cart and wishlist stores
    clearCart();
    clearWishlist();
    // Clear auth
    logout();
  };

  return (
    <nav className="bg-gray-700 backdrop-blur-md shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-amber-600">✨ Jewel Shop</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/products" className="text-white hover:text-amber-400 transition">
              Products
            </Link>
            <Link href="/configurator" className="text-white hover:text-amber-400 transition">
              Custom Design
            </Link>
            <Link href="/about" className="text-white hover:text-amber-400 transition">
              About
            </Link>
          </div>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-4">
            {/* Wishlist and Cart - Only visible when logged in */}
            {isAuthenticated && (
              <>
                {/* Wishlist */}
                <Link href="/wishlist" className="relative" title="Wishlist">
                  <Heart className="w-6 h-6 text-white hover:text-amber-400 transition" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                {/* Cart */}
                <Link href="/cart" className="relative" title="Shopping Cart">
                  <ShoppingCart className="w-6 h-6 text-white hover:text-amber-400 transition" />
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* Username - Hidden on mobile */}
                <span className="hidden md:block text-white text-sm font-medium">
                  {user?.name || user?.email?.split('@')[0] || 'User'}
                </span>
                <Link href="/profile" title="Profile">
                  <User className="w-6 h-6 text-white hover:text-amber-400 transition" />
                </Link>
                <button onClick={handleLogout} className="text-white hover:text-amber-400 transition" title="Logout">
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition"
              >
                Login
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2 border-t border-gray-600">
            {isAuthenticated && (
              <div className="px-4 py-2 mb-2">
                <p className="text-amber-400 font-semibold text-sm">
                  Welcome, {user?.name || user?.email?.split('@')[0] || 'User'}!
                </p>
              </div>
            )}
            <Link href="/products" className="block text-white hover:text-amber-400 py-2 px-4">
              Products
            </Link>
            <Link href="/configurator" className="block text-white hover:text-amber-400 py-2 px-4">
              Custom Design
            </Link>
            <Link href="/about" className="block text-white hover:text-amber-400 py-2 px-4">
              About
            </Link>
            {isAuthenticated && (
              <>
                <Link href="/wishlist" className="block text-white hover:text-amber-400 py-2 px-4">
                  Wishlist
                </Link>
                <Link href="/cart" className="block text-white hover:text-amber-400 py-2 px-4">
                  Cart
                </Link>
                <Link href="/profile" className="block text-white hover:text-amber-400 py-2 px-4">
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left text-white hover:text-amber-400 py-2 px-4"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

