'use client';

import { useEffect, useState } from 'react';

export default function SimplePage() {
  const [message, setMessage] = useState('Initial state');
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    console.log('useEffect running');
    setMessage('useEffect has run successfully');
    
    const timer = setInterval(() => {
      setCounter(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleClick = async () => {
    try {
      console.log('Fetching API...');
      const response = await fetch('/api/stats');
      console.log('Response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        setMessage(`API Success: ${data.overall.total_companies} companies`);
      } else {
        setMessage(`API Error: ${response.status}`);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setMessage(`Fetch Error: ${error}`);
    }
  };

  return (
    <div className="p-8 space-y-4">
      <h1 className="text-2xl font-bold">Simple Test Page</h1>
      <p>Message: {message}</p>
      <p>Counter: {counter}</p>
      <button 
        onClick={handleClick}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        Test API Call
      </button>
    </div>
  );
}