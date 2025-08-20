'use client';

import { useEffect, useState } from 'react';

export default function TestPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Starting fetch...');
        const response = await fetch('/api/stats');
        console.log('Response received:', response.status, response.statusText);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        console.log('Data parsed:', Object.keys(result));
        setData(result);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="p-8">Loading test...</div>;
  }

  if (error) {
    return (
      <div className="p-8">
        <h1 className="text-xl font-bold text-red-600">Error</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-xl font-bold mb-4">API Test Results</h1>
      <div className="space-y-4">
        <div>
          <strong>Total Companies:</strong> {data?.overall?.total_companies}
        </div>
        <div>
          <strong>Total Records:</strong> {data?.overall?.total_records}
        </div>
        <div>
          <strong>Monthly Data Count:</strong> {data?.monthly?.length}
        </div>
        <div>
          <strong>Companies Data Count:</strong> {data?.companies?.length}
        </div>
        <div className="mt-8">
          <strong>Raw Data (first 500 chars):</strong>
          <pre className="bg-gray-100 p-4 rounded text-xs">
            {JSON.stringify(data, null, 2).substring(0, 500)}...
          </pre>
        </div>
      </div>
    </div>
  );
}