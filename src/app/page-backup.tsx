'use client';

import { useEffect, useState } from 'react';
import StatCard from '@/components/StatCard';
import MonthlyChart from '@/components/MonthlyChart';
import CompanyTable from '@/components/CompanyTable';
import TopCompaniesChart from '@/components/TopCompaniesChart';
import { Zap, Building, Calendar, DollarSign } from 'lucide-react';

interface Stats {
  overall: {
    total_records: number;
    total_companies: number;
    total_months: number;
    total_kwh: number;
    total_amount: number;
    avg_kwh: number;
    avg_amount: number;
    min_amount: number;
    max_amount: number;
  };
  monthly: Array<{
    month: string;
    total_kwh: number;
    total_amount: number;
    company_count: number;
  }>;
  companies: Array<{
    company_space: string;
    total_kwh: number;
    total_amount: number;
    avg_kwh: number;
    avg_amount: number;
  }>;
  companyList: string[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        if (!response.ok) {
          throw new Error('Failed to fetch statistics');
        }
        const data = await response.json();
        setStats(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatAmount = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Error: {error}</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Electricity Billing Dashboard</h1>
          <p className="text-gray-600">Monitor electricity usage and costs across all company spaces</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Companies"
            value={stats.overall.total_companies}
            subtitle="Active spaces"
            icon={<Building className="h-6 w-6" />}
          />
          <StatCard
            title="Total Usage"
            value={formatKwh(stats.overall.total_kwh)}
            subtitle="All time consumption"
            icon={<Zap className="h-6 w-6" />}
          />
          <StatCard
            title="Total Cost"
            value={formatAmount(stats.overall.total_amount)}
            subtitle="All time billing"
            icon={<DollarSign className="h-6 w-6" />}
          />
          <StatCard
            title="Months Tracked"
            value={stats.overall.total_months}
            subtitle="Billing periods"
            icon={<Calendar className="h-6 w-6" />}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <MonthlyChart data={stats.monthly} />
          <TopCompaniesChart data={stats.companies} />
        </div>

        {/* Company Details Table */}
        <CompanyTable data={stats.companies} />
      </div>
    </div>
  );
}