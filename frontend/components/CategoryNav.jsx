'use client';

import Link from 'next/link';

export default function CategoryNav() {
  const categories = [
    { name: 'Rings', href: '/products?category=ring' },
    { name: 'Necklaces', href: '/products?category=necklace' },
    { name: 'Bracelets', href: '/products?category=bracelet' },
    { name: 'Earrings', href: '/products?category=earring' },
    { name: 'Pendants', href: '/products?category=pendant' },
  ];

  return (
    <nav className="shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center space-x-8 h-12">
          {categories.map(category => (
            <Link
              key={category.name}
              href={category.href}
              className="text-white hover:text-amber-400 transition font-medium text-sm"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
