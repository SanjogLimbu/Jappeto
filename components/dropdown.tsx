"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Check, ChevronDown } from "lucide-react"

//

type Props<T> = {
    label: string
    value: T
    options: { value: T, label: string }[]
    onChange: (value: T) => void
}

//

// A styled single-choice dropdown with the listbox keyboard pattern (arrows, Home/End, Enter, Escape).
export default function Dropdown<T extends string | number>({ label, value, options, onChange }: Props<T>) {
    const id = useId()
    const [open, setOpen] = useState(false)
    const [active, setActive] = useState(0)
    const root = useRef<HTMLDivElement>(null)
    const list = useRef<HTMLUListElement>(null)
    const selected = options.findIndex((option) => option.value === value)

    useEffect(() => {
        if (!open) {
            return
        }


        function close(event: MouseEvent) {
            if (!root.current?.contains(event.target as Node)) {
                setOpen(false)
            }
        }

        document.addEventListener("mousedown", close)
        list.current?.focus()

        return () => document.removeEventListener("mousedown", close)
    }, [open])

    function show() {
        setActive(Math.max(selected, 0))
        setOpen(true)
    }

    function choose(index: number) {
        onChange(options[index].value)
        setOpen(false)
        root.current?.querySelector("button")?.focus()
    }

    function onListKey(event: React.KeyboardEvent) {
        const moves: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 }

        if (event.key in moves) {
            event.preventDefault()
            setActive(Math.min(Math.max(moves[event.key], 0), options.length - 1))
        }
        else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            choose(active)
        }
        else if (event.key === "Escape" || event.key === "Tab") {
            setOpen(false)
            root.current?.querySelector("button")?.focus()
        }
    }

    return (
        <div className="dropdown" ref={root}>
            <span className="dropdown-label" id={`${id}-label`}>{label}</span>

            <div className="dropdown-anchor">
                <button
                    type="button"
                    className="dropdown-button"
                    onClick={() => (open ? setOpen(false) : show())}
                    onKeyDown={(event) => {
                        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                            event.preventDefault()
                            show()
                        }
                    }}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-labelledby={`${id}-label`}
                >
                    {options[selected]?.label}
                    <ChevronDown size={14} className={open ? "dropdown-chevron open" : "dropdown-chevron"} />
                </button>

                {open && (
                    <ul
                        ref={list}
                        className="dropdown-menu"
                        role="listbox"
                        tabIndex={-1}
                        aria-labelledby={`${id}-label`}
                        aria-activedescendant={`${id}-option-${active}`}
                        onKeyDown={onListKey}
                    >
                        {options.map((option, index) => (
                            <li
                                key={option.value}
                                id={`${id}-option-${index}`}
                                role="option"
                                aria-selected={index === selected}
                                className={index === active ? "dropdown-option active" : "dropdown-option"}
                                onMouseEnter={() => setActive(index)}
                                onClick={() => choose(index)}
                            >
                                {option.label}
                                {index === selected && <Check size={14} />}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}
