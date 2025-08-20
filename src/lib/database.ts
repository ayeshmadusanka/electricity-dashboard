import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'electricity_billing.db');
const db = new Database(dbPath);

export interface ElectricityBill {
  id: number;
  company_space: string;
  month: string;
  unit_kwh: number;
  amount: number;
  created_at: string;
}

export interface MonthlyData {
  month: string;
  total_kwh: number;
  total_amount: number;
  company_count: number;
}

export interface CompanyData {
  company_space: string;
  total_kwh: number;
  total_amount: number;
  avg_kwh: number;
  avg_amount: number;
}

export class ElectricityDatabase {
  static getAllBills(): ElectricityBill[] {
    const stmt = db.prepare('SELECT * FROM electricity_bills ORDER BY company_space, month');
    return stmt.all() as ElectricityBill[];
  }

  static getBillsByCompany(company: string): ElectricityBill[] {
    const stmt = db.prepare('SELECT * FROM electricity_bills WHERE company_space = ? ORDER BY month');
    return stmt.all(company) as ElectricityBill[];
  }

  static getMonthlyTotals(): MonthlyData[] {
    const stmt = db.prepare(`
      SELECT 
        month,
        SUM(unit_kwh) as total_kwh,
        SUM(amount) as total_amount,
        COUNT(DISTINCT company_space) as company_count
      FROM electricity_bills 
      GROUP BY month 
      ORDER BY 
        CASE month
          WHEN 'January' THEN 1
          WHEN 'February' THEN 2
          WHEN 'March' THEN 3
          WHEN 'April' THEN 4
          WHEN 'May' THEN 5
          WHEN 'June' THEN 6
          WHEN 'July' THEN 7
          WHEN 'August' THEN 8
          WHEN 'September' THEN 9
          WHEN 'October' THEN 10
          WHEN 'November' THEN 11
          WHEN 'December' THEN 12
        END
    `);
    return stmt.all() as MonthlyData[];
  }

  static getCompanyTotals(): CompanyData[] {
    const stmt = db.prepare(`
      SELECT 
        company_space,
        SUM(unit_kwh) as total_kwh,
        SUM(amount) as total_amount,
        AVG(unit_kwh) as avg_kwh,
        AVG(amount) as avg_amount
      FROM electricity_bills 
      GROUP BY company_space 
      ORDER BY total_amount DESC
    `);
    return stmt.all() as CompanyData[];
  }

  static getCompanies(): string[] {
    const stmt = db.prepare('SELECT DISTINCT company_space FROM electricity_bills ORDER BY company_space');
    const rows = stmt.all() as { company_space: string }[];
    return rows.map(row => row.company_space);
  }

  static getOverallStats() {
    const stmt = db.prepare(`
      SELECT 
        COUNT(*) as total_records,
        COUNT(DISTINCT company_space) as total_companies,
        COUNT(DISTINCT month) as total_months,
        SUM(unit_kwh) as total_kwh,
        SUM(amount) as total_amount,
        AVG(unit_kwh) as avg_kwh,
        AVG(amount) as avg_amount,
        MIN(amount) as min_amount,
        MAX(amount) as max_amount
      FROM electricity_bills
    `);
    return stmt.get();
  }
}

export default db;