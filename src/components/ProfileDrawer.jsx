import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    User,
    Heart,
    CreditCard,
    Shield,
    Edit3,
    Check,
    Lock,
    LogOut,
    Download,
    Camera,
    Droplets,
    Activity,
    AlertCircle,
    Calendar,
    Mail,
    Phone,
    ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProfileDrawer({ isOpen, onClose }) {
    const { state } = useApp();
    const { user, subscription, medicalRecords, claims } = state;
    const plan = subscription.currentPlan;
    const remainingCoverage = plan.totalCoverage - plan.usedCoverage;
    const coveragePercent = ((plan.usedCoverage / plan.totalCoverage) * 100).toFixed(1);
    const remainingConsultations = plan.totalConsultations - plan.usedConsultations;
    const lastConsultation = medicalRecords[medicalRecords.length - 1];

    const [isEditing, setIsEditing] = useState(false);
    const [editFields, setEditFields] = useState({
        name: user.name,
        email: user.email,
        phone: user.phone,
    });
    const [showToast, setShowToast] = useState(false);
    const [twoFA, setTwoFA] = useState(false);

    const initials = user.name
        .split(' ')
        .map((n) => n[0])
        .join('');

    const handleSave = () => {
        setIsEditing(false);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-sm"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed top-0 right-0 z-[70] w-full sm:w-[400px] h-full overflow-y-auto"
                        style={{
                            background: 'rgba(255, 255, 255, 0.92)',
                            backdropFilter: 'blur(24px)',
                            WebkitBackdropFilter: 'blur(24px)',
                            borderLeft: '1px solid rgba(255, 255, 255, 0.4)',
                            boxShadow: '-20px 0 60px rgba(0, 0, 0, 0.08)',
                        }}
                    >
                        {/* Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-gray-100/80 bg-white/70 backdrop-blur-xl">
                            <h2 className="text-lg font-bold text-gray-800 font-display">Profile</h2>
                            <button
                                onClick={onClose}
                                className="w-8 h-8 rounded-lg bg-gray-100/80 flex items-center justify-center hover:bg-gray-200 transition-colors"
                            >
                                <X className="w-4 h-4 text-gray-500" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Avatar + Name */}
                            <div className="flex flex-col items-center text-center">
                                <div className="relative group">
                                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold font-display shadow-xl shadow-blue-200/50">
                                        {initials}
                                    </div>
                                    <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-md hover:bg-gray-50 transition-all opacity-0 group-hover:opacity-100">
                                        <Camera className="w-3.5 h-3.5 text-gray-500" />
                                    </button>
                                </div>
                                <h3 className="mt-4 text-xl font-bold text-gray-800 font-display">{user.name}</h3>
                                <p className="text-sm text-gray-500">Member since {new Date(user.memberSince).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
                                <span className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 gap-1">
                                    <CreditCard className="w-3 h-3" /> {plan.name} Plan
                                </span>
                            </div>

                            {/* Basic Information */}
                            <div className="space-y-1">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                                        <User className="w-4 h-4 text-blue-500" /> Basic Information
                                    </h4>
                                    {!isEditing ? (
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 font-medium transition-colors"
                                        >
                                            <Edit3 className="w-3 h-3" /> Edit
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleSave}
                                            className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 font-medium transition-colors"
                                        >
                                            <Check className="w-3 h-3" /> Save
                                        </button>
                                    )}
                                </div>
                                <div className="bg-white/60 rounded-2xl border border-gray-100 divide-y divide-gray-50">
                                    <InfoRow icon={User} label="Full Name" value={editFields.name} editable={isEditing} onChange={(v) => setEditFields({ ...editFields, name: v })} />
                                    <InfoRow icon={Calendar} label="Age" value={`${user.age} years`} />
                                    <InfoRow icon={User} label="Gender" value={user.gender || 'Male'} />
                                    <InfoRow icon={Phone} label="Phone" value={editFields.phone} editable={isEditing} onChange={(v) => setEditFields({ ...editFields, phone: v })} />
                                    <InfoRow icon={Mail} label="Email" value={editFields.email} editable={isEditing} onChange={(v) => setEditFields({ ...editFields, email: v })} />
                                </div>
                            </div>

                            {/* Health Information */}
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2 mb-3">
                                    <Heart className="w-4 h-4 text-rose-500" /> Health Information
                                </h4>
                                <div className="bg-white/60 rounded-2xl border border-gray-100 divide-y divide-gray-50">
                                    <InfoRow icon={Droplets} label="Blood Group" value={user.bloodGroup} />
                                    <InfoRow icon={Activity} label="Conditions" value={user.healthConditions.join(', ') || 'None'} />
                                    <InfoRow icon={AlertCircle} label="Allergies" value={user.allergies?.join(', ') || 'None'} />
                                    <InfoRow icon={Calendar} label="Last Consultation" value={lastConsultation ? new Date(lastConsultation.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'} />
                                </div>
                            </div>

                            {/* Subscription Details */}
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2 mb-3">
                                    <CreditCard className="w-4 h-4 text-indigo-500" /> Subscription Details
                                </h4>
                                <div className="bg-white/60 rounded-2xl border border-gray-100 p-4 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-500">Active Plan</span>
                                        <span className="text-sm font-bold text-gray-800">{plan.name} — ₹{plan.price}/mo</span>
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-xs text-gray-500">Coverage Used</span>
                                            <span className="text-xs font-semibold text-gray-700">
                                                ₹{plan.usedCoverage.toLocaleString()} / ₹{plan.totalCoverage.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="w-full h-2.5 rounded-full bg-gray-100 overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${coveragePercent}%` }}
                                                transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                                                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-indigo-500"
                                            />
                                        </div>
                                        <p className="text-[11px] text-gray-400 mt-1">
                                            ₹{remainingCoverage.toLocaleString()} remaining
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-500">Consultations Left</span>
                                        <span className="text-sm font-bold text-gray-800">{remainingConsultations} of {plan.totalConsultations}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Security Section */}
                            <div className="space-y-1">
                                <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2 mb-3">
                                    <Shield className="w-4 h-4 text-emerald-500" /> Security
                                </h4>
                                <div className="bg-white/60 rounded-2xl border border-gray-100 divide-y divide-gray-50">
                                    <button className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50/50 transition-colors rounded-t-2xl">
                                        <div className="flex items-center gap-3">
                                            <Lock className="w-4 h-4 text-gray-400" />
                                            <span className="text-sm text-gray-700">Change Password</span>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-gray-300" />
                                    </button>
                                    <div className="flex items-center justify-between px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <Shield className="w-4 h-4 text-gray-400" />
                                            <span className="text-sm text-gray-700">Two-Factor Auth</span>
                                        </div>
                                        <button
                                            onClick={() => setTwoFA(!twoFA)}
                                            className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${twoFA ? 'bg-green-400' : 'bg-gray-200'}`}
                                        >
                                            <motion.div
                                                animate={{ x: twoFA ? 20 : 2 }}
                                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                                className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                                            />
                                        </button>
                                    </div>
                                    <button className="w-full flex items-center justify-between px-4 py-3 hover:bg-red-50/50 transition-colors rounded-b-2xl group">
                                        <div className="flex items-center gap-3">
                                            <LogOut className="w-4 h-4 text-red-400" />
                                            <span className="text-sm text-red-500 group-hover:text-red-600">Logout</span>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-red-300" />
                                    </button>
                                </div>
                            </div>

                            {/* Download Medical Summary */}
                            <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-blue-200 text-blue-500 hover:bg-blue-50/50 hover:border-blue-300 transition-all text-sm font-medium">
                                <Download className="w-4 h-4" />
                                Download Medical Summary
                            </button>

                            <div className="h-4" />
                        </div>
                    </motion.div>

                    {/* Toast */}
                    <AnimatePresence>
                        {showToast && (
                            <motion.div
                                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 20, scale: 0.9 }}
                                className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 px-5 py-3 rounded-2xl bg-green-500 text-white text-sm font-medium shadow-xl shadow-green-300/40"
                            >
                                <Check className="w-4 h-4" />
                                Profile updated successfully
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}
        </AnimatePresence>
    );
}

function InfoRow({ icon: Icon, label, value, editable, onChange }) {
    return (
        <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">{label}</span>
            </div>
            {editable ? (
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="text-sm font-medium text-gray-800 text-right bg-blue-50 border border-blue-200 rounded-lg px-2 py-1 w-40 focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all"
                />
            ) : (
                <span className="text-sm font-medium text-gray-800">{value}</span>
            )}
        </div>
    );
}
