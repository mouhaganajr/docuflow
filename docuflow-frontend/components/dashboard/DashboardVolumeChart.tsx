'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
  AreaChart, Area,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import { Document } from '@/types/document';

interface VolumeData  { day: string; Entrants: number; Sortants: number; }
interface TrendData   { day: string; total: number; }

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name} : <span className="font-bold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

export function DashboardVolumeChart() {
  const [volume, setVolume] = useState<VolumeData[]>([]);
  const [trend,  setTrend]  = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const role = localStorage.getItem('userRole') || '';
        const url = role === 'ADMIN'
          ? 'http://localhost:8080/documents?size=200'
          : 'http://localhost:8080/documents/me?size=200';

        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) return;
        const data = await res.json();
        const docs: Document[] = data.content || [];
        const now = new Date();

        // Volume 7j
        const vol: VolumeData[] = [...Array(7)].map((_, i) => {
          const d = new Date(now);
          d.setDate(d.getDate() - (6 - i));
          const dateStr = d.toISOString().slice(0, 10);
          return {
            day: d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''),
            Entrants: docs.filter(doc => doc.type === 'ENTRANT' && doc.createdAt?.startsWith(dateStr)).length,
            Sortants: docs.filter(doc => doc.type === 'SORTANT' && doc.createdAt?.startsWith(dateStr)).length,
          };
        });

        // Tendance 14j
        const tr: TrendData[] = [...Array(14)].map((_, i) => {
          const d = new Date(now);
          d.setDate(d.getDate() - (13 - i));
          d.setHours(23, 59, 59, 999);
          return {
            day: d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
            total: docs.filter(doc => new Date(doc.createdAt) <= d).length,
          };
        });

        setVolume(vol);
        setTrend(tr);
      } catch (e) {
        console.error('Erreur charts:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const skeleton = (
    <div className="h-55 flex items-center justify-center">
      <div className="h-4 w-32 rounded bg-slate-100 animate-pulse" />
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

      {/* Volume 7j */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-700">Volume — 7 jours</h3>
            <p className="text-xs text-slate-400">Entrants vs Sortants</p>
          </div>
          <BarChart3 className="h-4 w-4 text-slate-300" />
        </div>
        {loading ? skeleton : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={volume} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
              <Bar dataKey="Entrants" fill="#06b6d4" radius={[4,4,0,0]} maxBarSize={28} />
              <Bar dataKey="Sortants" fill="#8b5cf6" radius={[4,4,0,0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Tendance 14j */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.38 }}
        className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-700">Croissance — 14 jours</h3>
            <p className="text-xs text-slate-400">Total cumulé de courriers</p>
          </div>
          <TrendingUp className="h-4 w-4 text-slate-300" />
        </div>
        {loading ? skeleton : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#06b6d4" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} interval={2} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="total" name="Total" stroke="#06b6d4"
                strokeWidth={2} fill="url(#areaGrad)" dot={false}
                activeDot={{ r: 4, fill: '#06b6d4' }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </motion.div>
    </div>
  );
}