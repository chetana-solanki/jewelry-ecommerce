'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { productsAPI } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import ProductFilter from '@/components/ProductFilter';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);

  const getFiltersFromURL = () => {
    const category = searchParams.get('category');
    const metal = searchParams.get('metal');
    const filters = {};

    if (category) filters.category = category;
    if (metal) filters.metal = metal;

    return filters;
  };

  const [filters, setFilters] = useState(getFiltersFromURL());

  const { data, isLoading, error } = useQuery({
    queryKey: ['products', filters, currentPage],
    queryFn: async () => {
      const response = await productsAPI.getAll({ ...filters, page: currentPage });
      return response.data;
    },
  });

  const updateURL = (newFilters) => {
    const params = new URLSearchParams();

    if (newFilters.category) {
      params.set('category', newFilters.category);
    }
    if (newFilters.metal) {
      params.set('metal', newFilters.metal);
    }

    const queryString = params.toString();
    const url = queryString ? `/products?${queryString}` : '/products';

    router.push(url, { scroll: false });
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
    updateURL(newFilters);
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 text-white">Our Collection</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <ProductFilter onFilterChange={handleFilterChange} initialFilters={filters} />
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {isLoading && (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-amber-600"></div>
              </div>
            )}

            {error && (
              <div className="text-center py-12">
                <p className="text-red-500">Failed to load products. Please try again later.</p>
              </div>
            )}

            {!isLoading && !error && data?.products?.length === 0 && (
              <div className="text-center py-12">
                <p className="text-red-500 text-lg">No products found matching your filters. Please try again later.</p>
              </div>
            )}

            {!isLoading && !error && data?.products && data.products.length > 0 && (
              <>
                <div className="mb-4 text-white">
                  Showing {data.products.length} of {data.pagination?.total || 0} products
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {data.pagination?.pages > 1 && (
                  <div className="mt-8 flex justify-center gap-2">
                    {Array.from({ length: data.pagination.pages }, (_, i) => {
                      const pageNumber = i + 1;
                      const isActive = data.pagination.page === pageNumber;

                      return (
                        <button
                          key={pageNumber}
                          onClick={() => {
                            setCurrentPage(pageNumber);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`px-4 py-2 rounded-lg transition ${
                            isActive
                              ? 'bg-amber-600 text-white cursor-pointer'
                              : 'bg-white text-gray-700 hover:bg-gray-100 cursor-pointer'
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
