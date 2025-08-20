import { NextResponse } from 'next/server';
import { ElectricityDatabase } from '@/lib/database';

// Linear regression calculation functions
function calculateRegression(data: {x: number, y: number}[]) {
  const n = data.length;
  if (n === 0) return null;

  const sumX = data.reduce((sum, point) => sum + point.x, 0);
  const sumY = data.reduce((sum, point) => sum + point.y, 0);
  const sumXY = data.reduce((sum, point) => sum + point.x * point.y, 0);
  const sumXX = data.reduce((sum, point) => sum + point.x * point.x, 0);
  const sumYY = data.reduce((sum, point) => sum + point.y * point.y, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Calculate correlation coefficient
  const numerator = n * sumXY - sumX * sumY;
  const denominatorX = Math.sqrt(n * sumXX - sumX * sumX);
  const denominatorY = Math.sqrt(n * sumYY - sumY * sumY);
  const r = numerator / (denominatorX * denominatorY);
  const r_squared = r * r;

  return {
    slope: Math.round(slope * 1000) / 1000,
    intercept: Math.round(intercept * 100) / 100,
    r: Math.round(r * 1000) / 1000,
    r_squared: Math.round(r_squared * 1000) / 1000
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period');
    const type = searchParams.get('type') || 'monthly'; // 'monthly' or 'quarterly'

    // Get real data from database
    const allBills = ElectricityDatabase.getAllBills();
    
    // Generate monthly data
    const monthlyData = generateMonthlyData(allBills);
    
    // Generate quarterly data
    const quarterlyData = generateQuarterlyData(allBills);
    
    // Generate usage vs cost data for specific period
    const usageVsCost = generateUsageVsCostData(allBills, period, type);
    
    // Calculate summary statistics
    const summary = calculateSummaryStats(monthlyData, quarterlyData);

    const responseData = {
      monthly: monthlyData,
      quarterly: quarterlyData,
      usageVsCost,
      summary
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Cross-sectional analysis error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function generateMonthlyData(allBills: any[]) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];
  
  return months.map((month) => {
    const monthBills = allBills.filter(bill => bill.month === month);
    
    // Prepare data for regression (usage vs cost)
    const regressionData = monthBills.map(bill => ({
      x: bill.unit_kwh,
      y: bill.amount
    }));
    
    const regression = calculateRegression(regressionData);
    
    return {
      period: month,
      n_observations: monthBills.length,
      r: regression?.r || 0,
      r_squared: regression?.r_squared || 0,
      coefficients: [regression?.slope || 0], // Simplified to single coefficient
      intercept: regression?.intercept || 0
    };
  });
}

function generateQuarterlyData(allBills: any[]) {
  const quarterMap: {[key: string]: string[]} = {
    'Q1': ['January', 'February', 'March'],
    'Q2': ['April', 'May', 'June'],
    'Q3': ['July', 'August', 'September'],
    'Q4': ['October', 'November', 'December']
  };
  
  return Object.entries(quarterMap).map(([quarter, months]) => {
    const quarterBills = allBills.filter(bill => months.includes(bill.month));
    
    // Aggregate quarterly data by company
    const companyData = quarterBills.reduce((acc: any, bill: any) => {
      if (!acc[bill.company_space]) {
        acc[bill.company_space] = { unit_kwh: 0, amount: 0 };
      }
      acc[bill.company_space].unit_kwh += bill.unit_kwh;
      acc[bill.company_space].amount += bill.amount;
      return acc;
    }, {});
    
    // Prepare data for regression
    const regressionData = Object.values(companyData).map((data: any) => ({
      x: data.unit_kwh,
      y: data.amount
    }));
    
    const regression = calculateRegression(regressionData);
    
    return {
      period: quarter,
      n_observations: Object.keys(companyData).length,
      r: regression?.r || 0,
      r_squared: regression?.r_squared || 0,
      coefficients: [regression?.slope || 0],
      intercept: regression?.intercept || 0
    };
  });
}

function generateUsageVsCostData(allBills: any[], period: string | null, type: string) {
  if (!period) {
    period = type === 'monthly' ? 'January' : 'Q1';
  }

  let relevantBills: any[] = [];
  
  if (type === 'monthly') {
    relevantBills = allBills.filter(bill => bill.month === period);
  } else {
    // Quarterly
    const quarterMap: {[key: string]: string[]} = {
      'Q1': ['January', 'February', 'March'],
      'Q2': ['April', 'May', 'June'],
      'Q3': ['July', 'August', 'September'],
      'Q4': ['October', 'November', 'December']
    };
    
    const months = quarterMap[period] || quarterMap['Q1'];
    const quarterBills = allBills.filter(bill => months.includes(bill.month));
    
    // Aggregate by company for quarterly data
    const companyData = quarterBills.reduce((acc: any, bill: any) => {
      if (!acc[bill.company_space]) {
        acc[bill.company_space] = { unit_kwh: 0, amount: 0 };
      }
      acc[bill.company_space].unit_kwh += bill.unit_kwh;
      acc[bill.company_space].amount += bill.amount;
      return acc;
    }, {});
    
    relevantBills = Object.entries(companyData).map(([company, data]: [string, any]) => ({
      company_space: company,
      unit_kwh: data.unit_kwh,
      amount: data.amount
    }));
  }

  // Prepare data for regression
  const regressionData = relevantBills.map(bill => ({
    x: bill.unit_kwh,
    y: bill.amount
  }));

  const regression = calculateRegression(regressionData);

  // Prepare formatted data
  const data = relevantBills.map(bill => {
    const predictedCost = regression ? (regression.slope * bill.unit_kwh + regression.intercept) : bill.amount;
    return {
      company_id: bill.company_space,
      usage_kwh: Math.round(bill.unit_kwh),
      cost: Math.round(bill.amount * 100) / 100,
      predicted_cost: Math.round(predictedCost * 100) / 100
    };
  });

  return {
    data,
    regression: {
      slope: regression?.slope || 0,
      intercept: regression?.intercept || 0,
      r_squared: regression?.r_squared || 0,
      r: regression?.r || 0,
      equation: `Cost = ${regression?.slope || 0} × Usage + ${regression?.intercept || 0}`,
      period,
      type
    }
  };
}

function calculateSummaryStats(monthlyData: any[], quarterlyData: any[]) {
  const monthlyRSquared = monthlyData.map(d => d.r_squared).filter(r => r > 0);
  const quarterlyRSquared = quarterlyData.map(d => d.r_squared).filter(r => r > 0);
  
  return {
    monthly: {
      mean_r: monthlyData.reduce((sum, d) => sum + d.r, 0) / monthlyData.length,
      mean_r_squared: monthlyRSquared.reduce((sum, r) => sum + r, 0) / monthlyRSquared.length,
      min_r_squared: Math.min(...monthlyRSquared),
      max_r_squared: Math.max(...monthlyRSquared),
      std_r_squared: calculateStandardDeviation(monthlyRSquared),
      count: monthlyData.length
    },
    quarterly: {
      mean_r: quarterlyData.reduce((sum, d) => sum + d.r, 0) / quarterlyData.length,
      mean_r_squared: quarterlyRSquared.reduce((sum, r) => sum + r, 0) / quarterlyRSquared.length,
      min_r_squared: Math.min(...quarterlyRSquared),
      max_r_squared: Math.max(...quarterlyRSquared),
      std_r_squared: calculateStandardDeviation(quarterlyRSquared),
      count: quarterlyData.length
    }
  };
}

function calculateStandardDeviation(values: number[]) {
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  return Math.sqrt(variance);
}