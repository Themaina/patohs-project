"use client";

import { useEffect } from 'react';
import api from '@/services/api';

export default function ThemeApplier() {
  useEffect(() => {
    const apply = async () => {
      try {
        const { data } = await api.get('/settings');
        const root = document.documentElement;
        const color = data?.themePrimaryColor || '';
        if (color) {
          // Apply to Bootstrap primary and a custom var
          root.style.setProperty('--bs-primary', color);
          root.style.setProperty('--brand-primary', color);
        }
      } catch {
        // ignore
      }
    };
    void apply();
  }, []);
  return null;
}
