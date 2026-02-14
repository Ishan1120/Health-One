import React from 'react';
import { motion } from 'framer-motion';
import {
    BarChart3,
    TrendingUp,
    Shield,
    AlertTriangle,
    PieChart,
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart as RPieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
} from 'recharts';
import { useApp } from '../../context/AppContext';

const COLORS = ['#4CAF50', '#FF9800', '#F44336', '#1E88E5'];

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Analytics() {
    const { state } = useApp();
    const claims = state.claims;

    const totalClaims = claims.length;
    const avgRisk = claims.length
        ? Math.round(claims.reduce((sum, c) => sum + c.riskScore, 0) / claims.length)
        : 0;
    const coverageUsed = (
        (state.subscription.currentPlan.usedCoverage /
            state.subscription.currentPlan.totalCoverage) *
        100
    ).toFixed(1);
    const anomalies = claims.filter((c) => c.riskScore >= 50).length;

    // Chart data
    const claimBarData = claims.map((c) => ({
        name: c.diagnosis,
        cost: c.cost,
        benchmark: c.benchmark,
    }));

    const riskPieData = [
        { name: 'Low Risk', value: claims.filter((c) => c.riskScore < 30).length },
        { name: 'Medium Risk', value: claims.filter((c) => c.riskScore >= 30 && c.riskScore < 60).length },
        { name: 'High Risk', value: claims.filter((c) => c.riskScore >= 60).length },
    ].filter((d) => d.value > 0);

    const trendData = claims.map((c, i) => ({
        claim: `Claim ${i + 1}`,
        score: c.riskScore,
    }));

    const statCards = [
        {
            title: 'Total Claims',
            value: totalClaims,
            icon: BarChart3,
            gradient: 'from-blue-500 to-indigo-600',
            bg: 'bg-blue-50',
            color: 'text-blue-600',
        },
        {
            title: 'Avg Risk Score',
            value: `${avgRisk}%`,
            icon: TrendingUp,
            gradient: avgRisk < 30 ? 'from-green-500 to-emerald-600' : avgRisk < 60 ? 'from-yellow-500 to-orange-500' : 'from-red-500 to-red-600',
            bg: avgRisk < 30 ? 'bg-green-50' : avgRisk < 60 ? 'bg-yellow-50' : 'bg-red-50',
            color: avgRisk < 30 ? 'text-green-600' : avgRisk < 60 ? 'text-yellow-600' : 'text-red-600',
        },
        {
            title: 'Coverage Used',
            value: `${coverageUsed}%`,
            icon: Shield,
            gradient: 'from-emerald-500 to-teal-600',
            bg: 'bg-emerald-50',
            color: 'text-emerald-600',
        },
        {
            title: 'AI Anomalies',
            value: anomalies,
            icon: AlertTriangle,
            gradient: 'from-orange-500 to-red-500',
            bg: 'bg-orange-50',
            color: 'text-orange-600',
        },
    ];

    return (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <motion.div
                            key={card.title}
                            variants={item}
                            className="glass-card p-6 relative overflow-hidden"
                        >
                            <div className={`absolute -top-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br ${card.gradient} opacity-10`} />
                            <div className="flex items-center gap-3 mb-3">
                                <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                                    <Icon className={`w-5 h-5 ${card.color}`} />
                                </div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    {card.title}
                                </p>
                            </div>
                            <p className="text-3xl font-bold text-gray-800 font-display">{card.value}</p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Claims Cost vs Benchmark */}
                <motion.div variants={item} className="glass-card p-6">
                    <h3 className="text-lg font-bold text-gray-800 font-display mb-4">
                        Cost vs Benchmark
                    </h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={claimBarData} barGap={4}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                }}
                            />
                            <Bar dataKey="cost" fill="#1E88E5" radius={[6, 6, 0, 0]} name="Actual Cost" />
                            <Bar dataKey="benchmark" fill="#E3F2FD" radius={[6, 6, 0, 0]} name="Benchmark" />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Risk Distribution */}
                <motion.div variants={item} className="glass-card p-6">
                    <h3 className="text-lg font-bold text-gray-800 font-display mb-4">
                        Risk Distribution
                    </h3>
                    <ResponsiveContainer width="100%" height={280}>
                        <RPieChart>
                            <Pie
                                data={riskPieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {riskPieData.map((entry, index) => (
                                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                }}
                            />
                        </RPieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-4 mt-2">
                        {riskPieData.map((entry, index) => (
                            <div key={entry.name} className="flex items-center gap-2">
                                <div
                                    className="w-3 h-3 rounded-full"
                                    style={{ backgroundColor: COLORS[index] }}
                                />
                                <span className="text-xs text-gray-600">
                                    {entry.name} ({entry.value})
                                </span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Risk Trend */}
                <motion.div variants={item} className="glass-card p-6 lg:col-span-2">
                    <h3 className="text-lg font-bold text-gray-800 font-display mb-4">
                        Risk Score Trend
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <AreaChart data={trendData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="claim" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                }}
                            />
                            <defs>
                                <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#1E88E5" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#1E88E5" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area
                                type="monotone"
                                dataKey="score"
                                stroke="#1E88E5"
                                strokeWidth={3}
                                fill="url(#riskGradient)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>
        </motion.div>
    );
}
