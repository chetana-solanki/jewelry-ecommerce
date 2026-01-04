'use client';

import { useQuery } from '@tanstack/react-query';
import { pricesAPI } from '@/lib/api';
import { TrendingUp } from 'lucide-react';

export default function LivePriceDisplay() {
  const { data, isLoading } = useQuery({
    queryKey: ['livePrices'],
    queryFn: async () => {
      const response = await pricesAPI.getLive();
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-4 rounded-lg">
        <p className="text-center text-gray-600">Loading prices...</p>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const formatPrice = (price) => price?.toFixed(2) || '0.00';
  const formatDate = (date) => new Date(date).toLocaleTimeString();

  return (
    <div className="bg-gradient-to-r from-amber-50 to-yellow-50 p-6 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-amber-600" />
          Live Metal Prices
        </h3>
        <span className="text-xs text-gray-500">
          Updated: {formatDate(data.lastUpdated)}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg text-center">
          <p className="text-sm text-gray-600 mb-1">Gold (24K)</p>
          <p className="text-xl font-bold text-amber-600">₹{formatPrice(data.gold)}/g</p>
        </div>

        <div className="bg-white p-4 rounded-lg text-center">
          <p className="text-sm text-gray-600 mb-1">Silver</p>
          <p className="text-xl font-bold text-gray-600">₹{formatPrice(data.silver)}/g</p>
        </div>

        <div className="bg-white p-4 rounded-lg text-center">
          <p className="text-sm text-gray-600 mb-1">Platinum</p>
          <p className="text-xl font-bold text-gray-700">₹{formatPrice(data.platinum)}/g</p>
        </div>

        <div className="bg-white p-4 rounded-lg text-center">
          <p className="text-sm text-gray-600 mb-1">Diamond</p>
          <p className="text-xl font-bold text-blue-600">₹{data.diamond?.toLocaleString('en-IN')}/ct</p>
        </div>
      </div>
    </div>
  );
}
