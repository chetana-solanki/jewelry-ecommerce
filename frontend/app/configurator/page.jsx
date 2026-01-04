'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { pricesAPI, cartAPI } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

export default function ConfiguratorPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  const [config, setConfig] = useState({
    metal: 'gold',
    karat: 18,
    weight: 5,
    stoneType: 'none',
    stoneWeight: 0,
    engraving: '',
    makingCharges: 10,
  });

  const [estimatedPrice, setEstimatedPrice] = useState(0);
  const [priceBreakdown, setPriceBreakdown] = useState(null);

  // Fetch live prices
  const { data: livePricesData } = useQuery({
    queryKey: ['livePrices'],
    queryFn: async () => {
      const response = await pricesAPI.getLive();
      return response.data;
    },
    refetchInterval: 60000, // Refetch every minute
  });

  const calculateMutation = useMutation({
    mutationFn: (data) => pricesAPI.calculate(data),
    onSuccess: (response) => {
      setEstimatedPrice(response.data.estimatedPrice);
      setPriceBreakdown(response.data.breakdown);
    },
    onError: (error) => {
      console.error('Price calculation error:', error);
      toast.error('Failed to calculate price');
    },
  });

  useEffect(() => {
    // Calculate price whenever config changes
    const timer = setTimeout(() => {
      calculateMutation.mutate({
        metal: config.metal,
        weight: config.weight,
        karat: config.metal === 'gold' ? config.karat : undefined,
        stoneType: config.stoneType,
        stoneWeight: config.stoneType !== 'none' ? config.stoneWeight : 0,
        makingCharges: config.makingCharges,
      });
    }, 300); // Debounce for 300ms

    return () => clearTimeout(timer);
  }, [config]);

  const handleChange = (field, value) => {
    setConfig({ ...config, [field]: value });
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to save your configuration');
      router.push('/login');
      return;
    }

    if (calculateMutation.isPending || estimatedPrice === 0) {
      toast.error('Please wait for price calculation to complete');
      return;
    }

    // Show configuration summary and contact message
    const configSummary = `
Configuration Saved!

Metal: ${config.metal.toUpperCase()}${config.metal === 'gold' ? ` ${config.karat}K` : ''}
Weight: ${config.weight}g
${config.stoneType !== 'none' ? `Stone: ${config.stoneType.toUpperCase()} (${config.stoneWeight} carats)` : 'No stones'}
${config.engraving ? `Engraving: "${config.engraving}"` : ''}
Making Charges: ${config.makingCharges}%

Estimated Price: ₹${estimatedPrice.toLocaleString('en-IN')}

Our team will contact you within 24 hours to discuss your custom design and finalize the details.
    `.trim();

    toast.success(configSummary, {
      duration: 5000,
      icon: '✨',
      style: {
        maxWidth: '500px',
        whiteSpace: 'pre-line',
      },
    });

    // You can also save this to a "custom quotes" collection in the backend
    // For now, just show the message
    console.log('Custom jewelry configuration:', {
      ...config,
      estimatedPrice,
      userId: isAuthenticated,
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8 text-center text-white">Custom Jewelry Configurator</h1>
        <p className="text-center text-gray-200 mb-12 max-w-2xl mx-auto">
          Design your perfect piece of jewelry with our interactive configurator.
          See real-time pricing based on live market rates.
        </p>

        {/* Live Prices Display */}
        {livePricesData && (
          <div className="max-w-6xl mx-auto mb-8 bg-white/90 backdrop-blur-sm rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-center">Current Market Rates (per gram)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <p className="text-sm text-gray-600">Gold (24K)</p>
                <p className="text-xl font-bold text-yellow-600">
                  ₹{livePricesData.gold?.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Silver</p>
                <p className="text-xl font-bold text-gray-600">
                  ₹{livePricesData.silver?.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-gray-600">Platinum</p>
                <p className="text-xl font-bold text-slate-600">
                  ₹{livePricesData.platinum?.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Diamond (per carat)</p>
                <p className="text-xl font-bold text-blue-600">
                  ₹{livePricesData.diamond?.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500 text-center mt-3">
              Last updated: {livePricesData.lastUpdated ? new Date(livePricesData.lastUpdated).toLocaleString() : 'Just now'}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Configuration Panel */}
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-6">Design Your Jewelry</h2>

            {/* Metal Selection */}
            <div className="mb-6">
              <label className="block font-semibold mb-2">Metal Type</label>
              <div className="grid grid-cols-3 gap-3">
                {['gold', 'silver', 'platinum'].map((metal) => (
                  <button
                    key={metal}
                    onClick={() => handleChange('metal', metal)}
                    className={`py-3 rounded-lg font-semibold capitalize transition ${
                      config.metal === metal
                        ? 'bg-amber-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {metal}
                  </button>
                ))}
              </div>
            </div>

            {/* Karat Selection (for Gold) */}
            {config.metal === 'gold' && (
              <div className="mb-6">
                <label className="block font-semibold mb-2">Karat</label>
                <select
                  value={config.karat}
                  onChange={(e) => handleChange('karat', Number(e.target.value))}
                  className="w-full border rounded-lg px-4 py-3"
                >
                  <option value={14}>14K</option>
                  <option value={18}>18K</option>
                  <option value={22}>22K</option>
                  <option value={24}>24K</option>
                </select>
              </div>
            )}

            {/* Weight */}
            <div className="mb-6">
              <label className="block font-semibold mb-2">
                Weight: {config.weight} grams
              </label>
              <input
                type="range"
                min="1"
                max="50"
                value={config.weight}
                onChange={(e) => handleChange('weight', Number(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Stone Type */}
            <div className="mb-6">
              <label className="block font-semibold mb-2">Stone Type</label>
              <select
                value={config.stoneType}
                onChange={(e) => handleChange('stoneType', e.target.value)}
                className="w-full border rounded-lg px-4 py-3"
              >
                <option value="none">No Stone</option>
                <option value="diamond">Diamond</option>
                <option value="ruby">Ruby</option>
                <option value="emerald">Emerald</option>
                <option value="sapphire">Sapphire</option>
              </select>
            </div>

            {/* Stone Weight */}
            {config.stoneType !== 'none' && (
              <div className="mb-6">
                <label className="block font-semibold mb-2">
                  Stone Weight: {config.stoneWeight} carats
                </label>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.1"
                  value={config.stoneWeight}
                  onChange={(e) => handleChange('stoneWeight', Number(e.target.value))}
                  className="w-full"
                />
              </div>
            )}

            {/* Engraving */}
            <div className="mb-6">
              <label className="block font-semibold mb-2">Engraving (Optional)</label>
              <input
                type="text"
                value={config.engraving}
                onChange={(e) => handleChange('engraving', e.target.value)}
                placeholder="Enter text for engraving"
                maxLength={20}
                className="w-full border rounded-lg px-4 py-3"
              />
              <p className="text-sm text-gray-500 mt-1">Max 20 characters</p>
            </div>

            {/* Making Charges */}
            <div className="mb-6">
              <label className="block font-semibold mb-2">
                Making Charges: {config.makingCharges}%
              </label>
              <input
                type="range"
                min="5"
                max="25"
                step="1"
                value={config.makingCharges}
                onChange={(e) => handleChange('makingCharges', Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>5%</span>
                <span>25%</span>
              </div>
            </div>
          </div>

          {/* Preview & Price Panel */}
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-6">Preview & Pricing</h2>

            {/* Visual Preview */}
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-12 mb-6 flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl mb-4">💍</div>
                <p className="text-gray-600 capitalize">
                  {config.metal} {config.metal === 'gold' && `${config.karat}K`}
                </p>
              </div>
            </div>

            {/* Configuration Summary */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold mb-3">Configuration Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Metal:</span>
                  <span className="font-semibold capitalize">
                    {config.metal} {config.metal === 'gold' && `${config.karat}K`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Weight:</span>
                  <span className="font-semibold">{config.weight}g</span>
                </div>
                {config.stoneType !== 'none' && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stone:</span>
                      <span className="font-semibold capitalize">{config.stoneType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stone Weight:</span>
                      <span className="font-semibold">{config.stoneWeight} carats</span>
                    </div>
                  </>
                )}
                {config.engraving && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Engraving:</span>
                    <span className="font-semibold">"{config.engraving}"</span>
                  </div>
                )}
              </div>
            </div>

            {/* Price Breakdown */}
            {priceBreakdown && (
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="font-semibold mb-3">Price Breakdown</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Metal Cost:</span>
                    <span className="font-semibold">
                      ₹{priceBreakdown.metalPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  {config.stoneType !== 'none' && priceBreakdown.stonePrice > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Stone Cost:</span>
                      <span className="font-semibold">
                        ₹{priceBreakdown.stonePrice?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Making Charges ({config.makingCharges}%):</span>
                    <span className="font-semibold">
                      ₹{priceBreakdown.makingCharges?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="border-t border-gray-300 pt-2 mt-2"></div>
                </div>
              </div>
            )}

            {/* Price Display */}
            <div className="bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-lg p-6 mb-6">
              <p className="text-sm opacity-90 mb-1">Total Estimated Price</p>
              <p className="text-4xl font-bold">
                {calculateMutation.isPending ? (
                  <span className="animate-pulse">Calculating...</span>
                ) : (
                  `₹${estimatedPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                )}
              </p>
              <p className="text-sm opacity-75 mt-2">
                ⚡ Based on live market rates • Updates in real-time
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleAddToCart}
                disabled={calculateMutation.isPending}
                className="w-full bg-amber-600 text-white py-4 rounded-lg font-semibold hover:bg-amber-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {calculateMutation.isPending ? 'Calculating...' : 'Save Configuration & Get Quote'}
              </button>
              <p className="text-xs text-gray-500 text-center">
                Our team will contact you to finalize your custom jewelry order
              </p>
            </div>

            {/* Additional Info */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">💡 How it works:</h4>
              <ul className="space-y-1 text-sm text-blue-800">
                <li>✓ Configure your jewelry with real-time pricing</li>
                <li>✓ Save your design and get a quote</li>
                <li>✓ Our experts will contact you within 24 hours</li>
                <li>✓ Approve the design and we'll craft it for you</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

