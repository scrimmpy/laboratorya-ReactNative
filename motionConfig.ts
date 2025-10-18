import {MotionType, MotionConfig} from "./types";

export const motionConfigs: Record<MotionType, MotionConfig> = {
    speed: {
        name: "Скорость Tesla",
        inputs: [
            {key: "time", placeholder: "Время t", label: "Время t"},
        ],
        formula: 'V(t) = 3t² - 6t',
        description: 'Скорость как производная от расстояния S(t) = t³ - 3t² + 2'
    },
    acceleration: {
        name: "Ускорение Tesla",
        inputs: [
            {key: "time", placeholder: "Время t", label: "Время t"},
        ],
        formula: 'a(t) = 6t - 6',
        description: 'Ускорение как вторая производная от расстояния'
    }
}