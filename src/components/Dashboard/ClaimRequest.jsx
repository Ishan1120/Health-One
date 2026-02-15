import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShieldCheck,
    Brain,
    FileSearch,
    CheckCircle2,
    Clock,
    XCircle,
    Loader2,
    AlertTriangle,
    ChevronRight,
    Sparkles,
    TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateRiskScore } from '../../utils/riskEngine';
import { costBenchmarks } from '../../data/mockData';

export default function ClaimRequest() {
    const { state, dispatch } = useApp();
    const [showValidation, setShowValidation] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [riskResult, setRiskResult] = useState(null);
    const [claimStepIndex, setClaimStepIndex] = useState(-1);

    const claimSteps = [
        { label: 'Submitted', icon: FileSearch, desc: 'Claim details submitted' },
        { label: 'AI Assessment', icon: Brain, desc: 'AI risk validation running' },
        { label: 'Under Review', icon: Clock, desc: 'Manual review in progress' },
        { label: 'Approved', icon: CheckCircle2, desc: 'Claim approved' },
    ];

    // Auto-advance claim steps
    useEffect(() => {
        if (claimStepIndex < 0 || claimStepIndex >= claimSteps.length - 1) return;
        const delay = claimStepIndex === 1 ? 3000 : 2500;
        const timer = setTimeout(() => {
            setClaimStepIndex((prev) => prev + 1);
        }, delay);
        return () => clearTimeout(timer);
    }, [claimStepIndex]);

    // Get the latest prescription or most recent medical record for claim
    const claimableRecord =
        state.currentPrescription ||
        state.medicalRecords.find((r) => !state.claims.some((c) => c.recordId === r.id));

    const handleSubmitClaim = () => {
        if (!claimableRecord) return;
        setIsProcessing(true);

        setTimeout(() => {
            // Run AI Validation
            const diagnosis =
                claimableRecord.title?.replace(' Consultation', '') || 'General Checkup';
            const diagnosisKey = Object.keys(
                costBenchmarks
            ).find((k) => diagnosis.toLowerCase().includes(k.toLowerCase())) || diagnosis;

            const result = calculateRiskScore({
                diagnosis: diagnosisKey,
                cost: claimableRecord.treatmentCost,
                claimHistory: state.claims,
                medicalHistory: state.user.healthConditions,
            });

            setRiskResult(result);

            dispatch({
                type: 'SUBMIT_CLAIM',
                payload: {
                    recordId: claimableRecord.id,
                    diagnosis: diagnosisKey,
                    cost: claimableRecord.treatmentCost,
                    benchmark: result.benchmark,
                    riskScore: result.score,
                    riskLabel: result.label,
                    explanation: result.explanation,
                },
            });

            setIsProcessing(false);
            setShowValidation(true);
            setClaimStepIndex(0);

            // Start step animation
            setTimeout(() => setClaimStepIndex(1), 1500);
        }, 2000);
    };

    // No records to claim
    if (!claimableRecord && !showValidation) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-8 text-center"
            >
                <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck className="w-10 h-10 text-blue-300" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 font-display mb-2">
                    No Pending Claims
                </h2>
                <p className="text-gray-500 mb-6">
                    Book a consultation first to create a claimable record.
                </p>
                <button
                    onClick={() => dispatch({ type: 'SET_SECTION', payload: 'consultation' })}
                    className="btn-primary"
                >
                    Book Consultation
                </button>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Claim Summary */}
            {!showValidation && claimableRecord && (
                <div className="glass-card p-6 lg:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
                            <ShieldCheck className="w-6 h-6 text-indigo-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 font-display">
                                Submit Insurance Claim
                            </h2>
                            <p className="text-sm text-gray-500">Auto-populated from your records</p>
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-6 mb-6 border border-indigo-100">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <p className="text-xs text-gray-400 mb-1">Diagnosis</p>
                                <p className="font-semibold text-gray-800">{claimableRecord.title}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 mb-1">Treatment Cost</p>
                                <p className="font-semibold text-gray-800">
                                    ₹{claimableRecord.treatmentCost?.toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 mb-1">Medical History</p>
                                <p className="font-semibold text-gray-800">
                                    {state.user.healthConditions.join(', ') || 'None'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 mb-1">Coverage</p>
                                <p className="font-semibold text-gray-800">
                                    ₹{state.subscription.currentPlan.totalCoverage.toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSubmitClaim}
                        disabled={isProcessing}
                        className="btn-primary flex items-center gap-2"
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Processing Claim...
                            </>
                        ) : (
                            <>
                                <ShieldCheck className="w-5 h-5" />
                                Claim Insurance
                                <ChevronRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </div>
            )}

            {/* AI Validation Result */}
            {showValidation && riskResult && (
                <>
                    {/* Risk Gauge */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="glass-card p-6 lg:p-8"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center">
                                <Brain className="w-6 h-6 text-violet-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800 font-display">
                                    AI Claim Validation
                                </h2>
                                <p className="text-sm text-gray-500">Fraud risk assessment result</p>
                            </div>
                            <Sparkles className="w-5 h-5 text-yellow-500 ml-auto" />
                        </div>

                        <div className="flex flex-col lg:flex-row items-center gap-8">
                            {/* Gauge */}
                            <div className="relative w-48 h-48 flex-shrink-0">
                                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                                    <circle
                                        cx="60"
                                        cy="60"
                                        r="50"
                                        fill="none"
                                        stroke="#f3f4f6"
                                        strokeWidth="10"
                                    />
                                    <motion.circle
                                        cx="60"
                                        cy="60"
                                        r="50"
                                        fill="none"
                                        stroke={
                                            riskResult.score < 30
                                                ? '#4CAF50'
                                                : riskResult.score < 60
                                                    ? '#FF9800'
                                                    : '#F44336'
                                        }
                                        strokeWidth="10"
                                        strokeLinecap="round"
                                        strokeDasharray={314}
                                        initial={{ strokeDashoffset: 314 }}
                                        animate={{
                                            strokeDashoffset:
                                                314 - (314 * riskResult.score) / 100,
                                        }}
                                        transition={{ duration: 1.5, ease: 'easeOut' }}
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <motion.span
                                        className="text-4xl font-bold text-gray-800 font-display"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                    >
                                        {riskResult.score}%
                                    </motion.span>
                                    <span
                                        className={`text-sm font-semibold px-3 py-0.5 rounded-full mt-1 ${riskResult.score < 30
                                            ? 'bg-green-100 text-green-700'
                                            : riskResult.score < 60
                                                ? 'bg-yellow-100 text-yellow-700'
                                                : 'bg-red-100 text-red-700'
                                            }`}
                                    >
                                        {riskResult.label}
                                    </span>
                                </div>
                            </div>

                            {/* Factors */}
                            <div className="flex-1 space-y-4 w-full">
                                {riskResult.factors.map((factor, i) => (
                                    <motion.div
                                        key={factor.name}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.3 + i * 0.15 }}
                                        className="bg-white/60 rounded-xl p-4 border border-gray-100"
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-sm font-semibold text-gray-700">
                                                {factor.name}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-400">
                                                    Weight: {factor.weight}
                                                </span>
                                                <span
                                                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${parseInt(factor.score) < 30
                                                        ? 'bg-green-100 text-green-600'
                                                        : parseInt(factor.score) < 60
                                                            ? 'bg-yellow-100 text-yellow-600'
                                                            : 'bg-red-100 text-red-600'
                                                        }`}
                                                >
                                                    {factor.score}/100
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-500">{factor.detail}</p>
                                    </motion.div>
                                ))}

                                {/* AI Explanation */}
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.8 }}
                                    className={`p-4 rounded-xl border ${riskResult.score < 30
                                        ? 'bg-green-50 border-green-100'
                                        : riskResult.score < 60
                                            ? 'bg-yellow-50 border-yellow-100'
                                            : 'bg-red-50 border-red-100'
                                        }`}
                                >
                                    <div className="flex items-start gap-2">
                                        <AlertTriangle
                                            className={`w-5 h-5 mt-0.5 ${riskResult.score < 30
                                                ? 'text-green-500'
                                                : riskResult.score < 60
                                                    ? 'text-yellow-500'
                                                    : 'text-red-500'
                                                }`}
                                        />
                                        <p className="text-sm text-gray-700">{riskResult.explanation}</p>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Claim Tracker Stepper */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card p-6 lg:p-8"
                    >
                        <h3 className="text-lg font-bold text-gray-800 font-display mb-6">
                            Claim Progress Tracker
                        </h3>
                        <div className="flex items-center justify-between">
                            {claimSteps.map((step, index) => {
                                const Icon = step.icon;
                                const isCompleted = index <= claimStepIndex;
                                const isCurrent = index === claimStepIndex;
                                const isLast = index === claimSteps.length - 1;

                                return (
                                    <React.Fragment key={step.label}>
                                        <div className="flex flex-col items-center gap-2 relative">
                                            <motion.div
                                                animate={
                                                    isCurrent
                                                        ? { scale: [1, 1.05, 1], boxShadow: ['0 0 0 0 rgba(30,136,229,0)', '0 0 0 8px rgba(30,136,229,0.15)', '0 0 0 0 rgba(30,136,229,0)'] }
                                                        : {}
                                                }
                                                transition={{
                                                    repeat: isCurrent ? Infinity : 0,
                                                    duration: 2,
                                                }}
                                                className={`w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all duration-500 ${isCompleted
                                                    ? isLast && isCompleted
                                                        ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-lg shadow-green-200'
                                                        : 'bg-gradient-to-br from-blue-400 to-indigo-500 text-white shadow-lg shadow-blue-200'
                                                    : 'bg-gray-100 text-gray-400'
                                                    }`}
                                            >
                                                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                                            </motion.div>
                                            <span
                                                className={`text-xs font-medium text-center hidden sm:block ${isCompleted ? 'text-gray-800' : 'text-gray-400'
                                                    }`}
                                            >
                                                {step.label}
                                            </span>
                                            <span className="text-[10px] text-gray-400 text-center max-w-[80px] hidden md:block">
                                                {step.desc}
                                            </span>
                                        </div>
                                        {!isLast && (
                                            <motion.div
                                                className="flex-1 h-1 mx-2 rounded-full bg-gray-100 overflow-hidden"
                                            >
                                                <motion.div
                                                    className="h-full bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full"
                                                    initial={{ width: '0%' }}
                                                    animate={{
                                                        width: index < claimStepIndex ? '100%' : '0%',
                                                    }}
                                                    transition={{ duration: 0.5 }}
                                                />
                                            </motion.div>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>
                    </motion.div>

                    {/* Previous Claims */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="glass-card p-6"
                    >
                        <h3 className="text-lg font-bold text-gray-800 font-display mb-4">
                            Claim History
                        </h3>
                        <div className="space-y-3">
                            {state.claims.map((claim) => (
                                <div
                                    key={claim.id}
                                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/50 rounded-xl border border-gray-50 gap-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`w-3 h-3 rounded-full ${claim.riskScore < 30
                                                ? 'bg-green-400'
                                                : claim.riskScore < 60
                                                    ? 'bg-yellow-400'
                                                    : 'bg-red-400'
                                                }`}
                                        />
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">
                                                {claim.diagnosis}
                                            </p>
                                            <p className="text-xs text-gray-400">{claim.submittedDate}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className="text-sm font-bold text-gray-700">
                                            ₹{claim.cost.toLocaleString()}
                                        </span>
                                        <span
                                            className={`badge ${claim.riskScore < 30
                                                ? 'badge-low'
                                                : claim.riskScore < 60
                                                    ? 'badge-medium'
                                                    : 'badge-high'
                                                }`}
                                        >
                                            {claim.riskLabel}
                                        </span>
                                        <span
                                            className={`badge ${claim.status === 'approved'
                                                ? 'bg-green-100 text-green-700'
                                                : claim.status === 'rejected'
                                                    ? 'bg-red-100 text-red-700'
                                                    : 'bg-blue-100 text-blue-700'
                                                }`}
                                        >
                                            {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </>
            )}
        </motion.div>
    );
}
