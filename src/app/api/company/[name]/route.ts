import { NextResponse } from 'next/server';
import { ElectricityDatabase } from '@/lib/database';

export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  try {
    const resolvedParams = await params;
    const companyName = decodeURIComponent(resolvedParams.name);
    const bills = ElectricityDatabase.getBillsByCompany(companyName);
    return NextResponse.json(bills);
  } catch (error) {
    console.error('Error fetching company bills:', error);
    return NextResponse.json({ error: 'Failed to fetch company bills' }, { status: 500 });
  }
}