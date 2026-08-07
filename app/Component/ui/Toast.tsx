"use client";
import React, { useState, useEffect } from 'react';

// Ye global function hai, ise kahin se bhi call kar sakte ho
export const showToast = (message: string, type: 'success' | 'error' = 'success') => {
  const event = new CustomEvent('show-toast', { detail: { message, type } });
  window.dispatchEvent(event);
};

export const ToastProvider = () => {
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

  useEffect(() => {
    const handleToast = (e: any) => {
      setToast(e.detail);
      setTimeout(() => setToast(null), 3000);
    };
    window.addEventListener('show-toast', handleToast);
    return () => window.removeEventListener('show-toast', handleToast);
  }, []);

  if (!toast) return null;

  return (
    <div className={`fixed top-5 text-sm max-w-sm right-5 z-[9999] px-6 py-4 rounded-xl text-white font-semibold shadow-2xl transition-all ${toast.type === 'success' ? 'bg-[#0F2C23]' : 'bg-red-600'}`}>
      {toast.message}
    </div>
  );
};