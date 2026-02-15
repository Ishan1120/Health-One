import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    ClipboardList,
    Stethoscope,
    Pill,
    ShieldCheck,
    BarChart3,
    CreditCard,
    Heart,
    X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'records', label: 'Medical Records', icon: ClipboardList },
    { id: 'consultation', label: 'Consultation', icon: Stethoscope },
    { id: 'pharmacy', label: 'Pharmacy', icon: Pill },
    { id: 'claims', label: 'Insurance Claims', icon: ShieldCheck },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
];

function SidebarContent({ onNavClick }) {
    const { state, dispatch } = useApp();

    const handleNav = (id) => {
        dispatch({ type: 'SET_SECTION', payload: id });
        if (onNavClick) onNavClick();
    };

    return (
        <>
            {/* Logo */}
            <div className="flex items-center gap-3 px-4 mb-10">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" fill="white" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-white font-display tracking-tight">Health+</h1>
                    <p className="text-xs text-white/50">AI Healthcare Platform</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 flex flex-col gap-1">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = state.activeSection === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => handleNav(item.id)}
                            className={`nav-item ${isActive ? 'active' : ''}`}
                        >
                            <Icon className="w-5 h-5" />
                            <span className="text-sm font-medium">{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            {/* User Card */}
            <div className="mt-auto pt-6 border-t border-white/10">
                <div className="flex items-center gap-3 px-4">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm">
                        RS
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-white">{state.user.name}</p>
                        <p className="text-xs text-white/50">Standard Plan</p>
                    </div>
                </div>
            </div>
        </>
    );
}

export default function Sidebar() {
    const { state, dispatch } = useApp();

    return (
        <>
            {/* Desktop Sidebar – always visible on lg+ */}
            <aside className="sidebar-glass fixed left-0 top-0 bottom-0 w-72 z-40 hidden lg:flex flex-col py-6 px-4">
                <SidebarContent />
            </aside>

            {/* Mobile/Tablet Sidebar – overlay */}
            <AnimatePresence>
                {state.sidebarOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => dispatch({ type: 'SET_SIDEBAR', payload: false })}
                            className="fixed inset-0 z-[45] bg-black/40 backdrop-blur-sm lg:hidden"
                        />

                        {/* Sidebar Panel */}
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                            className="sidebar-glass fixed left-0 top-0 bottom-0 w-72 z-[50] flex flex-col py-6 px-4 lg:hidden"
                        >
                            {/* Close button */}
                            <button
                                onClick={() => dispatch({ type: 'SET_SIDEBAR', payload: false })}
                                className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                            >
                                <X className="w-4 h-4 text-white" />
                            </button>

                            <SidebarContent
                                onNavClick={() => dispatch({ type: 'SET_SIDEBAR', payload: false })}
                            />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
