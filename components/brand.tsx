import Link from "next/link"
import { Orbit } from "lucide-react"

//

export default function Brand() {
    return (
        <Link href="/" className="brand">
            <Orbit size={29} /> jappeto<span>.</span>
        </Link>
    )
}
