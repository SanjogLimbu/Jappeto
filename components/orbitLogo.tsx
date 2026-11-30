// The app/icon.svg mark, for generated images (share card, Apple touch icon).
export default function OrbitLogo({ size }: { size: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#26bbff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <circle cx="19" cy="5" r="2" />
            <circle cx="5" cy="19" r="2" />
            <path d="M5 17a8 8 0 0 1 12-12" />
            <path d="M19 7A8 8 0 0 1 7 19" />
        </svg>
    )
}
