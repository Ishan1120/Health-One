import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Stethoscope,
    Brain,
    FileCheck,
    ChevronRight,
    Sparkles,
    AlertCircle,
    CheckCircle2,
    Loader2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { symptomsList, diagnosisMap } from '../../data/mockData';

const steps = ['Select Symptoms', 'AI Diagnosis', 'Prescription'];

export default function Consultation() {
    const { state, dispatch } = useApp();
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedSymptoms, setSelectedSymptoms] = useState([]);
    const [diagnosisResult, setDiagnosisResult] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const toggleSymptom = (symptom) => {
        setSelectedSymptoms((prev) =>
            prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
        );
    };

    const handleAnalyze = () => {
        if (selectedSymptoms.length === 0) return;
        setIsAnalyzing(true);
        setTimeout(() => {
            const primary = selectedSymptoms[0];
            const result = diagnosisMap[primary] || diagnosisMap['Fever & Chills'];
            setDiagnosisResult(result);
            setIsAnalyzing(false);
            setCurrentStep(1);
        }, 2000);
    };

    const handleGeneratePrescription = () => {
        if (!diagnosisResult) return;
        setIsGenerating(true);
        setTimeout(() => {
            dispatch({
                type: 'ADD_CONSULTATION',
                payload: {
                    title: `${diagnosisResult.diagnosis} Consultation`,
                    doctor: 'Dr. AI Assistant',
                    type: diagnosisResult.cost > 3000 ? 'Specialist' : 'General',
                    diagnosis: diagnosisResult.detail,
                    prescription: diagnosisResult.medicines,
                    treatmentCost: diagnosisResult.cost,
                    icon: 'stethoscope',
                },
            });
            setIsGenerating(false);
            setCurrentStep(2);
        }, 1500);
    };

    const handleReset = () => {
        setCurrentStep(0);
        setSelectedSymptoms([]);
        setDiagnosisResult(null);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            {/* Step Indicator */}
            <div className="glass-card p-6 mb-6">
                <div className="flex items-center justify-between">
                    {steps.map((step, index) => (
                        <React.Fragment key={step}>
                            <div className="flex items-center gap-3">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 ${index <= currentStep
                                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-200'
                                            : 'bg-gray-100 text-gray-400'
                                        }`}
                                >
                                    {index < currentStep ? (
                                        <CheckCircle2 className="w-5 h-5" />
                                    ) : (
                                        index + 1
                                    )}
                                </div>
                                <span
                                    className={`text-sm font-medium hidden sm:inline ${index <= currentStep ? 'text-gray-800' : 'text-gray-400'
                                        }`}
                                >
                                    {step}
                                </span>
                            </div>
                            {index < steps.length - 1 && (
                                <div
                                    className={`flex-1 h-1 mx-4 rounded-full transition-all duration-500 ${index < currentStep
                                            ? 'bg-gradient-to-r from-blue-400 to-cyan-400'
                                            : 'bg-gray-100'
                                        }`}
                                />
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {/* Step 1: Select Symptoms */}
                {currentStep === 0 && (
                    <motion.div
                        key="symptoms"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="glass-card p-6 lg:p-8"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                                <Stethoscope className="w-6 h-6 text-blue-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800 font-display">
                                    New Consultation
                                </h2>
                                <p className="text-sm text-gray-500">Select your symptoms below</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
                            {symptomsList.map((symptom) => {
                                const isSelected = selectedSymptoms.includes(symptom);
                                return (
                                    <button
                                        key={symptom}
                                        onClick={() => toggleSymptom(symptom)}
                                        className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 border-2 ${isSelected
                                                ? 'border-blue-400 bg-blue-50 text-blue-700 shadow-md shadow-blue-100'
                                                : 'border-gray-100 bg-white/50 text-gray-600 hover:border-blue-200 hover:bg-blue-50/50'
                                            }`}
                                    >
                                        {symptom}
                                    </button>
                                );
                            })}
                        </div>

                        {selectedSymptoms.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-4"
                            >
                                <button
                                    onClick={handleAnalyze}
                                    disabled={isAnalyzing}
                                    className="btn-primary flex items-center gap-2"
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Analyzing...
                                        </>
                                    ) : (
                                        <>
                                            <Brain className="w-5 h-5" />
                                            AI Diagnosis
                                            <ChevronRight className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                                <p className="text-sm text-gray-400">
                                    {selectedSymptoms.length} symptom{selectedSymptoms.length > 1 ? 's' : ''} selected
                                </p>
                            </motion.div>
                        )}
                    </motion.div>
                )}

                {/* Step 2: AI Diagnosis */}
                {currentStep === 1 && diagnosisResult && (
                    <motion.div
                        key="diagnosis"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="glass-card p-6 lg:p-8"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center">
                                <Brain className="w-6 h-6 text-violet-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800 font-display">AI Diagnosis</h2>
                                <p className="text-sm text-gray-500">Based on your reported symptoms</p>
                            </div>
                            <Sparkles className="w-5 h-5 text-yellow-500 ml-auto" />
                        </div>

                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 mb-6 border border-blue-100">
                            <div className="flex items-start gap-4">
                                <AlertCircle className="w-6 h-6 text-blue-500 mt-0.5" />
                                <div>
                                    <h3 className="font-bold text-gray-800 text-lg">{diagnosisResult.diagnosis}</h3>
                                    <p className="text-gray-600 mt-1">{diagnosisResult.detail}</p>
                                    <div className="mt-4 flex items-center gap-2">
                                        <span className="text-2xl font-bold text-gray-800">
                                            ₹{diagnosisResult.cost.toLocaleString()}
                                        </span>
                                        <span className="text-sm text-gray-500">Estimated treatment cost</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mb-6">
                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                Recommended Medicines
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {diagnosisResult.medicines.map((med, i) => (
                                    <span
                                        key={i}
                                        className="px-4 py-2 bg-white/70 border border-gray-100 rounded-xl text-sm font-medium text-gray-700"
                                    >
                                        💊 {med}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleGeneratePrescription}
                            disabled={isGenerating}
                            className="btn-primary flex items-center gap-2"
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Generating Prescription...
                                </>
                            ) : (
                                <>
                                    <FileCheck className="w-5 h-5" />
                                    Generate Digital Prescription
                                    <ChevronRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </motion.div>
                )}

                {/* Step 3: Prescription Generated */}
                {currentStep === 2 && state.currentPrescription && (
                    <motion.div
                        key="prescription"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card p-6 lg:p-8"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
                                <CheckCircle2 className="w-6 h-6 text-green-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800 font-display">
                                    Prescription Generated
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Added to your medical records
                                </p>
                            </div>
                        </div>

                        {/* Prescription Card */}
                        <div className="bg-white rounded-2xl border-2 border-blue-100 p-6 mb-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-[80px] -z-0" />
                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-800">Digital Prescription</h3>
                                        <p className="text-xs text-gray-400">
                                            Ref: {state.currentPrescription.id} · {state.currentPrescription.generatedAt}
                                        </p>
                                    </div>
                                    <div className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                                        VERIFIED
                                    </div>
                                </div>

                                <div className="border-t border-dashed border-gray-200 pt-4 mt-4">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-400 text-xs mb-1">Patient</p>
                                            <p className="font-semibold text-gray-700">{state.user.name}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-400 text-xs mb-1">Doctor</p>
                                            <p className="font-semibold text-gray-700">{state.currentPrescription.doctor}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-400 text-xs mb-1">Diagnosis</p>
                                            <p className="font-semibold text-gray-700">{state.currentPrescription.diagnosis}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-400 text-xs mb-1">Cost</p>
                                            <p className="font-semibold text-gray-700">
                                                ₹{state.currentPrescription.treatmentCost.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <p className="text-gray-400 text-xs mb-2">Prescribed Medicines</p>
                                        <div className="space-y-2">
                                            {state.currentPrescription.prescription.map((med, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded-lg"
                                                >
                                                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs flex items-center justify-center font-bold">
                                                        {i + 1}
                                                    </span>
                                                    {med}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => dispatch({ type: 'SET_SECTION', payload: 'pharmacy' })}
                                className="btn-primary flex items-center gap-2"
                            >
                                Order Medicines
                                <ChevronRight className="w-4 h-4" />
                            </button>
                            <button onClick={handleReset} className="btn-secondary">
                                New Consultation
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
