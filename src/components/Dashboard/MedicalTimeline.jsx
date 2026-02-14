import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Thermometer,
    Activity,
    Scissors,
    ChevronDown,
    ChevronUp,
    FileText,
    IndianRupee,
    Stethoscope,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const iconMap = {
    thermometer: Thermometer,
    activity: Activity,
    scissors: Scissors,
    default: Stethoscope,
};

const typeColors = {
    General: 'bg-blue-500',
    Specialist: 'bg-violet-500',
    Surgical: 'bg-red-500',
};

export default function MedicalTimeline() {
    const { state } = useApp();
    const [expandedId, setExpandedId] = useState(null);

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-card p-6 lg:p-8"
        >
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-xl font-bold text-gray-800 font-display">Medical Records</h2>
                    <p className="text-sm text-gray-500 mt-1">{state.medicalRecords.length} records found</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-500" />
                </div>
            </div>

            <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-200 via-blue-300 to-blue-400 rounded-full" />

                <div className="space-y-4">
                    {state.medicalRecords.map((record, index) => {
                        const Icon = iconMap[record.icon] || iconMap.default;
                        const isExpanded = expandedId === record.id;
                        const dotColor = typeColors[record.type] || 'bg-blue-500';

                        return (
                            <motion.div
                                key={record.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1, duration: 0.4 }}
                                className="relative pl-16"
                            >
                                {/* Timeline dot */}
                                <div className={`absolute left-4 top-5 w-5 h-5 rounded-full ${dotColor} border-4 border-white shadow-md z-10`} />

                                {/* Card */}
                                <div
                                    className={`bg-white/60 backdrop-blur-sm rounded-2xl border transition-all duration-300 cursor-pointer ${isExpanded
                                            ? 'border-blue-200 shadow-lg shadow-blue-100/50'
                                            : 'border-gray-100 hover:border-blue-100 hover:shadow-md'
                                        }`}
                                    onClick={() => toggleExpand(record.id)}
                                >
                                    <div className="p-5">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${record.type === 'Surgical' ? 'from-red-100 to-red-50' :
                                                        record.type === 'Specialist' ? 'from-violet-100 to-violet-50' :
                                                            'from-blue-100 to-blue-50'
                                                    } flex items-center justify-center`}>
                                                    <Icon className={`w-5 h-5 ${record.type === 'Surgical' ? 'text-red-500' :
                                                            record.type === 'Specialist' ? 'text-violet-500' :
                                                                'text-blue-500'
                                                        }`} />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-800">{record.title}</h3>
                                                    <p className="text-xs text-gray-400">{record.date} · {record.doctor}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`badge ${record.type === 'Surgical' ? 'bg-red-50 text-red-600' :
                                                        record.type === 'Specialist' ? 'bg-violet-50 text-violet-600' :
                                                            'bg-blue-50 text-blue-600'
                                                    }`}>
                                                    {record.type}
                                                </span>
                                                {isExpanded ? (
                                                    <ChevronUp className="w-5 h-5 text-gray-400" />
                                                ) : (
                                                    <ChevronDown className="w-5 h-5 text-gray-400" />
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <AnimatePresence>
                                        {isExpanded && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-5 pb-5 border-t border-gray-100">
                                                    <div className="pt-4 space-y-3">
                                                        <div>
                                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Diagnosis</p>
                                                            <p className="text-sm text-gray-700">{record.diagnosis}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Prescription</p>
                                                            <div className="flex flex-wrap gap-2">
                                                                {record.prescription.map((med, i) => (
                                                                    <span key={i} className="px-3 py-1 bg-blue-50 text-blue-600 text-xs rounded-full font-medium">
                                                                        {med}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2 pt-2">
                                                            <IndianRupee className="w-4 h-4 text-emerald-500" />
                                                            <span className="text-lg font-bold text-gray-800">
                                                                ₹{record.treatmentCost.toLocaleString()}
                                                            </span>
                                                            <span className="text-xs text-gray-400">Treatment Cost</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </motion.div>
    );
}
