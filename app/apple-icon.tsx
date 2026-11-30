import { ImageResponse } from "next/og"
import OrbitLogo from "@/components/orbitLogo"

//

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

//

// Home screen icon, also the raster logo in the Organization structured data.
export default function Icon() {
    return new ImageResponse(
        (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#101014" }}>
                <OrbitLogo size={120} />
            </div>
        ),
        size
    )
}
