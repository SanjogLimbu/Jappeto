type Point = [number, number]

type Pose = Record<"head" | "neck" | "chest" | "pelvis" | "shoulder" | "frontElbow" | "frontHand" | "backElbow" | "backHand" | "frontKnee" | "frontAnkle" | "frontToe" | "backKnee" | "backAnkle" | "backToe", Point>

//

const bones: [keyof Pose, keyof Pose][] = [
    ["neck", "chest"], ["chest", "pelvis"],
    ["shoulder", "frontElbow"], ["frontElbow", "frontHand"],
    ["shoulder", "backElbow"], ["backElbow", "backHand"],
    ["pelvis", "frontKnee"], ["frontKnee", "frontAnkle"], ["frontAnkle", "frontToe"],
    ["pelvis", "backKnee"], ["backKnee", "backAnkle"], ["backAnkle", "backToe"]
]

// Three frames of a run cycle, oldest first, drawn like onion skinning.
const poses: { opacity: number, pose: Pose }[] = [
    {
        opacity: 0.15,
        pose: {
            head: [320, 190], neck: [316, 222], chest: [312, 258], pelvis: [304, 318], shoulder: [314, 232],
            frontElbow: [280, 268], frontHand: [266, 300], backElbow: [348, 270], backHand: [372, 248],
            frontKnee: [336, 356], frontAnkle: [356, 394], frontToe: [376, 398],
            backKnee: [282, 360], backAnkle: [262, 398], backToe: [282, 400]
        }
    },
    {
        opacity: 0.35,
        pose: {
            head: [420, 182], neck: [417, 214], chest: [414, 250], pelvis: [410, 310], shoulder: [416, 224],
            frontElbow: [436, 260], frontHand: [446, 294], backElbow: [398, 262], backHand: [392, 296],
            frontKnee: [438, 344], frontAnkle: [418, 382], frontToe: [434, 388],
            backKnee: [412, 352], backAnkle: [412, 398], backToe: [432, 400]
        }
    },
    {
        opacity: 1,
        pose: {
            head: [520, 190], neck: [516, 222], chest: [512, 258], pelvis: [504, 318], shoulder: [514, 232],
            frontElbow: [552, 268], frontHand: [580, 246], backElbow: [478, 272], backHand: [462, 306],
            frontKnee: [548, 352], frontAnkle: [540, 398], frontToe: [562, 400],
            backKnee: [482, 362], backAnkle: [446, 384], backToe: [436, 370]
        }
    }
]

const floorLines = Array.from({ length: 21 }, (_, index) => index - 10)
const floorRows = [400, 412, 428, 450, 480, 520, 575]
const keyframes: Point[] = [[590, 120], [650, 70], [710, 130], [770, 80]]

//

export default function HeroArt() {
    return (
        <svg className="hero-art" viewBox="0 0 800 600" fill="none" aria-hidden="true">
            <defs>
                <radialGradient id="hero-fade" cx="50%" cy="55%" r="55%">
                    <stop offset="0" stopColor="#fff" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </radialGradient>

                <mask id="hero-mask">
                    <rect width="800" height="600" fill="url(#hero-fade)" />
                </mask>
            </defs>

            <g mask="url(#hero-mask)" stroke="currentColor">
                <g strokeOpacity="0.18">
                    {floorLines.map((offset) => (
                        <line key={offset} x1={420 + offset * 18} y1={400} x2={420 + offset * 90} y2={600} />
                    ))}

                    {floorRows.map((y) => (
                        <line key={y} x1={0} y1={y} x2={800} y2={y} />
                    ))}
                </g>

                <path
                    className="motion-arc"
                    d="M240 198 C300 176 360 170 420 176 S520 192 600 178"
                    strokeOpacity="0.6"
                    strokeDasharray="6 8"
                />

                <g strokeOpacity="0.35">
                    <path d="M560 140 C600 140 620 70 650 70 S690 130 710 130 S750 80 790 80" />

                    {keyframes.map(([x, y]) => (
                        <rect key={x} x={x - 5} y={y - 5} width="10" height="10" transform={`rotate(45 ${x} ${y})`} fill="currentColor" />
                    ))}
                </g>

                {poses.map(({ opacity, pose }) => (
                    <g key={pose.head[0]} opacity={opacity} strokeWidth="3" strokeLinecap="round">
                        {bones.map(([from, to]) => (
                            <line key={from + to} x1={pose[from][0]} y1={pose[from][1]} x2={pose[to][0]} y2={pose[to][1]} />
                        ))}

                        <circle cx={pose.head[0]} cy={pose.head[1]} r="16" />

                        {Object.entries(pose).map(([name, [x, y]]) => name !== "head" && (
                            <circle key={name} cx={x} cy={y} r="4.5" fill="var(--bg)" strokeWidth="2" />
                        ))}
                    </g>
                ))}
            </g>
        </svg>
    )
}
