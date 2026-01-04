import Link from 'next/link';
import LivePriceDisplay from '@/components/LivePriceDisplay';
import CategoryNav from '@/components/CategoryNav';
import { Sparkles, Shield, Truck, Award } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen">
      <CategoryNav />
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Premium Jewelry with
            <span className="text-amber-400"> Live Pricing</span>
          </h1>
          <p className="text-xl text-gray-200 mb-8 max-w-2xl mx-auto">
            Shop exquisite gold, silver, and diamond jewelry with real-time market prices.
            Custom designs available.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/products"
              className="bg-amber-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-amber-700 transition"
            >
              Shop Now
            </Link>
            <Link
              href="/configurator"
              className="border-2 border-amber-400 text-amber-400 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-amber-400/10 transition"
            >
              Custom Design
            </Link>
          </div>
        </div>
      </section>

      {/* Live Prices */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LivePriceDisplay />
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-center text-white mb-12">
          Why Choose Us?
        </h2>
        <div className="grid md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">Live Pricing</h3>
            <p className="text-gray-200">Real-time gold & silver market rates</p>
          </div>

          <div className="text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">Certified Quality</h3>
            <p className="text-gray-200">100% authentic & hallmarked jewelry</p>
          </div>

          <div className="text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">Free Shipping</h3>
            <p className="text-gray-200">Secure delivery to your doorstep</p>
          </div>

          <div className="text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-white">Custom Design</h3>
            <p className="text-gray-200">Create your dream jewelry piece</p>
          </div>
        </div>
      </section>
    </div>
  );
}
