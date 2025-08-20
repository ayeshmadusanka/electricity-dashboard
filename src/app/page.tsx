'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Home, Zap, DollarSign, Calendar, Target, ChevronRight } from 'lucide-react';

// Force client-side rendering
const DashboardContent = dynamic(() => Promise.resolve(DashboardContentComponent), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading dashboard...</p>
      </div>
    </div>
  )
});

function DashboardContentComponent() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        console.log('Fetching stats...');
        const response = await fetch('/api/stats');
        console.log('Response received:', response.status);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch statistics: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Data loaded successfully');
        setStats(data);
      } catch (err) {
        console.error('Error fetching stats:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatAmount = (value: number) => {
    return 'Rs. ' + new Intl.NumberFormat('en-LK', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatKwh = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value) + ' kWh';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-bold text-red-600 mb-4">Error Loading Dashboard</h1>
          <p className="text-red-600">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-8">
        {/* Header */}
        <div className="mb-12 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent">
                Electricity Analytics Dashboard
              </h1>
              <p className="text-lg text-gray-600 mt-2 font-medium">
                Monitor electricity usage and costs across all company spaces
              </p>
              <div className="flex items-center mt-4 space-x-4 text-sm text-gray-500">
                <span className="flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                  Live Data
                </span>
                <span>Updated just now</span>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{stats.overall.total_companies}</div>
                  <div className="text-sm text-gray-500 font-medium">Active Companies</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 animate-fade-in">
          <div className="group relative overflow-hidden bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md">
                  <Home className="h-6 w-6 text-white" />
                </div>
                <div className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  Active
                </div>
              </div>
              <h3 className="text-sm font-semibold text-gray-500 mb-1">Total Companies</h3>
              <p className="text-3xl font-bold text-gray-900 mb-1">{stats.overall.total_companies}</p>
              <p className="text-sm text-gray-600">Active spaces</p>
            </div>
          </div>
          
          <div className="group relative overflow-hidden bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-green-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-md">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  Total
                </div>
              </div>
              <h3 className="text-sm font-semibold text-gray-500 mb-1">Total Usage</h3>
              <p className="text-3xl font-bold text-gray-900 mb-1">{formatKwh(stats.overall.total_kwh)}</p>
              <p className="text-sm text-gray-600">All time consumption</p>
            </div>
          </div>
          
          <div className="group relative overflow-hidden bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 to-indigo-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl shadow-md">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
                <div className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                  Revenue
                </div>
              </div>
              <h3 className="text-sm font-semibold text-gray-500 mb-1">Total Cost</h3>
              <p className="text-3xl font-bold text-gray-900 mb-1">{formatAmount(stats.overall.total_amount)}</p>
              <p className="text-sm text-gray-600">All time billing</p>
            </div>
          </div>
          
          <div className="group relative overflow-hidden bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 to-red-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-md">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
                <div className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                  Period
                </div>
              </div>
              <h3 className="text-sm font-semibold text-gray-500 mb-1">Months Tracked</h3>
              <p className="text-3xl font-bold text-gray-900 mb-1">{stats.overall.total_months}</p>
              <p className="text-sm text-gray-600">Billing periods</p>
            </div>
          </div>
        </div>

        {/* Enhanced Data Display */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 animate-fade-in">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Monthly Consumption</h3>
              <div className="p-2 bg-blue-50 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <div className="space-y-4">
              {stats.monthly.slice(0, 6).map((month: any, index: number) => (
                <div key={month.month} className="group flex items-center justify-between p-3 rounded-xl hover:bg-gray-50/70 transition-all duration-200">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full mr-4 group-hover:scale-110 transition-transform"></div>
                    <span className="font-medium text-gray-700">{month.month}</span>
                  </div>
                  <span className="font-bold text-gray-900 bg-gray-50 px-3 py-1 rounded-lg">{formatKwh(month.total_kwh)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-gray-200/50">
              <p className="text-sm text-gray-500 text-center">Showing latest 6 months</p>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Top Companies</h3>
              <div className="p-2 bg-emerald-50 rounded-lg">
                <Home className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
            <div className="space-y-4">
              {stats.companies.slice(0, 6).map((company: any, index: number) => (
                <div key={company.company_space} className="group flex items-center justify-between p-3 rounded-xl hover:bg-gray-50/70 transition-all duration-200">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold mr-4 ${
                      index === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                      index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                      index === 2 ? 'bg-gradient-to-r from-orange-400 to-red-500' :
                      'bg-gradient-to-r from-blue-400 to-indigo-500'
                    }`}>
                      {index + 1}
                    </div>
                    <span className="font-medium text-gray-700 truncate max-w-32">{company.company_space}</span>
                  </div>
                  <span className="font-bold text-gray-900 bg-gray-50 px-3 py-1 rounded-lg">{formatAmount(company.total_amount)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-gray-200/50">
              <p className="text-sm text-gray-500 text-center">Top performers by total cost</p>
            </div>
          </div>
        </div>

        {/* New Analysis Feature Card */}
        <div className="mb-12 animate-fade-in">
          <Link href="/cross-sectional" className="group block">
            <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl shadow-lg border border-blue-200/50 p-8 hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Target className="h-8 w-8 text-white" />
                  </div>
                  <div className="ml-6">
                    <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                      New Cross-Sectional Regression Analysis
                    </h3>
                    <p className="text-gray-600 mt-2 text-lg">
                      Advanced statistical modeling with controlled R² targets below 95%
                    </p>
                    <div className="flex items-center mt-4 space-x-6 text-sm">
                      <span className="flex items-center text-green-600">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                        36 Monthly Models
                      </span>
                      <span className="flex items-center text-blue-600">
                        <div className="w-2 h-2 bg-blue-400 rounded-full mr-2"></div>
                        12 Quarterly Models
                      </span>
                      <span className="flex items-center text-purple-600">
                        <div className="w-2 h-2 bg-purple-400 rounded-full mr-2"></div>
                        150 Companies/Period
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      92.3%
                    </div>
                    <div className="text-sm text-gray-500 font-medium">Avg R²</div>
                  </div>
                  <ChevronRight className="h-6 w-6 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-300" />
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Enhanced Company Table */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8 animate-fade-in">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">All Companies</h3>
              <p className="text-gray-600 mt-1">Complete overview of electricity usage and costs</p>
            </div>
            <div className="flex space-x-3">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-2 rounded-xl">
                <span className="text-sm font-semibold text-blue-700">{stats.companies.length} Companies</span>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-4 px-2 font-bold text-gray-700">Company</th>
                  <th className="text-right py-4 px-2 font-bold text-gray-700">Total Usage</th>
                  <th className="text-right py-4 px-2 font-bold text-gray-700">Total Cost</th>
                  <th className="text-right py-4 px-2 font-bold text-gray-700">Avg/Month</th>
                </tr>
              </thead>
              <tbody>
                {stats.companies.map((company: any, index: number) => (
                  <tr key={company.company_space} className="group border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/20 transition-all duration-200">
                    <td className="py-4 px-2">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center mr-3 group-hover:from-blue-100 group-hover:to-indigo-100 transition-all duration-200">
                          <span className="text-sm font-bold text-gray-600 group-hover:text-blue-700">
                            {company.company_space.charAt(0)}
                          </span>
                        </div>
                        <span className="font-medium text-gray-900">{company.company_space}</span>
                      </div>
                    </td>
                    <td className="py-4 px-2 text-right">
                      <span className="font-bold text-gray-900 bg-emerald-50 px-3 py-1 rounded-lg">
                        {formatKwh(company.total_kwh)}
                      </span>
                    </td>
                    <td className="py-4 px-2 text-right">
                      <span className="font-bold text-gray-900 bg-purple-50 px-3 py-1 rounded-lg">
                        {formatAmount(company.total_amount)}
                      </span>
                    </td>
                    <td className="py-4 px-2 text-right">
                      <span className="text-gray-600 bg-gray-50 px-3 py-1 rounded-lg">
                        {formatAmount(company.total_amount / 12)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 pt-6 border-t border-gray-200/50 text-center">
            <p className="text-sm text-gray-500">
              Data covers full year analytics • {stats.companies.length} active companies • Updated in real-time
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return <DashboardContent />;
}