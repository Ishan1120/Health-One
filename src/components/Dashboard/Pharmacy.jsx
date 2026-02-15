import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Pill,
    Package,
    Truck,
    CheckCircle2,
    Clock,
    IndianRupee,
    FileText,
    MapPin,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const statusFlow = ['processing', 'dispatched', 'delivered'];
const statusLabels = {
    processing: 'Processing Order',
    dispatched: 'Out for Delivery',
    delivered: 'Delivered',
};
const statusIcons = {
    processing: Package,
    dispatched: Truck,
    delivered: CheckCircle2,
};

export default function Pharmacy() {
    const { state, dispatch } = useApp();
    const [orderPlaced, setOrderPlaced] = useState(!!state.pharmacyOrder);

    // Auto-advance order status
    useEffect(() => {
        if (!state.pharmacyOrder || state.pharmacyOrder.status === 'delivered') return;

        const currentIndex = statusFlow.indexOf(state.pharmacyOrder.status);
        if (currentIndex < statusFlow.length - 1) {
            const timer = setTimeout(() => {
                dispatch({
                    type: 'UPDATE_PHARMACY_STATUS',
                    payload: statusFlow[currentIndex + 1],
                });
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [state.pharmacyOrder?.status]);

    const handleOrder = () => {
        if (!state.currentPrescription) return;
        const medicines = state.currentPrescription.prescription.map((name, i) => ({
            name,
            quantity: Math.floor(Math.random() * 20) + 10,
            price: Math.floor(Math.random() * 150) + 30,
        }));
        const total = medicines.reduce((sum, m) => sum + m.price, 0);

        dispatch({
            type: 'ORDER_MEDICINE',
            payload: {
                medicines,
                invoice: {
                    subtotal: total,
                    discount: Math.floor(total * 0.1),
                    total: Math.floor(total * 0.9),
                },
            },
        });
        setOrderPlaced(true);
    };

    // No prescription available
    if (!state.currentPrescription && !state.pharmacyOrder) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-8 text-center"
            >
                <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
                    <Pill className="w-10 h-10 text-blue-300" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 font-display mb-2">No Active Prescription</h2>
                <p className="text-gray-500 mb-6">
                    Book a consultation first to get a digital prescription.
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
            {/* Prescription Available Banner */}
            {state.currentPrescription && !orderPlaced && (
                <div className="glass-card p-6 border-l-4 border-blue-500">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                                <FileText className="w-6 h-6 text-blue-500" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800">Prescription Available</h3>
                                <p className="text-sm text-gray-500">
                                    Ready for partner pharmacy delivery
                                </p>
                            </div>
                        </div>
                        <button onClick={handleOrder} className="btn-primary flex items-center gap-2">
                            <Package className="w-5 h-5" />
                            Order Medicines
                        </button>
                    </div>
                </div>
            )}

            {/* Order Progress */}
            {state.pharmacyOrder && (
                <>
                    <div className="glass-card p-6">
                        <h3 className="text-lg font-bold text-gray-800 font-display mb-6">Order Status</h3>
                        <div className="flex items-center justify-between mb-8">
                            {statusFlow.map((status, index) => {
                                const Icon = statusIcons[status];
                                const currentIdx = statusFlow.indexOf(state.pharmacyOrder.status);
                                const isCompleted = index <= currentIdx;
                                const isCurrent = index === currentIdx;

                                return (
                                    <React.Fragment key={status}>
                                        <div className="flex flex-col items-center gap-2">
                                            <motion.div
                                                animate={isCurrent ? { scale: [1, 1.1, 1] } : {}}
                                                transition={{ repeat: isCurrent ? Infinity : 0, duration: 2 }}
                                                className={`w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all ${isCompleted
                                                    ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-lg shadow-green-200'
                                                    : 'bg-gray-100 text-gray-400'
                                                    }`}
                                            >
                                                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                                            </motion.div>
                                            <span
                                                className={`text-xs font-medium text-center hidden sm:block ${isCompleted ? 'text-green-600' : 'text-gray-400'
                                                    }`}
                                            >
                                                {statusLabels[status]}
                                            </span>
                                        </div>
                                        {index < statusFlow.length - 1 && (
                                            <div
                                                className={`flex-1 h-1 mx-2 rounded-full transition-all duration-500 ${index < currentIdx
                                                    ? 'bg-gradient-to-r from-green-400 to-emerald-400'
                                                    : 'bg-gray-100'
                                                    }`}
                                            />
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </div>

                        {state.pharmacyOrder.status === 'delivered' && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-100"
                            >
                                <CheckCircle2 className="w-6 h-6 text-green-500" />
                                <div>
                                    <p className="font-semibold text-green-700">Order Delivered!</p>
                                    <p className="text-sm text-green-600">Medicines have been delivered to your address.</p>
                                </div>
                            </motion.div>
                        )}
                    </div>

                    {/* Medicine List & Invoice */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="glass-card p-6">
                            <h3 className="text-lg font-bold text-gray-800 font-display mb-4">Medicine List</h3>
                            <div className="space-y-3">
                                {state.pharmacyOrder.medicines.map((med, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center justify-between p-3 bg-white/50 rounded-xl border border-gray-50"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                                                <Pill className="w-4 h-4 text-blue-500" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-800">{med.name}</p>
                                                <p className="text-xs text-gray-400">Qty: {med.quantity}</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-gray-700">₹{med.price}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="glass-card p-6">
                            <h3 className="text-lg font-bold text-gray-800 font-display mb-4">Digital Invoice</h3>
                            <div className="bg-white rounded-2xl border border-gray-100 p-5">
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span>₹{state.pharmacyOrder.invoice.subtotal}</span>
                                    </div>
                                    <div className="flex justify-between text-green-600">
                                        <span>Health+ Discount (10%)</span>
                                        <span>-₹{state.pharmacyOrder.invoice.discount}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Delivery</span>
                                        <span className="text-green-600 font-medium">FREE</span>
                                    </div>
                                    <div className="border-t border-dashed pt-3 flex justify-between text-lg font-bold text-gray-800">
                                        <span>Total</span>
                                        <span>₹{state.pharmacyOrder.invoice.total}</span>
                                    </div>
                                </div>
                                <div className="mt-4 p-3 bg-blue-50 rounded-xl flex items-center gap-2 text-sm text-blue-600">
                                    <MapPin className="w-4 h-4" />
                                    <span>Covered under Standard Plan subscription</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </motion.div>
    );
}
