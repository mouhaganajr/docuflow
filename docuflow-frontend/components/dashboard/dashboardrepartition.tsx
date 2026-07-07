'use client';

import { motion } from 'framer-motion';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

interface RepartitionProps {
  entrants: number;
  sortants: number;
  brouillons?: number;
  enSignature?: number;
  verifies?: number;
  distribues?: number;
}

function ChartTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-lg text-xs">
      <p style={{ color: payload[0].payload.color }} className="font-semibold">
        {payload[0].name} : <span className="font-bold">{payload[0].value}</span>
      </p>
    </div>
  );
}

export function DashboardRepartition({
  entrants, sortants, brouillons = 0, enSignature = 0, verifies = 0, distribues = 0,
}: RepartitionProps) {

  const typeData = [
    { name: 'Entrants', value: entrants, color: '#06b6d4' },
    { name: 'Sortants', value: sortants, color: '#8b5cf6' },
  ].filter(d => d.value > 0);

  const statusData = [
    { name: 'Brouillon',    value: brouillons,  color: '#94a3b8' },
    { name: 'En signature', value: enSignature, color: '#f59e0b' },
    { name: 'Vérifié',      value: verifies,    color: '#3b82f6' },
    { name: 'Distribué',    value: distribues,  color: '#10b981' },
  ].filter(d => d.value > 0);

  const total = entrants + sortants;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

      {/* Types */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.44 }}
        className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5"
      >
        <h3 className="text-sm font-semibold text-slate-700 mb-1">Répartition type</h3>
        <p className="text-xs text-slate-400 mb-4">{total} courrier{total > 1 ? 's' : ''} au total</p>

        {total === 0 ? (
          <div className="flex h-40 items-center justify-center text-sm text-slate-400">
            Aucune donnée
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" innerRadius={45} outerRadius={65}
                  paddingAngle={4} dataKey="value">
                  {typeData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-3 space-y-1.5">
              {typeData.map(d => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-slate-600">{d.name}</span>
                  </div>
                  <span className="font-semibold text-slate-700">{d.value}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </motion.div>

      {/* Statuts */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5"
      >
        <h3 className="text-sm font-semibold text-slate-700 mb-1">Répartition statut</h3>
        <p className="text-xs text-slate-400 mb-4">État actuel des courriers</p>

        {statusData.length === 0 ? (
          <div className="flex h-40 items-center justify-center text-sm text-slate-400">
            Aucune donnée
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={65}
                  paddingAngle={4} dataKey="value">
                  {statusData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-3 space-y-1.5">
              {statusData.map(d => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-slate-600">{d.name}</span>
                  </div>
                  <span className="font-semibold text-slate-700">{d.value}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}