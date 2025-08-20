import { NextResponse } from 'next/server';
import { ElectricityDatabase } from '@/lib/database';

export async function GET() {
  try {
    const overallStats = ElectricityDatabase.getOverallStats();
    const monthlyTotals = ElectricityDatabase.getMonthlyTotals();
    const companyTotals = ElectricityDatabase.getCompanyTotals();
    const companies = ElectricityDatabase.getCompanies();

    return NextResponse.json({
      overall: overallStats,
      monthly: monthlyTotals,
      companies: companyTotals,
      companyList: companies
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Failed to fetch statistics' }, { status: 500 });
  }
}