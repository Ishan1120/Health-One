import React from 'react';
import { motion } from 'framer-motion';
import {
    Shield,
    Heart,
    Calendar,
    Activity,
    TrendingUp,
    Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 },
    },
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function AnimatedBar({ percentage, color = 'from-blue-500 to-cyan-400', delay = 0 }) {
    return (
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
                className={`h-full rounded-full bg-gradient-to-r ${color}`}
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1.2, delay, ease: 'easeOut' }}
            />
        </div>
    );
}

export default function HealthSummary() {
    const { state } = useApp();
    const plan = state.subscription.currentPlan;
    const coveragePercent = ((plan.usedCoverage / plan.totalCoverage) * 100).toFixed(1);
    const consultPercent = ((plan.usedConsultations / plan.totalConsultations) * 100).toFixed(0);
    const remainingConsultations = plan.totalConsultations - plan.usedConsultations;

    const cards = [
        {
            title: 'Active Plan',
            value: `${plan.name} – ₹${plan.price}/mo`,
            subtitle: 'Current subscription',
            icon: Shield,
            gradient: 'from-blue-500 to-indigo-600',
            iconBg: 'bg-blue-100',
            iconColor: 'text-blue-600',
        },
        {
            title: 'Coverage Used',
            value: `₹${plan.usedCoverage.toLocaleString()}`,
            subtitle: `of ₹${plan.totalCoverage.toLocaleString()}`,
            icon: TrendingUp,
            gradient: 'from-emerald-500 to-teal-600',
            iconBg: 'bg-emerald-100',
            iconColor: 'text-emerald-600',
            bar: { percent: coveragePercent, color: 'from-emerald-400 to-teal-500' },
        },
        {
            title: 'Consultations',
            value: `${remainingConsultations} left`,
            subtitle: `${plan.usedConsultations} of ${plan.totalConsultations} used`,
            icon: Calendar,
            gradient: 'from-violet-500 to-purple-600',
            iconBg: 'bg-violet-100',
            iconColor: 'text-violet-600',
            bar: { percent: consultPercent, color: 'from-violet-400 to-purple-500' },
        },
        {
            title: 'Health Conditions',
            value: state.user.healthConditions.join(', ') || 'None',
            subtitle: 'Active conditions',
            icon: Activity,
            gradient: 'from-orange-500 to-red-500',
            iconBg: 'bg-orange-100',
            iconColor: 'text-orange-600',
        },
    ];

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5"
        >
            {cards.map((card, index) => {
                const Icon = card.icon;
                return (
                    <motion.div
                        key={card.title}
                        variants={item}
                        className="glass-card p-6 relative overflow-hidden group"
                    >
                        {/* Decorative gradient blob */}
                        <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br ${card.gradient} opacity-10 group-hover:opacity-20 transition-opacity`} />

                        <div className="flex items-start justify-between mb-4">
                            <div className={`w-12 h-12 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                                <Icon className={`w-6 h-6 ${card.iconColor}`} />
                            </div>
                            <Sparkles className="w-4 h-4 text-gray-300" />
                        </div>

                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                            {card.title}
                        </p>
                        <p className="text-xl font-bold text-gray-800 mb-1">{card.value}</p>
                        <p className="text-xs text-gray-400 mb-3">{card.subtitle}</p>

                        {card.bar && (
                            <div className="mt-2">
                                <div className="flex justify-between text-xs text-gray-400 mb-1">
                                    <span>{card.bar.percent}% used</span>
                                </div>
                                <AnimatedBar
                                    percentage={card.bar.percent}
                                    color={card.bar.color}
                                    delay={index * 0.15}
                                />
                            </div>
                        )}
                    </motion.div>
                );
            })}
        </motion.div>
    );
}
