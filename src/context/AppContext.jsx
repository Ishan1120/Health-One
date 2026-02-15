// ============================================================
// App Context – Global State Management
// Architecture: React Context + useReducer
// Manages user data, medical records, claims, prescriptions, pharmacy orders
// ============================================================

import React, { createContext, useContext, useReducer } from 'react';
import {
    userData,
    subscriptionData,
    initialMedicalRecords,
    initialClaims,
} from '../data/mockData';

const AppContext = createContext(null);

const initialState = {
    user: userData,
    subscription: subscriptionData,
    medicalRecords: [...initialMedicalRecords],
    claims: [...initialClaims],
    activeSection: 'dashboard',
    sidebarOpen: false,
    currentPrescription: null,
    pharmacyOrder: null,
    currentClaim: null,
    claimSteps: null,
    notifications: [],
};

function appReducer(state, action) {
    switch (action.type) {
        case 'SET_SECTION':
            return { ...state, activeSection: action.payload, sidebarOpen: false };

        case 'TOGGLE_SIDEBAR':
            return { ...state, sidebarOpen: !state.sidebarOpen };

        case 'SET_SIDEBAR':
            return { ...state, sidebarOpen: action.payload };

        case 'ADD_CONSULTATION': {
            const newRecord = {
                id: `rec_${String(state.medicalRecords.length + 1).padStart(3, '0')}`,
                date: new Date().toISOString().split('T')[0],
                ...action.payload,
                status: 'completed',
            };
            return {
                ...state,
                medicalRecords: [newRecord, ...state.medicalRecords],
                currentPrescription: {
                    ...newRecord,
                    generatedAt: new Date().toLocaleString(),
                },
                subscription: {
                    ...state.subscription,
                    currentPlan: {
                        ...state.subscription.currentPlan,
                        usedConsultations: state.subscription.currentPlan.usedConsultations + 1,
                    },
                },
            };
        }

        case 'ORDER_MEDICINE':
            return {
                ...state,
                pharmacyOrder: {
                    id: `ord_${Date.now()}`,
                    medicines: action.payload.medicines,
                    status: 'processing',
                    orderedAt: new Date().toLocaleString(),
                    invoice: action.payload.invoice,
                },
            };

        case 'UPDATE_PHARMACY_STATUS':
            return {
                ...state,
                pharmacyOrder: state.pharmacyOrder
                    ? { ...state.pharmacyOrder, status: action.payload }
                    : null,
            };

        case 'SUBMIT_CLAIM': {
            const newClaim = {
                id: `clm_${String(state.claims.length + 1).padStart(3, '0')}`,
                submittedDate: new Date().toISOString().split('T')[0],
                status: 'processing',
                ...action.payload,
            };
            return {
                ...state,
                claims: [...state.claims, newClaim],
                currentClaim: newClaim,
                claimSteps: {
                    submitted: true,
                    aiAssessment: false,
                    underReview: false,
                    approved: false,
                },
                subscription: {
                    ...state.subscription,
                    currentPlan: {
                        ...state.subscription.currentPlan,
                        usedCoverage: state.subscription.currentPlan.usedCoverage + action.payload.cost,
                    },
                },
            };
        }

        case 'UPDATE_CLAIM_STEPS':
            return {
                ...state,
                claimSteps: { ...state.claimSteps, ...action.payload },
            };

        case 'APPROVE_CLAIM':
            return {
                ...state,
                currentClaim: state.currentClaim
                    ? { ...state.currentClaim, status: 'approved' }
                    : null,
                claims: state.claims.map(c =>
                    c.id === state.currentClaim?.id ? { ...c, status: 'approved' } : c
                ),
            };

        case 'ADD_NOTIFICATION':
            return {
                ...state,
                notifications: [action.payload, ...state.notifications].slice(0, 10),
            };

        case 'CLEAR_CURRENT':
            return {
                ...state,
                currentPrescription: null,
                pharmacyOrder: null,
                currentClaim: null,
                claimSteps: null,
            };

        default:
            return state;
    }
}

export function AppProvider({ children }) {
    const [state, dispatch] = useReducer(appReducer, initialState);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
