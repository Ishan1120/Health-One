import React, { useState } from 'react';
import { Bell, Menu } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ProfileDrawer from '../ProfileDrawer';

const sectionTitles = {
    dashboard: 'Dashboard',
    records: 'Medical Records',
    consultation: 'Book Consultation',
    pharmacy: 'Pharmacy',
    claims: 'Insurance Claims',
    analytics: 'Healthcare Analytics',
    subscription: 'Subscription',
};

export default function Header() {
    const { state, dispatch } = useApp();
    const [profileOpen, setProfileOpen] = useState(false);

    const today = new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <>
            <header className="flex items-center justify-between mb-6 md:mb-8 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    {/* Hamburger – visible only on <lg */}
                    <button
                        onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
                        className="lg:hidden w-10 h-10 rounded-xl bg-white/80 backdrop-blur-sm border border-gray-200 flex items-center justify-center hover:bg-white transition-all shadow-sm flex-shrink-0"
                    >
                        <Menu className="w-5 h-5 text-gray-600" />
                    </button>

                    <div className="min-w-0">
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 font-display truncate">
                            {sectionTitles[state.activeSection] || 'Dashboard'}
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1 truncate">
                            Welcome back,{' '}
                            <button
                                onClick={() => setProfileOpen(true)}
                                className="font-semibold text-healthcare-blue hover:text-blue-700 hover:underline underline-offset-2 decoration-blue-300 cursor-pointer transition-all duration-200"
                            >
                                {state.user.name}
                            </button>{' '}
                            <span className="hidden sm:inline">· {today}</span>
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                    <button className="relative w-10 h-10 rounded-xl bg-white/80 backdrop-blur-sm border border-gray-200 flex items-center justify-center hover:bg-white transition-all shadow-sm">
                        <Bell className="w-5 h-5 text-gray-600" />
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold">
                            3
                        </span>
                    </button>
                </div>
            </header>

            <ProfileDrawer isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
        </>
    );
}
