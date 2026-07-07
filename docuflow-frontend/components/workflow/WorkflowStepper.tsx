'use client';

import { CheckCircle, Circle, FileText, Signature, ShieldCheck, Inbox } from 'lucide-react';

interface WorkflowStepperProps {
  currentStatus: string;
}

const steps = [
  { key: 'BROUILLON', label: 'Brouillon', icon: FileText },
  { key: 'EN_SIGNATURE', label: 'En signature', icon: Signature },
  { key: 'VERIFIE', label: 'Vérifié', icon: ShieldCheck },
  { key: 'DISTRIBUE', label: 'Distribué', icon: Inbox },
];

export function WorkflowStepper({ currentStatus }: WorkflowStepperProps) {
  const currentIndex = steps.findIndex(s => s.key === currentStatus);

  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold text-gray-800 mb-6">Progression du workflow</h2>
      <div className="relative">
        {/* Ligne de progression */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-500"
            style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {/* Étapes */}
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const isCompleted = index <= currentIndex;
            const isCurrent = index === currentIndex;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all
                    ${isCompleted 
                      ? 'bg-gradient-to-r from-cyan-500 to-violet-500 text-white shadow-lg' 
                      : 'bg-gray-200 text-gray-400'
                    }
                    ${isCurrent ? 'ring-4 ring-cyan-200 scale-110' : ''}
                  `}
                >
                  {isCompleted ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <Icon className="h-5 w-5" />
                  )}
                </div>
                <span className={`mt-2 text-sm font-medium ${isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                  {step.label}
                </span>
                {isCurrent && (
                  <span className="text-xs text-cyan-600 mt-1">En cours</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}