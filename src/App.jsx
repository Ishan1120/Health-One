// ============================================================
// Health+ – Main Application Component
// Architecture: Single-page app with sidebar navigation
// All sections rendered based on active nav item
// Wrapped in AppProvider context for global state
// ============================================================

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import HealthSummary from './components/Dashboard/HealthSummary';
import MedicalTimeline from './components/Dashboard/MedicalTimeline';
import Consultation from './components/Dashboard/Consultation';
import Pharmacy from './components/Dashboard/Pharmacy';
import ClaimRequest from './components/Dashboard/ClaimRequest';
import Analytics from './components/Dashboard/Analytics';
import Subscription from './components/Dashboard/Subscription';
import Chatbot from './components/Chatbot/Chatbot';

function DashboardContent() {
    const { state } = useApp();

    const renderSection = () => {
        switch (state.activeSection) {
            case 'dashboard':
                return (
                    <div className="space-y-6">
                        <HealthSummary />
                        <div className="grid grid-cols-1 xl:grid-cols-1 gap-6">
                            <MedicalTimeline />
                        </div>
                    </div>
                );
            case 'records':
                return <MedicalTimeline />;
            case 'consultation':
                return <Consultation />;
            case 'pharmacy':
                return <Pharmacy />;
            case 'claims':
                return <ClaimRequest />;
            case 'analytics':
                return <Analytics />;
            case 'subscription':
                return <Subscription />;
            default:
                return (
                    <div className="space-y-6">
                        <HealthSummary />
                        <MedicalTimeline />
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content */}
            <main className="flex-1 ml-0 lg:ml-72 p-4 md:p-6 lg:p-8">
                <Header />
                <div className="max-w-7xl">
                    {renderSection()}
                </div>
            </main>
        </div>
    );
}

export default function App() {
    return (
        <AppProvider>
            <DashboardContent />
            <Chatbot />
        </AppProvider>
    );
}
