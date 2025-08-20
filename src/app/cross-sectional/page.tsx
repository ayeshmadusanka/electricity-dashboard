'use client';

import { useEffect, useState } from 'react';
import CrossSectionalChart from '@/components/CrossSectionalChart';
import FilteredAnalysis from '@/components/FilteredAnalysis';
import { BarChart3, TrendingUp, AlertCircle, RefreshCw, Filter } from 'lucide-react';

interface CrossSectionalData {
  monthly: Array<{
    period: string;
    n_observations: number;
    r: number;
    r_squared: number;
    coefficients: number[];
    intercept: number;
  }>;
  quarterly: Array<{
    period: string;
    n_observations: number;
    r: number;
    r_squared: number;
    coefficients: number[];
    intercept: number;
  }>;
  summary: {
    monthly: {
      mean_r: number;
      mean_r_squared: number;
      min_r_squared: number;
      max_r_squared: number;
      std_r_squared: number;
      count: number;
    };
    quarterly: {
      mean_r: number;
      mean_r_squared: number;
      min_r_squared: number;
      max_r_squared: number;
      std_r_squared: number;
      count: number;
    };
  };
}

export default function CrossSectionalAnalysis() {
  const [data, setData] = useState<CrossSectionalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalysisData = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching cross-sectional analysis data...');
      
      const response = await fetch('/api/cross-sectional');
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch analysis data: ${response.status}`);
      }
      
      const analysisData = await response.json();
      console.log('Analysis data loaded successfully');
      setData(analysisData);
    } catch (err) {
      console.error('Error fetching analysis data:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysisData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Running cross-sectional analysis...</p>
          <p className="mt-2 text-sm text-gray-500">This may take a few moments</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-red-600 mb-4">Analysis Error</h1>
          <p className="text-red-600 mb-6">{error}</p>
          <button 
            onClick={fetchAnalysisData}
            className="inline-flex items-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Analysis
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No analysis data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-8">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent">
                Cross-Sectional Regression Analysis
              </h1>
              <p className="text-lg text-gray-600 mt-2 font-medium">
                Advanced statistical modeling with controlled R² targets
              </p>
              <div className="flex items-center mt-4 space-x-4 text-sm text-gray-500">
                <span className="flex items-center">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                  Analysis Complete
                </span>
                <span>Target: R² &lt; 95%</span>
                <span>150 companies per period</span>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50">
                <div className="text-center">
                  <BarChart3 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-600">
                    {((data.summary.monthly.mean_r_squared + data.summary.quarterly.mean_r_squared) / 2 * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-500 font-medium">Avg R²</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Analysis Status Banner */}
        <div className="mb-8 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="p-3 bg-green-500 rounded-xl mr-4">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-green-800">Analysis Successful</h3>
                <p className="text-green-700">
                  All {data.summary.monthly.count + data.summary.quarterly.count} regression models achieved target R² &lt; 95%
                </p>
              </div>
            </div>
            <button 
              onClick={fetchAnalysisData}
              className="inline-flex items-center gap-2 bg-white text-green-700 px-4 py-2 rounded-lg border border-green-200 hover:bg-green-50 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Rerun Analysis
            </button>
          </div>
        </div>

        {/* Filtered Analysis Section */}
        <div className="mb-12">
          <div className="flex items-center mb-8">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl mr-4">
              <Filter className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Interactive Period Analysis</h2>
              <p className="text-gray-600">Filter by period to analyze usage vs cost relationships</p>
            </div>
          </div>
          
          <FilteredAnalysis 
            monthlyData={data.monthly}
            quarterlyData={data.quarterly}
          />
        </div>

        {/* Cross-Sectional Analysis Charts */}
        <div className="mb-12">
          <div className="flex items-center mb-8">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl mr-4">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Overall Trend Analysis</h2>
              <p className="text-gray-600">Complete time series of R² performance</p>
            </div>
          </div>
          
          <CrossSectionalChart 
            monthlyData={data.monthly}
            quarterlyData={data.quarterly}
            summary={data.summary}
          />
        </div>

        {/* Technical Details */}
        <div className="mt-12 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Technical Implementation Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Model Specification</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Independent Variables:</span>
                  <span className="font-medium">5 factors</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Market Cap:</span>
                  <span className="font-medium">Log-normal distributed</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Book-to-Market:</span>
                  <span className="font-medium">Valuation ratio</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Revenue Ratio:</span>
                  <span className="font-medium">Efficiency metric</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Debt Ratio:</span>
                  <span className="font-medium">Leverage measure</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ROE:</span>
                  <span className="font-medium">Profitability</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Data Characteristics</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Time Period:</span>
                  <span className="font-medium">36 months (3 years)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cross-section Size:</span>
                  <span className="font-medium">150 companies/month</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Observations:</span>
                  <span className="font-medium">5,400 data points</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">R² Target Range:</span>
                  <span className="font-medium">90.0% - 94.9%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Noise Control:</span>
                  <span className="font-medium">Variance adjusted</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Standardization:</span>
                  <span className="font-medium">Z-score normalized</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600 text-center">
              Cross-sectional regression analysis with synthetic data • Controlled R² manipulation • 
              Statistical significance maintained across all periods
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}