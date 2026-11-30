import { ImageResponse } from "next/og"
import OrbitLogo from "@/components/orbitLogo"

//

export const alt = "Jappeto: animate any 3D rig with a single sentence"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

//

// The link preview card for every page.
export default function Image() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: 80,
                    backgroundColor: "#101014",
                    backgroundImage: "radial-gradient(circle at 85% 35%, rgba(38, 187, 255, 0.28), rgba(16, 16, 20, 0) 55%)",
                    color: "#ffffff",
                    fontFamily: "sans-serif"
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 56, letterSpacing: -2 }}>
                    <OrbitLogo size={60} />

                    <div style={{ display: "flex" }}>
                        jappeto<span style={{ color: "#26bbff" }}>.</span>
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: -2, maxWidth: 900 }}>
                        Animate any 3D rig with a single sentence.
                    </div>

                    <div style={{ fontSize: 32, color: "rgba(255, 255, 255, 0.7)" }}>
                        Text-to-motion AI for humanoids, creatures and objects. FBX and GLB.
                    </div>
                </div>
            </div>
        ),
        size
    )
}
