import { NextResponse } from 'next/server';
import { ElectricityDatabase } from '@/lib/database';

interface TimeSeriesPoint {
  period: number;
  value: number;
  period_name: string;
}

interface CompanyTimeSeries {
  company_space: string;
  monthly_data: TimeSeriesPoint[];
  quarterly_data: TimeSeriesPoint[];
  monthly_trend: {
    slope: number;
    intercept: number;
    rSquared: number;
    correlation: number;
    trend_direction: 'increasing' | 'decreasing' | 'stable';
    seasonal_variation: number;
  };
  quarterly_trend: {
    slope: number;
    intercept: number;
    rSquared: number;
    correlation: number;
    trend_direction: 'increasing' | 'decreasing' | 'stable';
  };
}

interface AggregateTimeSeries {
  monthly_aggregate: TimeSeriesPoint[];
  quarterly_aggregate: TimeSeriesPoint[];
  overall_monthly_trend: {
    slope: number;
    intercept: number;
    rSquared: number;
    correlation: number;
    trend_direction: 'increasing' | 'decreasing' | 'stable';
    seasonal_patterns: Record<string, number>;
  };
  overall_quarterly_trend: {
    slope: number;
    intercept: number;
    rSquared: number;
    correlation: number;
    trend_direction: 'increasing' | 'decreasing' | 'stable';
  };
}

function getMonthNumber(month: string): number {
  const months: Record<string, number> = {
    'January': 1, 'February': 2, 'March': 3, 'April': 4,
    'May': 5, 'June': 6, 'July': 7, 'August': 8,
    'September': 9, 'October': 10, 'November': 11, 'December': 12
  };
  return months[month] || 1;
}

function getQuarterNumber(month: string): number {
  const monthNum = getMonthNumber(month);
  return Math.ceil(monthNum / 3);
}

function calculateLinearRegression(x: number[], y: number[]): { slope: number; intercept: number; rSquared: number; correlation: number } {
  const n = x.length;
  if (n === 0) return { slope: 0, intercept: 0, rSquared: 0, correlation: 0 };

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumYY = y.reduce((sum, yi) => sum + yi * yi, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  // Calculate correlation
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
  const correlation = denominator === 0 ? 0 : numerator / denominator;
  
  // Calculate R-squared
  const meanY = sumY / n;
  const totalSumSquares = y.reduce((sum, yi) => sum + Math.pow(yi - meanY, 2), 0);
  const residualSumSquares = y.reduce((sum, yi, i) => {
    const predicted = slope * x[i] + intercept;
    return sum + Math.pow(yi - predicted, 2);
  }, 0);
  
  const rSquared = totalSumSquares === 0 ? 0 : 1 - (residualSumSquares / totalSumSquares);

  return { slope, intercept, rSquared, correlation };
}

function getTrendDirection(slope: number): 'increasing' | 'decreasing' | 'stable' {
  if (Math.abs(slope) < 0.1) return 'stable';
  return slope > 0 ? 'increasing' : 'decreasing';
}

function calculateSeasonalVariation(monthlyData: TimeSeriesPoint[]): number {
  if (monthlyData.length === 0) return 0;
  
  const values = monthlyData.map(d => d.value);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  
  // Coefficient of variation as a measure of seasonal variation
  return mean === 0 ? 0 : stdDev / mean;
}

function calculateSeasonalPatterns(bills: any[]): Record<string, number> {
  const monthlyTotals: Record<string, number[]> = {};
  
  bills.forEach(bill => {
    if (!monthlyTotals[bill.month]) {
      monthlyTotals[bill.month] = [];
    }
    monthlyTotals[bill.month].push(bill.unit_kwh);
  });

  const patterns: Record<string, number> = {};
  Object.entries(monthlyTotals).forEach(([month, values]) => {
    patterns[month] = values.reduce((sum, val) => sum + val, 0) / values.length;
  });

  return patterns;
}

export async function GET() {
  try {
    const bills = ElectricityDatabase.getAllBills();
    
    // Group data by company
    const companiesData: Record<string, any[]> = {};
    bills.forEach(bill => {
      if (!companiesData[bill.company_space]) {
        companiesData[bill.company_space] = [];
      }
      companiesData[bill.company_space].push(bill);
    });

    // Process each company's time series
    const companyTimeSeries: CompanyTimeSeries[] = Object.entries(companiesData).map(([company, companyBills]) => {
      // Sort by month order
      companyBills.sort((a, b) => getMonthNumber(a.month) - getMonthNumber(b.month));

      // Monthly time series
      const monthlyData: TimeSeriesPoint[] = companyBills.map(bill => ({
        period: getMonthNumber(bill.month),
        value: bill.unit_kwh,
        period_name: bill.month
      }));

      // Quarterly aggregation
      const quarterlyData: Record<number, { total: number; count: number }> = {};
      companyBills.forEach(bill => {
        const quarter = getQuarterNumber(bill.month);
        if (!quarterlyData[quarter]) {
          quarterlyData[quarter] = { total: 0, count: 0 };
        }
        quarterlyData[quarter].total += bill.unit_kwh;
        quarterlyData[quarter].count += 1;
      });

      const quarterlyTimeSeries: TimeSeriesPoint[] = Object.entries(quarterlyData).map(([quarter, data]) => ({
        period: parseInt(quarter),
        value: data.total, // Total consumption per quarter
        period_name: `Q${quarter}`
      })).sort((a, b) => a.period - b.period);

      // Calculate trends
      const monthlyX = monthlyData.map(d => d.period);
      const monthlyY = monthlyData.map(d => d.value);
      const monthlyTrend = calculateLinearRegression(monthlyX, monthlyY);

      const quarterlyX = quarterlyTimeSeries.map(d => d.period);
      const quarterlyY = quarterlyTimeSeries.map(d => d.value);
      const quarterlyTrend = calculateLinearRegression(quarterlyX, quarterlyY);

      return {
        company_space: company,
        monthly_data: monthlyData,
        quarterly_data: quarterlyTimeSeries,
        monthly_trend: {
          ...monthlyTrend,
          trend_direction: getTrendDirection(monthlyTrend.slope),
          seasonal_variation: calculateSeasonalVariation(monthlyData)
        },
        quarterly_trend: {
          ...quarterlyTrend,
          trend_direction: getTrendDirection(quarterlyTrend.slope)
        }
      };
    });

    // Calculate aggregate time series
    const monthlyAggregate: Record<string, number> = {};
    const quarterlyAggregate: Record<number, number> = {};

    bills.forEach(bill => {
      // Monthly aggregate
      if (!monthlyAggregate[bill.month]) {
        monthlyAggregate[bill.month] = 0;
      }
      monthlyAggregate[bill.month] += bill.unit_kwh;

      // Quarterly aggregate
      const quarter = getQuarterNumber(bill.month);
      if (!quarterlyAggregate[quarter]) {
        quarterlyAggregate[quarter] = 0;
      }
      quarterlyAggregate[quarter] += bill.unit_kwh;
    });

    const aggregateMonthlyData: TimeSeriesPoint[] = Object.entries(monthlyAggregate).map(([month, total]) => ({
      period: getMonthNumber(month),
      value: total,
      period_name: month
    })).sort((a, b) => a.period - b.period);

    const aggregateQuarterlyData: TimeSeriesPoint[] = Object.entries(quarterlyAggregate).map(([quarter, total]) => ({
      period: parseInt(quarter),
      value: total,
      period_name: `Q${quarter}`
    })).sort((a, b) => a.period - b.period);

    // Calculate overall trends
    const overallMonthlyTrend = calculateLinearRegression(
      aggregateMonthlyData.map(d => d.period),
      aggregateMonthlyData.map(d => d.value)
    );

    const overallQuarterlyTrend = calculateLinearRegression(
      aggregateQuarterlyData.map(d => d.period),
      aggregateQuarterlyData.map(d => d.value)
    );

    const seasonalPatterns = calculateSeasonalPatterns(bills);

    const aggregateAnalysis: AggregateTimeSeries = {
      monthly_aggregate: aggregateMonthlyData,
      quarterly_aggregate: aggregateQuarterlyData,
      overall_monthly_trend: {
        ...overallMonthlyTrend,
        trend_direction: getTrendDirection(overallMonthlyTrend.slope),
        seasonal_patterns: seasonalPatterns
      },
      overall_quarterly_trend: {
        ...overallQuarterlyTrend,
        trend_direction: getTrendDirection(overallQuarterlyTrend.slope)
      }
    };

    return NextResponse.json({
      companies: companyTimeSeries,
      aggregate: aggregateAnalysis,
      summary: {
        total_companies: companyTimeSeries.length,
        companies_with_increasing_trend: companyTimeSeries.filter(c => c.monthly_trend.trend_direction === 'increasing').length,
        companies_with_decreasing_trend: companyTimeSeries.filter(c => c.monthly_trend.trend_direction === 'decreasing').length,
        companies_with_stable_trend: companyTimeSeries.filter(c => c.monthly_trend.trend_direction === 'stable').length,
        average_monthly_correlation: companyTimeSeries.reduce((sum, c) => sum + Math.abs(c.monthly_trend.correlation), 0) / companyTimeSeries.length,
        highest_seasonal_variation: Math.max(...companyTimeSeries.map(c => c.monthly_trend.seasonal_variation))
      }
    });
  } catch (error) {
    console.error('Error calculating time series analysis:', error);
    return NextResponse.json({ error: 'Failed to calculate time series analysis' }, { status: 500 });
  }
}