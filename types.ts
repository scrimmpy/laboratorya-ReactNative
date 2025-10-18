export type MotionType = 'speed' | 'acceleration'

export interface MotionInputs {
    time: string;
    initialVelocity: string;
    initialPosition: string;
}

export interface MotionConfig {
    name: string;
    inputs: InputField[];
    formula: string;
    description: string;
}

export interface InputField {
    key: keyof MotionInputs;
    placeholder: string;
    label: string;
}

export interface CalculationHistory {
    type: string;
    result: string;
    calculation: string;
    timestamp: string;
}