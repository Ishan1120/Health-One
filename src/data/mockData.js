// ============================================================
// Health+ Mock Data
// Architecture: Seeded mock JSON simulating database
// All data is pre-loaded to demonstrate the complete workflow
// ============================================================

export const userData = {
    id: 'usr_001',
    name: 'Raj Sharma',
    age: 34,
    gender: 'Male',
    email: 'raj.sharma@email.com',
    phone: '+91 98765 43210',
    avatar: null,
    healthConditions: ['Type 2 Diabetes'],
    allergies: ['None'],
    bloodGroup: 'B+',
    memberSince: '2025-08-15',
};

export const subscriptionData = {
    currentPlan: {
        name: 'Standard',
        price: 599,
        period: 'month',
        totalCoverage: 200000,
        usedCoverage: 25000,
        totalConsultations: 5,
        usedConsultations: 2,
        features: [
            '5 consultations per month',
            '₹2,00,000 annual coverage',
            'Digital health record storage',
            'AI-powered claim validation',
            'Partner pharmacy access',
            'Priority support',
        ],
    },
    plans: [
        {
            name: 'Basic',
            price: 299,
            period: 'month',
            totalCoverage: 100000,
            consultations: 3,
            features: [
                '3 consultations per month',
                '₹1,00,000 annual coverage',
                'Digital health record storage',
                'Basic claim processing',
            ],
            highlighted: false,
        },
        {
            name: 'Standard',
            price: 599,
            period: 'month',
            totalCoverage: 200000,
            consultations: 5,
            features: [
                '5 consultations per month',
                '₹2,00,000 annual coverage',
                'Digital health record storage',
                'AI-powered claim validation',
                'Partner pharmacy access',
                'Priority support',
            ],
            highlighted: true,
        },
        {
            name: 'Premium',
            price: 999,
            period: 'month',
            totalCoverage: 500000,
            consultations: 10,
            features: [
                '10 consultations per month',
                '₹5,00,000 annual coverage',
                'Digital health record storage',
                'AI-powered claim validation',
                'Home delivery pharmacy',
                '24/7 priority support',
                'Specialist referrals',
                'Annual health checkup',
            ],
            highlighted: false,
        },
    ],
};

// Cost benchmarks for AI validation engine
export const costBenchmarks = {
    'Fever': 1500,
    'Diabetes Treatment': 5000,
    'Minor Surgery': 25000,
    'General Checkup': 800,
    'Skin Allergy': 1200,
    'Migraine': 2000,
    'Dental': 3500,
    'Eye Checkup': 2500,
    'Physiotherapy': 4000,
};

export const initialMedicalRecords = [
    {
        id: 'rec_001',
        date: '2026-01-12',
        title: 'Fever Consultation',
        doctor: 'Dr. Anita Mehta',
        type: 'General',
        diagnosis: 'Viral Fever with mild dehydration',
        prescription: ['Paracetamol 500mg', 'ORS Sachets', 'Vitamin C 1000mg'],
        treatmentCost: 1200,
        status: 'completed',
        icon: 'thermometer',
    },
    {
        id: 'rec_002',
        date: '2026-02-03',
        title: 'Diabetes Checkup',
        doctor: 'Dr. Vikram Singh',
        type: 'Specialist',
        diagnosis: 'Type 2 Diabetes – HbA1c 7.2%, managed',
        prescription: ['Metformin 500mg', 'Glimepiride 1mg', 'Vitamin D3'],
        treatmentCost: 5500,
        status: 'completed',
        icon: 'activity',
    },
    {
        id: 'rec_003',
        date: '2026-03-15',
        title: 'Minor Surgery',
        doctor: 'Dr. Priya Kapoor',
        type: 'Surgical',
        diagnosis: 'Lipoma removal – right forearm (minor surgery)',
        prescription: ['Amoxicillin 500mg', 'Ibuprofen 400mg', 'Betadine solution'],
        treatmentCost: 40000,
        status: 'completed',
        icon: 'scissors',
    },
];

export const initialClaims = [
    {
        id: 'clm_001',
        recordId: 'rec_001',
        diagnosis: 'Fever',
        cost: 1200,
        benchmark: 1500,
        riskScore: 18,
        riskLabel: 'Low Risk',
        status: 'approved',
        submittedDate: '2026-01-13',
        explanation: 'Treatment cost is within benchmark range. No anomalies detected.',
    },
    {
        id: 'clm_002',
        recordId: 'rec_002',
        diagnosis: 'Diabetes Treatment',
        cost: 5500,
        benchmark: 5000,
        riskScore: 28,
        riskLabel: 'Low Risk',
        status: 'approved',
        submittedDate: '2026-02-04',
        explanation: 'Treatment cost slightly exceeds benchmark by 10%. Consistent with medical history.',
    },
    {
        id: 'clm_003',
        recordId: 'rec_003',
        diagnosis: 'Minor Surgery',
        cost: 40000,
        benchmark: 25000,
        riskScore: 62,
        riskLabel: 'Medium Risk',
        status: 'approved',
        submittedDate: '2026-03-16',
        explanation: 'Treatment cost exceeds benchmark by 60%. Flagged for review but approved after assessment.',
    },
];

export const symptomsList = [
    'Fever & Chills',
    'Headache / Migraine',
    'Persistent Cough',
    'Chest Pain',
    'Joint Pain',
    'Skin Rash / Allergy',
    'Abdominal Pain',
    'Fatigue & Weakness',
    'Blurred Vision',
    'Numbness / Tingling',
];

export const diagnosisMap = {
    'Fever & Chills': { diagnosis: 'Fever', detail: 'Viral Fever – mild infection', cost: 1500, medicines: ['Paracetamol 500mg', 'Cetirizine 10mg', 'ORS Sachets'] },
    'Headache / Migraine': { diagnosis: 'Migraine', detail: 'Tension Migraine – moderate', cost: 2000, medicines: ['Sumatriptan 50mg', 'Ibuprofen 400mg', 'Domperidone 10mg'] },
    'Persistent Cough': { diagnosis: 'Fever', detail: 'Upper respiratory tract infection', cost: 1800, medicines: ['Azithromycin 500mg', 'Dextromethorphan syrup', 'Steam inhalation'] },
    'Chest Pain': { diagnosis: 'General Checkup', detail: 'Non-cardiac chest pain – muscular', cost: 3500, medicines: ['Pantoprazole 40mg', 'Antacid gel', 'Muscle relaxant'] },
    'Joint Pain': { diagnosis: 'Physiotherapy', detail: 'Degenerative joint inflammation', cost: 4500, medicines: ['Diclofenac 50mg', 'Calcium + D3', 'Topical gel'] },
    'Skin Rash / Allergy': { diagnosis: 'Skin Allergy', detail: 'Contact dermatitis – allergic reaction', cost: 1200, medicines: ['Cetirizine 10mg', 'Hydrocortisone cream', 'Calamine lotion'] },
    'Abdominal Pain': { diagnosis: 'General Checkup', detail: 'Gastritis – acid reflux', cost: 1500, medicines: ['Omeprazole 20mg', 'Dicyclomine 20mg', 'Antacid syrup'] },
    'Fatigue & Weakness': { diagnosis: 'Diabetes Treatment', detail: 'Fatigue linked to glucose fluctuation', cost: 5500, medicines: ['Metformin 500mg', 'Multivitamin', 'Iron supplement'] },
    'Blurred Vision': { diagnosis: 'Eye Checkup', detail: 'Mild refractive error – eye strain', cost: 2500, medicines: ['Lubricant eye drops', 'Vitamin A capsules'] },
    'Numbness / Tingling': { diagnosis: 'General Checkup', detail: 'Peripheral neuropathy – mild', cost: 3000, medicines: ['Methylcobalamin 1500mcg', 'Pregabalin 75mg', 'Vitamin B complex'] },
};

export const medicineDetails = [
    { name: 'Paracetamol 500mg', quantity: 10, price: 45 },
    { name: 'Metformin 500mg', quantity: 30, price: 120 },
    { name: 'Amoxicillin 500mg', quantity: 15, price: 180 },
    { name: 'Ibuprofen 400mg', quantity: 10, price: 60 },
    { name: 'Cetirizine 10mg', quantity: 10, price: 35 },
    { name: 'Omeprazole 20mg', quantity: 14, price: 95 },
];
