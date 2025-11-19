"use client";

import React, { useEffect, useState } from 'react';
import api from '@/services/api';

export default function FooterBar() {
  const [footerText, setFooterText] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/settings');
        setFooterText(data?.footerText || "");
      } catch {
        // ignore
      }
    };
    void load();
  }, []);

  if (!footerText) return null;

  return (
    <footer className="border-top mt-4 pt-3 pb-4 text-center text-muted small">
      {footerText}
    </footer>
  );
}
