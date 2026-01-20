import React from 'react';

interface FeatureCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    delay?: number;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ title, description, icon, delay = 0 }) => {
    const style = { animationDelay: `${delay}ms` } as React.CSSProperties;

    return (
        <div
            className="glass-panel p-8 rounded-2xl group hover:border-primary-200 transition-all duration-300 hover:shadow-2xl hover:shadow-primary-900/5 animate-fade-in"
            style={style}
        >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-50 to-white border border-primary-100 flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary-500/20 transition-all duration-300 text-primary-600">
                {icon}
            </div>

            <h3 className="text-xl font-bold text-secondary-900 mb-3 group-hover:text-primary-700 transition-colors">
                {title}
            </h3>

            <p className="text-secondary-500 leading-relaxed group-hover:text-secondary-600">
                {description}
            </p>
        </div>
    );
};
