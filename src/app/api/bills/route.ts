import { NextResponse } from 'next/server';
import { ElectricityDatabase } from '@/lib/database';

export async function GET() {
  try {
    const bills = ElectricityDatabase.getAllBills();
    return NextResponse.json(bills);
  } catch (error) {
    console.error('Error fetching bills:', error);
    return NextResponse.json({ error: 'Failed to fetch bills' }, { status: 500 });
  }
}