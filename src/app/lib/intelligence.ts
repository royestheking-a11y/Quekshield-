import type { Earthquake } from './types';

export interface AIInsight {
  stability: number;
  message: string;
  recommendation: string;
}

export interface ImpactPrediction {
  intensity: number; // MSK-64 scale estimation
  damageLikelihood: 'None' | 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Catastrophic';
  summary: string;
  steps: string[];
}

/**
 * Calculates a localized impact score using magnitude, distance, and depth.
 * Based on basic seismic attenuation principles.
 */
function calculateImpact(mag: number, distKm: number, depthKm: number): number {
  // Simple attenuation model: Intensity drops with distance and depth
  // Corrected for local perception
  const distanceFactor = Math.log10(distKm + depthKm + 1);
  const rawIntensity = mag * 1.5 - 2.5 * distanceFactor;
  return Math.max(0, Math.min(10, rawIntensity));
}

export function getSmartInsight(earthquakes: Earthquake[]): AIInsight {
  if (earthquakes.length === 0) {
    return {
      stability: 100,
      message: "No seismic activity detected in your region.",
      recommendation: "Continue as normal. System remains in passive monitoring mode."
    };
  }

  const latest = earthquakes[0];
  const dist = parseFloat(latest.distance.replace(/,/g, ''));
  const impact = calculateImpact(latest.magnitude, dist, latest.depth || 10);
  
  const stability = Math.round(100 - (impact * 8));
  
  let message = "";
  let recommendation = "";

  if (stability > 95) {
    message = "Your neighborhood stability is very high. No dangerous activity detected nearby.";
    recommendation = "Ideal time to check your emergency survival kit batteries.";
  } else if (stability > 80) {
    message = "Moderate activity detected in the region. Recent quakes were distant enough to avoid local damage.";
    recommendation = "Keep your QuakeShield notifications active and phone charged.";
  } else if (stability > 50) {
    message = "Increased seismic risk. Recent activity suggests potential for localized shaking.";
    recommendation = "Identify safe zones in your current room (under sturdy tables).";
  } else {
    message = "CRITICAL ALERT: Significant local threat detected. Stability is compromised.";
    recommendation = "IMMEDIATE ACTION: Ensure exit paths are clear and alert family members.";
  }

  return { stability: Math.max(0, stability), message, recommendation };
}

export function predictImpact(eq: Earthquake, userDist: number): ImpactPrediction {
  const intensity = calculateImpact(eq.magnitude, userDist, eq.depth || 10);
  
  let likelihood: ImpactPrediction['damageLikelihood'] = 'None';
  let summary = "";
  let steps: string[] = [];

  if (intensity < 2) {
    likelihood = 'None';
    summary = "Not felt by most people. No damage predicted.";
    steps = ["No immediate action required.", "Continue monitoring alerts."];
  } else if (intensity < 4) {
    likelihood = 'Very Low';
    summary = "Likely felt indoors. Light rattling of glass/windows possible.";
    steps = ["Secure loose hanging objects.", "Store heavy items on lower shelves."];
  } else if (intensity < 6) {
    likelihood = 'Low';
    summary = "Strong shaking felt. Minor cracks in weak plaster possible.";
    steps = ["Expect potential power flickers.", "Stay away from glass windows."];
  } else if (intensity < 8) {
    likelihood = 'Moderate';
    summary = "Significant damage possible to non-earthquake-resistant buildings.";
    steps = ["Prepare for immediate 'Drop, Cover, and Hold'.", "Shutdown gas valves if possible."];
  } else {
    likelihood = 'High';
    summary = "Severe structural damage predicted. High risk of falling masonry.";
    steps = ["EVACUATE if in a non-reinforced building.", "Prepare your Go-Bag for immediate use."];
  }

  return { 
    intensity: Math.round(intensity * 10) / 10, 
    damageLikelihood: likelihood, 
    summary, 
    steps 
  };
}

export function getEmergencyCoach(intensity: number): string[] {
  if (intensity > 7) {
    return [
      "DROP to the ground immediately.",
      "COVER your head and neck (under a table).",
      "HOLD ON until the shaking stops.",
      "STAY AWAY from windows and heavy furniture.",
      "DO NOT use elevators."
    ];
  }
  return [
    "Stay calm and assess your surroundings.",
    "Listen for local authority instructions.",
    "Message your family via QuakeShield SOS.",
    "Keep your shoes on to avoid glass injury."
  ];
}
