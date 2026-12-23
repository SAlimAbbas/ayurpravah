import {
    Activity,
    Building2,
    Cpu,
    Flower2,
    FlaskConical,
    Globe,
    Globe2,
    HandHeart,
    Handshake,
    HeartPulse,
    Layers,
    Leaf,
    Pill,
    Rocket,
    ShieldCheck,
    Sparkles,
    Stethoscope,
    Store,
    TrendingUp,
    Wheat,
} from "lucide-react";

export const CONCLAVE_TRACK_ICONS = {
    "global-experts-conclave": Globe,
    "expert-led-clinical-sessions": Stethoscope,
    "research-publication-conclave": FlaskConical,
    "hands-on-clinical-workshops": HandHeart,
    "ayush-policy-regulation-nabh-forum": ShieldCheck,
    "hospital-healthcare-leadership-summit": Building2,
    "ai-digital-health-technology-forum": Cpu,
    "startup-innovation-conclave": Rocket,
    "b2b-d2c-industry-connect": Handshake,
    "ayush-industry-investment-growth-summit": TrendingUp,
    "international-collaboration-knowledge-exchange": Globe2,
    "public-awareness-health-camp": HeartPulse,
    "ayush-wellness-expo": Store,
};

export const EXPO_SECTOR_ICONS = [
    Pill,
    Leaf,
    Sparkles,
    Flower2,
    Cpu,
    Wheat,
    Activity,
    Rocket,
];

export const getConclaveIcon = (slug, fallbackIdx = 0) =>
    CONCLAVE_TRACK_ICONS[slug] || (fallbackIdx % 2 === 0 ? Layers : Activity);

export const getExpoSectorIcon = (idx) => EXPO_SECTOR_ICONS[idx] || Store;
