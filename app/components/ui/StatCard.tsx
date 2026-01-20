import React from 'react';

interface StatCardProps {
    label: string;
    value: string | number;
    icon: string | React.ReactNode;
    trend?: string;
    trendUp?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend, trendUp }) => {
    return (
        <div className="glass-panel p-5 rounded-xl relative overflow-hidden group hover:border-primary-200 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
            <div className="relative z-10 flex items-start justify-between">
                <div>
                    <div className="text-secondary-500 text-xs font-semibold uppercase tracking-wider mb-1">
                        {label}
                    </div>
                    <div className="text-2xl font-bold text-secondary-900 tracking-tight">
                        {value}
                    </div>
                    {trend && (
                        <div className={`flex items-center mt-1 text-xs font-medium ${trendUp ? 'text-success' : 'text-danger'}`}>
                            <span className="mr-1">{trendUp ? '↑' : '↓'}</span>
                            {trend}
                        </div>
                    )}
                </div>

                <div className="w-10 h-10 rounded-lg bg-primary-50 text-xl flex items-center justify-center text-primary-600 shadow-sm group-hover:bg-primary-600 group-hover:text-white transition-all duration-300">
                    {icon}
                </div>
            </div>
        </div>
    );
};
