import React from 'react';
import {
    LayoutDashboard,
    ClipboardList,
    Stethoscope,
    Pill,
    ShieldCheck,
    BarChart3,
    CreditCard,
    Bell,
    Heart,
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

export default function Sidebar() {
    const { state, dispatch } = useApp();

    return (
        <aside className="sidebar-glass fixed left-0 top-0 bottom-0 w-72 z-40 flex flex-col py-6 px-4">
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
                            onClick={() => dispatch({ type: 'SET_SECTION', payload: item.id })}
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
        </aside>
    );
}
