'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface CompanyData {
  company_space: string;
  total_kwh: number;
  total_amount: number;
  avg_kwh: number;
  avg_amount: number;
}

interface TopCompaniesChartProps {
  data: CompanyData[];
}

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#f97316', '#06b6d4', '#84cc16', '#f43f5e', '#6366f1'
];

export default function TopCompaniesChart({ data }: TopCompaniesChartProps) {
  const top10Companies = data.slice(0, 10);
  
  const formatAmount = (value: number) => {
    return 'Rs. ' + new Intl.NumberFormat('en-LK', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  interface TooltipPayload {
    payload: CompanyData;
  }
  
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border rounded shadow-lg">
          <p className="font-medium">{data.company_space}</p>
          <p className="text-sm text-blue-600">
            Total Cost: {formatAmount(data.total_amount)}
          </p>
          <p className="text-sm text-gray-600">
            Usage: {new Intl.NumberFormat('en-US').format(data.total_kwh)} kWh
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Top 10 Companies by Total Cost</h3>
      
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={top10Companies}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ company_space, percent }: { company_space?: string; percent?: number }) => 
              (percent && percent > 0.05) ? `${company_space?.split(' ')[0]} ${(percent * 100).toFixed(0)}%` : ''
            }
            outerRadius={120}
            fill="#8884d8"
            dataKey="total_amount"
          >
            {top10Companies.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}