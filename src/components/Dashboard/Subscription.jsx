import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CreditCard,
    Check,
    Star,
    X,
    Crown,
    Sparkles,
    Shield,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function Subscription() {
    const { state } = useApp();
    const [showModal, setShowModal] = useState(false);
    const plan = state.subscription.currentPlan;
    const plans = state.subscription.plans;

    const planIcons = {
        Basic: Shield,
        Standard: Star,
        Premium: Crown,
    };

    const planColors = {
        Basic: {
            gradient: 'from-gray-400 to-gray-500',
            bg: 'bg-gray-50',
            border: 'border-gray-200',
            badge: 'bg-gray-100 text-gray-700',
        },
        Standard: {
            gradient: 'from-blue-500 to-indigo-600',
            bg: 'bg-blue-50',
            border: 'border-blue-200',
            badge: 'bg-blue-100 text-blue-700',
        },
        Premium: {
            gradient: 'from-amber-500 to-orange-600',
            bg: 'bg-amber-50',
            border: 'border-amber-200',
            badge: 'bg-amber-100 text-amber-700',
        },
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Current Plan Card */}
            <div className="glass-card p-6 lg:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-blue-400/10 to-indigo-400/10 rounded-bl-[100px]" />
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-200">
                                <Star className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800 font-display">
                                    {plan.name} Plan
                                </h2>
                                <p className="text-gray-500">Active subscription</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-3xl font-bold text-gray-800 font-display">
                                ₹{plan.price}
                            </p>
                            <p className="text-sm text-gray-400">per month</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {plan.features.map((feature, i) => (
                            <div key={i} className="flex items-center gap-3 text-sm text-gray-700">
                                <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                                    <Check className="w-3 h-3 text-green-600" />
                                </div>
                                {feature}
                            </div>
                        ))}
                    </div>

                    <div className="flex gap-3">
                        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
                            <Sparkles className="w-5 h-5" />
                            Compare Plans
                        </button>
                        <button className="btn-secondary">Manage Subscription</button>
                    </div>
                </div>
            </div>

            {/* Coverage Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="glass-card p-6">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Coverage</p>
                    <p className="text-2xl font-bold text-gray-800">
                        ₹{plan.usedCoverage.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-400">
                        of ₹{plan.totalCoverage.toLocaleString()} used
                    </p>
                    <div className="mt-3 w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-blue-400 to-indigo-500"
                            initial={{ width: 0 }}
                            animate={{
                                width: `${(plan.usedCoverage / plan.totalCoverage) * 100}%`,
                            }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                        />
                    </div>
                </div>
                <div className="glass-card p-6">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Consultations</p>
                    <p className="text-2xl font-bold text-gray-800">
                        {plan.totalConsultations - plan.usedConsultations}
                    </p>
                    <p className="text-sm text-gray-400">remaining this month</p>
                </div>
                <div className="glass-card p-6">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Member Since</p>
                    <p className="text-2xl font-bold text-gray-800">Aug 2025</p>
                    <p className="text-sm text-gray-400">Active for 6 months</p>
                </div>
            </div>

            {/* Plan Comparison Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-auto"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="p-6 lg:p-8">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-2xl font-bold text-gray-800 font-display">
                                        Compare Plans
                                    </h2>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                                    >
                                        <X className="w-5 h-5 text-gray-500" />
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {plans.map((p) => {
                                        const Icon = planIcons[p.name] || Shield;
                                        const colors = planColors[p.name] || planColors.Basic;
                                        const isCurrent = p.name === plan.name;

                                        return (
                                            <div
                                                key={p.name}
                                                className={`rounded-2xl border-2 p-6 transition-all relative ${isCurrent
                                                        ? `${colors.border} shadow-lg`
                                                        : 'border-gray-100 hover:border-gray-200'
                                                    }`}
                                            >
                                                {isCurrent && (
                                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${colors.badge}`}>
                                                            CURRENT
                                                        </span>
                                                    </div>
                                                )}

                                                <div className="text-center mb-4">
                                                    <div
                                                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center mx-auto mb-3 shadow-lg`}
                                                    >
                                                        <Icon className="w-7 h-7 text-white" />
                                                    </div>
                                                    <h3 className="text-xl font-bold text-gray-800">
                                                        {p.name}
                                                    </h3>
                                                    <p className="text-3xl font-bold text-gray-800 mt-2">
                                                        ₹{p.price}
                                                        <span className="text-sm font-normal text-gray-400">
                                                            /mo
                                                        </span>
                                                    </p>
                                                </div>

                                                <div className="space-y-3 mb-6">
                                                    <div className="text-center text-sm text-gray-600">
                                                        <span className="font-semibold">{p.consultations}</span> consultations
                                                    </div>
                                                    <div className="text-center text-sm text-gray-600">
                                                        <span className="font-semibold">
                                                            ₹{p.totalCoverage.toLocaleString()}
                                                        </span>{' '}
                                                        coverage
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    {p.features.map((f, i) => (
                                                        <div
                                                            key={i}
                                                            className="flex items-start gap-2 text-sm text-gray-600"
                                                        >
                                                            <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                                            {f}
                                                        </div>
                                                    ))}
                                                </div>

                                                <button
                                                    className={`w-full mt-6 py-3 rounded-xl font-semibold transition-all ${isCurrent
                                                            ? 'bg-gray-100 text-gray-500 cursor-default'
                                                            : `bg-gradient-to-r ${colors.gradient} text-white hover:shadow-lg`
                                                        }`}
                                                    disabled={isCurrent}
                                                >
                                                    {isCurrent ? 'Current Plan' : `Upgrade to ${p.name}`}
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
