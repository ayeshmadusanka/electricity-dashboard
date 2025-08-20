'use client';

import React, { useState, useEffect } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, ComposedChart } from 'recharts';
import { Filter, Calendar, TrendingUp, Calculator, Zap, DollarSign } from 'lucide-react';

interface UsageVsCostData {
  company_id: string;
  usage_kwh: number;
  cost: number;
  predicted_cost: number;
}

interface RegressionData {
  slope: number;
  intercept: number;
  r_squared: number;
  r: number;
  equation: string;
  period: string;
  type: string;
}

interface FilteredAnalysisProps {
  monthlyData: Array<{ period: string; r_squared: number; }>;
  quarterlyData: Array<{ period: string; r_squared: number; }>;
}

export default function FilteredAnalysis({ monthlyData, quarterlyData }: FilteredAnalysisProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('2020-01');
  const [analysisType, setAnalysisType] = useState<'monthly' | 'quarterly'>('monthly');
  const [usageVsCostData, setUsageVsCostData] = useState<UsageVsCostData[]>([]);
  const [regressionData, setRegressionData] = useState<RegressionData | null>(null);
  const [loading, setLoading] = useState(false);

  // Get available periods based on analysis type
  const availablePeriods = analysisType === 'monthly' 
    ? monthlyData.map(d => d.period)
    : quarterlyData.map(d => d.period);

  const fetchFilteredData = async () => {
    if (!selectedPeriod) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/cross-sectional?period=${selectedPeriod}&type=${analysisType}`);
      const data = await response.json();
      
      if (data.usageVsCost) {
        setUsageVsCostData(data.usageVsCost.data);
        setRegressionData(data.usageVsCost.regression);
      }
    } catch (error) {
      console.error('Error fetching filtered data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredData();
  }, [selectedPeriod, analysisType]);

  useEffect(() => {
    // Reset selected period when switching analysis type
    if (availablePeriods.length > 0 && !availablePeriods.includes(selectedPeriod)) {
      setSelectedPeriod(availablePeriods[0]);
    }
  }, [analysisType, availablePeriods]);

  const formatCurrency = (value: number) => `LKR ${value.toLocaleString()}`;
  const formatKwh = (value: number) => `${value.toLocaleString()} kWh`;

  // Generate regression line data
  const generateRegressionLine = () => {
    if (!regressionData || usageVsCostData.length === 0) return [];
    
    const minUsage = Math.min(...usageVsCostData.map(d => d.usage_kwh));
    const maxUsage = Math.max(...usageVsCostData.map(d => d.usage_kwh));
    
    return [
      {
        usage_kwh: minUsage,
        predicted_cost: regressionData.slope * minUsage + regressionData.intercept
      },
      {
        usage_kwh: maxUsage,
        predicted_cost: regressionData.slope * maxUsage + regressionData.intercept
      }
    ];
  };

  const regressionLineData = generateRegressionLine();

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl mr-4">
              <Filter className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Period Analysis Filter</h3>
              <p className="text-gray-600">Select period and view usage vs cost relationship</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Analysis Type Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">Analysis Type</label>
            <div className="flex space-x-3">
              <button
                onClick={() => setAnalysisType('monthly')}
                className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  analysisType === 'monthly'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Calendar className="h-4 w-4 inline mr-2" />
                Monthly
              </button>
              <button
                onClick={() => setAnalysisType('quarterly')}
                className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  analysisType === 'quarterly'
                    ? 'bg-green-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <TrendingUp className="h-4 w-4 inline mr-2" />
                Quarterly
              </button>
            </div>
          </div>

          {/* Period Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Select {analysisType === 'monthly' ? 'Month' : 'Quarter'}
            </label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              {availablePeriods.map(period => (
                <option key={period} value={period}>{period}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Regression Analysis Results */}
      {regressionData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                <Calculator className="h-6 w-6 text-white" />
              </div>
              <div className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                R²
              </div>
            </div>
            <h3 className="text-sm font-semibold text-gray-500 mb-1">R-Squared</h3>
            <p className="text-3xl font-bold text-gray-900">{(regressionData.r_squared * 100).toFixed(1)}%</p>
            <p className="text-sm text-gray-600">Model fit quality</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                Slope
              </div>
            </div>
            <h3 className="text-sm font-semibold text-gray-500 mb-1">Cost per kWh</h3>
            <p className="text-3xl font-bold text-gray-900">LKR {regressionData.slope}</p>
            <p className="text-sm text-gray-600">Variable cost rate</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <div className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                Base
              </div>
            </div>
            <h3 className="text-sm font-semibold text-gray-500 mb-1">Fixed Cost</h3>
            <p className="text-3xl font-bold text-gray-900">LKR {regressionData.intercept}</p>
            <p className="text-sm text-gray-600">Base charges</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                Period
              </div>
            </div>
            <h3 className="text-sm font-semibold text-gray-500 mb-1">Analysis Period</h3>
            <p className="text-3xl font-bold text-gray-900">{regressionData.period}</p>
            <p className="text-sm text-gray-600">{regressionData.type}</p>
          </div>
        </div>
      )}

      {/* Regression Equation */}
      {regressionData && (
        <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl shadow-lg border border-blue-200/50 p-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Regression Equation</h3>
            <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 inline-block">
              <p className="text-3xl font-mono font-bold text-blue-700 mb-2">
                {regressionData.equation}
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
                <span>R² = {(regressionData.r_squared * 100).toFixed(1)}%</span>
                <span>•</span>
                <span>R = {regressionData.r.toFixed(3)}</span>
                <span>•</span>
                <span>n = 150 companies</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Usage vs Cost Scatter Plot */}
      {usageVsCostData.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Usage vs Cost Analysis</h3>
              <p className="text-gray-600 mt-1">
                Cross-sectional relationship for {regressionData?.period} 
                ({usageVsCostData.length} companies)
              </p>
            </div>
            <div className="bg-blue-50 px-4 py-2 rounded-xl">
              <span className="text-sm font-semibold text-blue-700">
                R² = {regressionData ? (regressionData.r_squared * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>

          {loading ? (
            <div className="h-96 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading analysis...</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={500}>
              <ComposedChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  type="number" 
                  dataKey="usage_kwh" 
                  domain={['dataMin - 500', 'dataMax + 500']}
                  stroke="#6b7280"
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                />
                <YAxis 
                  stroke="#6b7280"
                  tickFormatter={(value) => `LKR ${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(value: number, name: string) => [
                    name === 'cost' ? formatCurrency(value) : formatKwh(value),
                    name === 'cost' ? 'Cost' : name === 'predicted_cost' ? 'Predicted Cost' : 'Usage'
                  ]}
                  labelFormatter={(label) => usageVsCostData[label]?.company_id || `Data Point ${label}`}
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                
                {/* Scatter points */}
                <Scatter 
                  name="Companies" 
                  data={usageVsCostData} 
                  fill="#3b82f6"
                  fillOpacity={0.6}
                  stroke="#1d4ed8"
                  strokeWidth={1}
                />
                
                {/* Regression line */}
                <Line
                  type="linear"
                  dataKey="predicted_cost"
                  data={regressionLineData}
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={false}
                  name="Regression Line"
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-blue-50 p-4 rounded-xl text-center">
              <span className="font-semibold text-blue-700">Data Points:</span>
              <span className="ml-2 text-blue-900">{usageVsCostData.length} companies</span>
            </div>
            <div className="bg-green-50 p-4 rounded-xl text-center">
              <span className="font-semibold text-green-700">Usage Range:</span>
              <span className="ml-2 text-green-900">
                {usageVsCostData.length > 0 && 
                  `${Math.min(...usageVsCostData.map(d => d.usage_kwh)).toLocaleString()} - ${Math.max(...usageVsCostData.map(d => d.usage_kwh)).toLocaleString()} kWh`
                }
              </span>
            </div>
            <div className="bg-purple-50 p-4 rounded-xl text-center">
              <span className="font-semibold text-purple-700">Cost Range:</span>
              <span className="ml-2 text-purple-900">
                {usageVsCostData.length > 0 && 
                  `LKR ${Math.min(...usageVsCostData.map(d => d.cost)).toLocaleString()} - LKR ${Math.max(...usageVsCostData.map(d => d.cost)).toLocaleString()}`
                }
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}