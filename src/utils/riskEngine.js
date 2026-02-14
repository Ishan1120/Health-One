// ============================================================
// AI Claim Validation Engine – Rule-Based Scoring
// Architecture: Pure functions, no side effects
// Weights: Cost vs Benchmark (40%), Claim Frequency (30%), History Consistency (30%)
// ============================================================

import { costBenchmarks } from '../data/mockData';

/**
 * Calculate fraud risk score for an insurance claim.
 * @param {Object} params
 * @param {string} params.diagnosis - The diagnosis category
 * @param {number} params.cost - Actual treatment cost
 * @param {Array}  params.claimHistory - Array of previous claims
 * @param {Array}  params.medicalHistory - Array of health conditions
 * @returns {{ score: number, label: string, explanation: string, factors: Array }}
 */
export function calculateRiskScore({ diagnosis, cost, claimHistory = [], medicalHistory = [] }) {
    const factors = [];
    let totalScore = 0;

    // ---- Factor 1: Cost vs Benchmark (40% weight) ----
    const benchmark = costBenchmarks[diagnosis] || 3000;
    const costRatio = cost / benchmark;
    let costScore = 0;

    if (costRatio <= 1.0) {
        costScore = Math.max(0, costRatio * 15); // 0-15 for within benchmark
    } else if (costRatio <= 1.3) {
        costScore = 15 + (costRatio - 1.0) * 50; // 15-30 for up to 30% over
    } else if (costRatio <= 1.6) {
        costScore = 30 + (costRatio - 1.3) * 100; // 30-60 for up to 60% over
    } else {
        costScore = 60 + Math.min(40, (costRatio - 1.6) * 50); // 60-100 for 60%+ over
    }

    const costWeight = 0.4;
    const costContribution = costScore * costWeight;
    totalScore += costContribution;

    const percentOver = ((costRatio - 1) * 100).toFixed(0);
    factors.push({
        name: 'Cost vs Benchmark',
        weight: '40%',
        score: costScore.toFixed(0),
        detail: costRatio > 1
            ? `Treatment cost ₹${cost.toLocaleString()} exceeds benchmark ₹${benchmark.toLocaleString()} by ${percentOver}%`
            : `Treatment cost ₹${cost.toLocaleString()} is within benchmark ₹${benchmark.toLocaleString()}`
    });

    // ---- Factor 2: Claim Frequency (30% weight) ----
    const recentClaims = claimHistory.length;
    let frequencyScore = 0;

    if (recentClaims <= 1) {
        frequencyScore = 5;
    } else if (recentClaims <= 3) {
        frequencyScore = 10 + (recentClaims - 1) * 10;
    } else if (recentClaims <= 5) {
        frequencyScore = 30 + (recentClaims - 3) * 15;
    } else {
        frequencyScore = 60 + Math.min(40, (recentClaims - 5) * 10);
    }

    const frequencyWeight = 0.3;
    const frequencyContribution = frequencyScore * frequencyWeight;
    totalScore += frequencyContribution;

    factors.push({
        name: 'Claim Frequency',
        weight: '30%',
        score: frequencyScore.toFixed(0),
        detail: `${recentClaims} claims in the current period${recentClaims > 3 ? ' – higher than typical' : ''}`
    });

    // ---- Factor 3: Medical History Consistency (30% weight) ----
    let consistencyScore = 0;
    const hasDiabetes = medicalHistory.some(c => c.toLowerCase().includes('diabetes'));
    const isDiabetesRelated = diagnosis.toLowerCase().includes('diabetes');

    if (isDiabetesRelated && hasDiabetes) {
        consistencyScore = 10; // Consistent with history
    } else if (!isDiabetesRelated && !hasDiabetes) {
        consistencyScore = 15; // Neutral
    } else if (isDiabetesRelated && !hasDiabetes) {
        consistencyScore = 45; // Suspicious – claiming diabetes treatment without history
    } else {
        consistencyScore = 15; // Normal new condition
    }

    // Adjust based on cost anomaly
    if (costRatio > 1.5 && recentClaims > 2) {
        consistencyScore += 20; // Compound risk factor
    }

    consistencyScore = Math.min(100, consistencyScore);

    const consistencyWeight = 0.3;
    const consistencyContribution = consistencyScore * consistencyWeight;
    totalScore += consistencyContribution;

    factors.push({
        name: 'History Consistency',
        weight: '30%',
        score: consistencyScore.toFixed(0),
        detail: hasDiabetes
            ? `Patient has documented diabetes history${isDiabetesRelated ? ' – claim is consistent' : ''}`
            : `No relevant pre-existing conditions on record`
    });

    // ---- Final Score ----
    const finalScore = Math.round(Math.min(100, Math.max(0, totalScore)));

    let label, explanation;
    if (finalScore < 30) {
        label = 'Low Risk';
        explanation = 'Claim parameters are within normal ranges. No anomalies detected.';
    } else if (finalScore < 60) {
        label = 'Medium Risk';
        explanation = `Treatment cost exceeds benchmark by ${percentOver}%. Requires standard review.`;
    } else {
        label = 'High Risk';
        explanation = `Multiple risk factors detected. Treatment cost significantly exceeds benchmark and claim frequency is elevated.`;
    }

    return {
        score: finalScore,
        label,
        explanation,
        factors,
        benchmark,
        costRatio: costRatio.toFixed(2),
    };
}
