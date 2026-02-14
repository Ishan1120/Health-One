// ============================================================
// Health+ AI – Chatbot Response Engine
// Architecture: Rule-based pattern matching with context awareness
// Pulls live user data from app state for dynamic responses
// ============================================================

/**
 * Generate a chatbot response based on user input and platform state.
 * @param {string} userMessage - The user's message
 * @param {Object} appState - The full app state from context
 * @param {Array} chatHistory - Previous messages for context memory
 * @returns {{ text: string, confidence: string, suggestions: string[] }}
 */
export function generateResponse(userMessage, appState, chatHistory = []) {
    const msg = userMessage.toLowerCase().trim();
    const user = appState.user;
    const plan = appState.subscription.currentPlan;
    const claims = appState.claims;
    const records = appState.medicalRecords;
    const remainingCoverage = plan.totalCoverage - plan.usedCoverage;
    const remainingConsultations = plan.totalConsultations - plan.usedConsultations;
    const lastClaim = claims[claims.length - 1];
    const lastRecord = records[0];

    const DISCLAIMER = '\n\n---\n*This information is for guidance only and not a substitute for professional medical advice. Please consult a qualified healthcare provider for medical decisions.*';

    // ============ PLATFORM QUERIES ============

    // Coverage queries
    if (matches(msg, ['coverage', 'how much coverage', 'coverage left', 'remaining coverage', 'coverage amount'])) {
        return {
            text: `**Your Coverage Summary**\n\n` +
                `- **Plan:** ${plan.name} (₹${plan.price}/month)\n` +
                `- **Total Annual Coverage:** ₹${plan.totalCoverage.toLocaleString()}\n` +
                `- **Used:** ₹${plan.usedCoverage.toLocaleString()}\n` +
                `- **Remaining:** ₹${remainingCoverage.toLocaleString()}\n` +
                `- **Utilization:** ${((plan.usedCoverage / plan.totalCoverage) * 100).toFixed(1)}%\n\n` +
                `You have ₹${remainingCoverage.toLocaleString()} remaining in your coverage for the current period.`,
            confidence: 'High',
            suggestions: ['Should I upgrade my plan?', 'How many consultations left?', 'Explain my last claim'],
        };
    }

    // Consultation queries
    if (matches(msg, ['consultation', 'consultations left', 'how many consultations', 'remaining consultations', 'appointments'])) {
        return {
            text: `**Consultation Status**\n\n` +
                `- **Used:** ${plan.usedConsultations} of ${plan.totalConsultations}\n` +
                `- **Remaining:** ${remainingConsultations} consultations\n\n` +
                (remainingConsultations <= 1
                    ? `You are running low on consultations. Consider upgrading to the Premium plan for 10 consultations per month.`
                    : `You have ${remainingConsultations} consultations remaining this month. You can book one from the Consultation section.`),
            confidence: 'High',
            suggestions: ['Book a consultation', 'How much coverage left?', 'Should I upgrade my plan?'],
        };
    }

    // Last diagnosis
    if (matches(msg, ['last diagnosis', 'recent diagnosis', 'last consultation', 'previous diagnosis', 'what was my diagnosis'])) {
        if (lastRecord) {
            return {
                text: `**Your Most Recent Consultation**\n\n` +
                    `- **Date:** ${lastRecord.date}\n` +
                    `- **Title:** ${lastRecord.title}\n` +
                    `- **Doctor:** ${lastRecord.doctor}\n` +
                    `- **Diagnosis:** ${lastRecord.diagnosis}\n` +
                    `- **Treatment Cost:** ₹${lastRecord.treatmentCost.toLocaleString()}\n` +
                    `- **Prescription:** ${lastRecord.prescription.join(', ')}\n\n` +
                    `This record is stored securely in your digital medical records.`,
                confidence: 'High',
                suggestions: ['What does my prescription mean?', 'Explain my claim risk', 'Book a consultation'],
            };
        }
        return {
            text: `You do not have any recorded consultations yet. Would you like to book your first consultation?`,
            confidence: 'High',
            suggestions: ['Book a consultation', 'How much coverage left?'],
        };
    }

    // Medical history / profile
    if (matches(msg, ['my profile', 'my details', 'my information', 'my health', 'medical history', 'my conditions', 'health summary'])) {
        return {
            text: `**Your Health Profile**\n\n` +
                `- **Name:** ${user.name}\n` +
                `- **Age:** ${user.age}\n` +
                `- **Blood Group:** ${user.bloodGroup}\n` +
                `- **Health Conditions:** ${user.healthConditions.length > 0 ? user.healthConditions.join(', ') : 'None recorded'}\n` +
                `- **Member Since:** ${user.memberSince}\n` +
                `- **Total Records:** ${records.length}\n` +
                `- **Total Claims:** ${claims.length}\n\n` +
                `Your complete medical records and claims history are accessible from the dashboard.`,
            confidence: 'High',
            suggestions: ['What is my remaining coverage?', 'Explain my conditions', 'Review my claims'],
        };
    }

    // ============ CLAIM RISK QUERIES ============

    if (matches(msg, ['claim flagged', 'claim risk', 'risk score', 'why was my claim', 'flagged', 'fraud score', 'claim marked', 'explain my claim', 'claim analysis'])) {
        if (lastClaim) {
            const costDeviation = ((lastClaim.cost / lastClaim.benchmark - 1) * 100).toFixed(0);
            return {
                text: `**Claim Risk Analysis — ${lastClaim.diagnosis}**\n\n` +
                    `**Risk Score:** ${lastClaim.riskScore}% (${lastClaim.riskLabel})\n\n` +
                    `**Breakdown:**\n\n` +
                    `1. **Cost Deviation**\n` +
                    `   - Your treatment cost: ₹${lastClaim.cost.toLocaleString()}\n` +
                    `   - Benchmark for ${lastClaim.diagnosis}: ₹${lastClaim.benchmark.toLocaleString()}\n` +
                    `   - Deviation: ${costDeviation > 0 ? '+' : ''}${costDeviation}%\n` +
                    `   ${parseInt(costDeviation) > 30 ? '- This is a significant factor in your risk score.' : '- Within acceptable range.'}\n\n` +
                    `2. **Claim Frequency**\n` +
                    `   - You have submitted ${claims.length} claims this period.\n` +
                    `   ${claims.length > 3 ? '- Higher than average claim frequency detected.' : '- Frequency is within normal range.'}\n\n` +
                    `3. **Medical History Consistency**\n` +
                    `   - Known conditions: ${user.healthConditions.join(', ') || 'None'}\n` +
                    `   - ${lastClaim.explanation}\n\n` +
                    `**Next Steps:**\n` +
                    `- ${lastClaim.riskScore >= 50 ? 'Your claim is under additional review. No action needed from your side.' : 'Your claim has been processed normally.'}\n` +
                    `- You can track the status in the Insurance Claims section.`,
                confidence: 'High',
                suggestions: ['How much coverage left?', 'What is AI risk scoring?', 'Review all my claims'],
            };
        }
        return {
            text: `You do not have any claims on record. Claims are generated after you complete a consultation and submit an insurance claim through the platform.`,
            confidence: 'High',
            suggestions: ['Book a consultation', 'How does claim process work?'],
        };
    }

    // All claims review
    if (matches(msg, ['all claims', 'all my claims', 'review claims', 'review my claims', 'claims history', 'claim history'])) {
        if (claims.length === 0) {
            return {
                text: `You have no claims on record yet.`,
                confidence: 'High',
                suggestions: ['Book a consultation', 'How does the claim process work?'],
            };
        }
        let claimList = claims.map((c, i) =>
            `${i + 1}. **${c.diagnosis}** — ₹${c.cost.toLocaleString()} | Risk: ${c.riskScore}% (${c.riskLabel}) | Status: ${c.status}`
        ).join('\n');
        return {
            text: `**Your Claims History**\n\n${claimList}\n\nTotal claims: ${claims.length}`,
            confidence: 'High',
            suggestions: ['Explain my claim risk', 'How much coverage left?'],
        };
    }

    // ============ SYMPTOM ANALYSIS ============

    if (matches(msg, ['symptom', 'i have', 'i feel', 'i am feeling', 'experiencing', 'feeling sick', 'pain', 'ache', 'fever', 'cough', 'headache', 'chest pain', 'dizziness', 'nausea', 'fatigue', 'weakness', 'urination', 'blurred vision', 'numbness', 'rash', 'allergy', 'breathless', 'vomiting'])) {
        const urgentKeywords = ['chest pain', 'breathless', 'difficulty breathing', 'unconscious', 'severe bleeding', 'heart', 'stroke', 'seizure'];
        const isUrgent = urgentKeywords.some(k => msg.includes(k));

        if (isUrgent) {
            return {
                text: `**⚠ URGENT — Immediate Attention Required**\n\n` +
                    `The symptoms you described may indicate a serious condition.\n\n` +
                    `**Please seek immediate medical attention.**\n\n` +
                    `- Call emergency services or visit the nearest hospital immediately.\n` +
                    `- Do not wait for an online consultation for these symptoms.\n\n` +
                    `If this is not an emergency, you can book a priority consultation through the platform.` + DISCLAIMER,
                confidence: 'High',
                suggestions: ['Book a consultation', 'Call emergency services'],
            };
        }

        // Moderate / general symptoms
        const diabetesSymptoms = ['urination', 'thirst', 'fatigue', 'blurred vision', 'hunger', 'weight loss'];
        const isDiabetesRelated = diabetesSymptoms.some(s => msg.includes(s));

        let response = `**Symptom Assessment**\n\n`;
        response += `Based on your description, here is a preliminary assessment:\n\n`;

        if (isDiabetesRelated && user.healthConditions.some(c => c.toLowerCase().includes('diabetes'))) {
            response += `**Risk Category:** Moderate\n\n`;
            response += `Your symptoms may be related to your existing **Type 2 Diabetes** condition. Frequent urination, fatigue, and related symptoms are common indicators of glucose fluctuation.\n\n`;
            response += `**Recommendations:**\n` +
                `- Monitor your blood glucose levels regularly\n` +
                `- Ensure you are taking prescribed medications (Metformin, Glimepiride) as directed\n` +
                `- Stay hydrated and maintain a balanced diet\n` +
                `- Book a follow-up consultation with your endocrinologist\n`;
        } else {
            response += `**Risk Category:** Low to Moderate\n\n`;
            response += `Your symptoms should be evaluated by a healthcare professional for accurate diagnosis.\n\n`;
            response += `**Recommendations:**\n` +
                `- Book a consultation through the platform for a thorough evaluation\n` +
                `- Keep track of how long you have been experiencing these symptoms\n` +
                `- Note any other accompanying symptoms\n` +
                `- Avoid self-medication\n`;
        }

        response += `\nYou have **${remainingConsultations} consultations** remaining this month.`;
        response += DISCLAIMER;

        return {
            text: response,
            confidence: isDiabetesRelated ? 'Medium' : 'Low',
            suggestions: ['Book a consultation', 'Explain my conditions', 'How much coverage left?'],
        };
    }

    // ============ MEDICAL KNOWLEDGE ============

    // Diabetes explanation
    if (matches(msg, ['diabetes', 'explain diabetes', 'what is diabetes', 'diabetes condition', 'my diabetes', 'type 2'])) {
        return {
            text: `**Understanding Type 2 Diabetes**\n\n` +
                `Type 2 Diabetes is a chronic condition affecting how your body processes blood sugar (glucose).\n\n` +
                `**Key Facts:**\n` +
                `- Your body either resists insulin or does not produce enough\n` +
                `- Most common form of diabetes (90-95% of cases)\n` +
                `- Can be managed through medication, diet, and exercise\n\n` +
                `**Your Status:**\n` +
                `- ${user.healthConditions.includes('Type 2 Diabetes') ? 'You have been diagnosed with Type 2 Diabetes.' : 'No diabetes diagnosis on record.'}\n` +
                `- Last HbA1c recorded: 7.2% (managed range)\n\n` +
                `**Management Tips:**\n` +
                `- Take medications as prescribed\n` +
                `- Monitor blood glucose regularly\n` +
                `- Maintain a balanced, low-sugar diet\n` +
                `- Exercise for at least 30 minutes daily\n` +
                `- Schedule regular checkups every 3 months` + DISCLAIMER,
            confidence: 'High',
            suggestions: ['I have symptoms', 'Book a consultation', 'What does my prescription mean?'],
        };
    }

    // Prescription explanation
    if (matches(msg, ['prescription', 'medicine', 'medication', 'what does my prescription', 'explain prescription', 'prescribed', 'metformin', 'paracetamol', 'amoxicillin'])) {
        if (lastRecord) {
            let medInfo = lastRecord.prescription.map(med => {
                const explanations = getMedicineExplanation(med);
                return `**${med}**\n${explanations}`;
            }).join('\n\n');

            return {
                text: `**Your Latest Prescription**\n\n` +
                    `Prescribed by: ${lastRecord.doctor}\nDate: ${lastRecord.date}\nDiagnosis: ${lastRecord.diagnosis}\n\n` +
                    `${medInfo}` + DISCLAIMER,
                confidence: 'High',
                suggestions: ['Order medicines', 'Book a consultation', 'Explain my conditions'],
            };
        }
        return {
            text: `No active prescription found. Please book a consultation to receive a digital prescription.`,
            confidence: 'High',
            suggestions: ['Book a consultation'],
        };
    }

    // ============ INSURANCE EDUCATION ============

    if (matches(msg, ['what is coverage', 'what does coverage mean', 'explain coverage', 'what is deductible', 'deductible', 'how does insurance', 'insurance work', 'claim process', 'how does claim'])) {
        return {
            text: `**Insurance Coverage Explained**\n\n` +
                `**What is Coverage?**\n` +
                `Coverage is the maximum amount your insurance plan will pay for medical expenses during the policy period.\n\n` +
                `**Your Coverage:**\n` +
                `- Total: ₹${plan.totalCoverage.toLocaleString()}/year\n` +
                `- Remaining: ₹${remainingCoverage.toLocaleString()}\n\n` +
                `**How the Claim Process Works:**\n` +
                `1. Complete a consultation and receive a digital prescription\n` +
                `2. Submit an insurance claim through the platform\n` +
                `3. AI validates the claim for accuracy and fraud risk\n` +
                `4. Claim undergoes review based on risk score\n` +
                `5. Approved claims are settled against your coverage\n\n` +
                `**Why AI Risk Scoring?**\n` +
                `AI scoring helps detect inconsistencies, ensuring fair processing for all members while reducing fraudulent claims.`,
            confidence: 'High',
            suggestions: ['Explain my claim risk', 'How much coverage left?', 'Should I upgrade my plan?'],
        };
    }

    if (matches(msg, ['what is ai risk', 'ai risk scoring', 'how does ai scoring', 'risk scoring work', 'fraud detection', 'how fraud'])) {
        return {
            text: `**AI Risk Scoring Explained**\n\n` +
                `Our AI engine evaluates every claim using three factors:\n\n` +
                `1. **Cost vs Benchmark (40% weight)**\n` +
                `   Compares your treatment cost against standard benchmarks for the diagnosis. Significant deviations increase the risk score.\n\n` +
                `2. **Claim Frequency (30% weight)**\n` +
                `   Analyzes how many claims you have submitted in the current period. Unusually high frequency flags the claim.\n\n` +
                `3. **Medical History Consistency (30% weight)**\n` +
                `   Checks whether the diagnosis aligns with your documented medical history.\n\n` +
                `**Score Interpretation:**\n` +
                `- 0–29%: Low Risk — processed automatically\n` +
                `- 30–59%: Medium Risk — standard review required\n` +
                `- 60–100%: High Risk — detailed manual review\n\n` +
                `This system protects all members from inflated or fraudulent claims while ensuring legitimate claims are processed quickly.`,
            confidence: 'High',
            suggestions: ['Explain my claim risk', 'Review all my claims', 'How does the claim process work?'],
        };
    }

    // ============ PLAN UPGRADE ============

    if (matches(msg, ['upgrade', 'upgrade plan', 'should i upgrade', 'better plan', 'premium plan', 'compare plans', 'which plan'])) {
        const usagePercent = ((plan.usedCoverage / plan.totalCoverage) * 100).toFixed(0);
        const premiumPlan = appState.subscription.plans.find(p => p.name === 'Premium');
        return {
            text: `**Plan Upgrade Analysis**\n\n` +
                `**Current Plan:** ${plan.name} — ₹${plan.price}/month\n` +
                `**Coverage Usage:** ${usagePercent}% utilized\n` +
                `**Consultations Used:** ${plan.usedConsultations}/${plan.totalConsultations}\n\n` +
                `**Assessment:**\n` +
                (parseInt(usagePercent) > 50 || plan.usedConsultations >= plan.totalConsultations - 1
                    ? `Based on your usage pattern, an upgrade to the **Premium Plan** (₹${premiumPlan?.price || 999}/month) may be beneficial. It offers:\n` +
                    `- 10 consultations per month\n` +
                    `- ₹5,00,000 annual coverage\n` +
                    `- Home delivery pharmacy\n` +
                    `- 24/7 priority support\n` +
                    `- Specialist referrals\n` +
                    `- Annual health checkup\n\n` +
                    `You can compare all plans in the Subscription section.`
                    : `Your current usage is within the Standard plan limits. An upgrade is not urgently needed at this time, but you may benefit from Premium features like specialist referrals and annual health checkups.\n\n` +
                    `You can compare all plans in the Subscription section.`),
            confidence: 'High',
            suggestions: ['How much coverage left?', 'How many consultations left?', 'Review my claims'],
        };
    }

    // ============ NAVIGATION / ACTIONS ============

    if (matches(msg, ['book consultation', 'book appointment', 'new consultation', 'see doctor'])) {
        return {
            text: `You can book a new consultation from the **Consultation** section in the sidebar.\n\nYou have **${remainingConsultations} consultations** remaining this month.`,
            confidence: 'High',
            suggestions: ['How much coverage left?', 'What was my last diagnosis?'],
            action: 'navigate:consultation',
        };
    }

    if (matches(msg, ['order medicine', 'order medicines', 'buy medicine', 'pharmacy'])) {
        return {
            text: `You can order medicines from the **Pharmacy** section. Medicines from your latest prescription will be pre-populated for easy ordering with a Health+ discount.`,
            confidence: 'High',
            suggestions: ['What does my prescription mean?', 'How much coverage left?'],
            action: 'navigate:pharmacy',
        };
    }

    if (matches(msg, ['download claim', 'claim summary', 'download summary'])) {
        return {
            text: `Your claim summaries are available in the **Insurance Claims** section. You can view detailed breakdowns of all submitted claims, including AI risk analysis.\n\nTotal claims on record: ${claims.length}`,
            confidence: 'High',
            suggestions: ['Explain my claim risk', 'Review all my claims'],
        };
    }

    // ============ GREETINGS ============

    if (matches(msg, ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'help', 'what can you do'])) {
        return {
            text: `Hello, ${user.name}. I am **Health+ AI**, your healthcare assistant.\n\n` +
                `I can help you with:\n\n` +
                `- **Platform queries** — coverage, consultations, profile\n` +
                `- **Claim analysis** — risk scores, flagging reasons\n` +
                `- **Medical guidance** — symptom assessment, condition explanations\n` +
                `- **Insurance education** — coverage, deductibles, plans\n` +
                `- **Navigation** — booking consultations, ordering medicines\n\n` +
                `How can I assist you today?`,
            confidence: 'High',
            suggestions: ['How much coverage left?', 'Explain my claim risk', 'I have symptoms', 'Should I upgrade my plan?'],
        };
    }

    if (matches(msg, ['thank', 'thanks', 'thank you'])) {
        return {
            text: `You are welcome, ${user.name}. I am here whenever you need assistance. Stay healthy.`,
            confidence: 'High',
            suggestions: ['How much coverage left?', 'Book a consultation', 'Review my claims'],
        };
    }

    // ============ PREVENTIVE HEALTH ============

    if (matches(msg, ['preventive', 'prevention', 'stay healthy', 'health tips', 'lifestyle', 'exercise', 'diet', 'wellness'])) {
        let tips = `**Preventive Health Recommendations**\n\n`;
        if (user.healthConditions.some(c => c.toLowerCase().includes('diabetes'))) {
            tips += `Given your diabetes condition:\n\n` +
                `- **Diet:** Limit refined carbohydrates and sugars. Focus on whole grains, vegetables, and lean proteins.\n` +
                `- **Exercise:** Aim for 150 minutes of moderate aerobic activity per week.\n` +
                `- **Monitoring:** Check blood glucose levels as advised by your doctor.\n` +
                `- **Medication:** Never skip prescribed medications.\n` +
                `- **Checkups:** Schedule HbA1c tests every 3 months.\n` +
                `- **Hydration:** Drink at least 2-3 liters of water daily.\n` +
                `- **Sleep:** Maintain 7-8 hours of quality sleep.\n`;
        } else {
            tips += `- **Exercise:** 30 minutes of moderate activity daily.\n` +
                `- **Diet:** Balanced nutrition with fruits, vegetables, and lean proteins.\n` +
                `- **Sleep:** 7-8 hours per night.\n` +
                `- **Hydration:** At least 2 liters of water daily.\n` +
                `- **Screenings:** Annual health checkups.\n` +
                `- **Stress:** Practice stress management techniques.\n`;
        }
        tips += DISCLAIMER;
        return {
            text: tips,
            confidence: 'Medium',
            suggestions: ['Book a consultation', 'What is my health summary?', 'I have symptoms'],
        };
    }

    // ============ FALLBACK ============

    return {
        text: `I understand you are asking about "${userMessage}". While I may not have a specific answer for that query, I can help you with:\n\n` +
            `- Your coverage and subscription details\n` +
            `- Claim risk analysis and explanations\n` +
            `- Symptom assessment and medical guidance\n` +
            `- Insurance and platform education\n\n` +
            `Could you try rephrasing your question, or select one of the suggested prompts below?`,
        confidence: 'Low',
        suggestions: ['How much coverage left?', 'Explain my claim risk', 'I have symptoms', 'What can you do?'],
    };
}

// ============ HELPER FUNCTIONS ============

function matches(msg, keywords) {
    return keywords.some(k => msg.includes(k));
}

function getMedicineExplanation(medicineName) {
    const name = medicineName.toLowerCase();
    const explanations = {
        paracetamol: 'Used for pain relief and reducing fever. Take as directed, typically every 4-6 hours.',
        metformin: 'First-line medication for Type 2 Diabetes. Helps control blood sugar levels by improving insulin sensitivity.',
        glimepiride: 'Stimulates the pancreas to produce more insulin. Taken before meals to control blood sugar.',
        amoxicillin: 'Antibiotic used to treat bacterial infections. Complete the full course even if symptoms improve.',
        ibuprofen: 'Anti-inflammatory pain reliever. Take with food to reduce stomach irritation.',
        cetirizine: 'Antihistamine for allergy relief. Effective for skin rashes, hay fever, and allergic reactions.',
        omeprazole: 'Proton pump inhibitor that reduces stomach acid. Used for acid reflux and gastritis.',
        'vitamin d3': 'Supplement for bone health and immune function. Important for calcium absorption.',
        'vitamin c': 'Antioxidant that supports immune function and recovery from illness.',
        betadine: 'Antiseptic solution for wound cleaning and infection prevention.',
        sumatriptan: 'Used to treat migraine headaches. Works by narrowing blood vessels in the brain.',
        diclofenac: 'Anti-inflammatory for joint pain and arthritis. Available in oral and topical forms.',
        pantoprazole: 'Reduces stomach acid production. Used for acid reflux and stomach ulcers.',
    };

    for (const [key, value] of Object.entries(explanations)) {
        if (name.includes(key)) return value;
    }
    return 'Standard medication as prescribed by your healthcare provider. Follow dosage instructions carefully.';
}
