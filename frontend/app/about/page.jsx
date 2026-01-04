import { Award, Shield, Truck, Heart } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white mb-6">About Our Jewelry Shop</h1>
          <p className="text-xl text-gray-200 max-w-3xl mx-auto">
            We are passionate about creating exquisite jewelry pieces that celebrate life's special moments.
            With real-time pricing and custom designs, we bring transparency and craftsmanship together.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-8 md:p-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
          <div className="prose max-w-none text-gray-600 space-y-4">
            <p>
              Founded with a vision to revolutionize the jewelry shopping experience, our e-commerce platform
              combines traditional craftsmanship with modern technology. We believe in transparency, which is
              why we offer real-time gold, silver, and diamond prices based on live market rates.
            </p>
            <p>
              Every piece in our collection is carefully curated and crafted with precision. From classic
              designs to contemporary styles, we offer jewelry that speaks to every taste and occasion.
            </p>
            <p>
              Our custom jewelry configurator allows you to design your dream piece, with instant price
              calculations based on current market rates. This ensures you always get fair pricing and
              complete transparency.
            </p>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Values</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-md text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Quality Assurance</h3>
            <p className="text-gray-600">
              100% authentic and hallmarked jewelry. Every piece is certified for purity and quality.
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-md text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Expert Craftsmanship</h3>
            <p className="text-gray-600">
              Skilled artisans with decades of experience create each piece with attention to detail.
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-md text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Secure Delivery</h3>
            <p className="text-gray-600">
              Free, insured shipping with tracking. Your precious jewelry delivered safely to your doorstep.
            </p>
          </div>

          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-md text-center">
            <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Customer First</h3>
            <p className="text-gray-600">
              Dedicated support team ready to help you find the perfect piece for your special moment.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gradient-to-r from-amber-600 to-yellow-500 rounded-lg shadow-xl p-8 md:p-12 text-white">
          <h2 className="text-3xl font-bold mb-6">Why Choose Us?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">✨ Live Price Updates</h3>
              <p className="text-amber-50">
                Real-time gold and silver prices ensure you always get fair market rates.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">🎨 Custom Design</h3>
              <p className="text-amber-50">
                Create your own unique jewelry piece with our interactive configurator.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">💎 Certified Jewelry</h3>
              <p className="text-amber-50">
                All our jewelry is hallmarked and comes with authenticity certificates.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">🔒 Secure Payments</h3>
              <p className="text-amber-50">
                Multiple payment options with bank-level security and EMI facilities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Find Your Perfect Piece?</h2>
        <p className="text-xl text-gray-600 mb-8">
          Explore our collection or design your own custom jewelry today.
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/products"
            className="bg-amber-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-amber-700 transition"
          >
            Shop Now
          </a>
          <a
            href="/configurator"
            className="border-2 border-amber-600 text-amber-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-amber-50 transition"
          >
            Custom Design
          </a>
        </div>
      </section>
    </div>
  );
}

