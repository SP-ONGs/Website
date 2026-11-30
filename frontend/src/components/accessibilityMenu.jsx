// --> Variables <-- //
import { useState } from "react"
import { loadAccessibility, saveAccessibility, applyAccessibility } from "../utils/accessibility.js"
import "../styles/accessibility.css"

// Opções do menu
const THEME_OPTIONS = [
    { id: "light", label: "Claro" },
    { id: "dark", label: "Escuro" }
]
// --> Functions <-- //

// Functions 1: Menu de acessibilidade //
export default function AccessibilityMenuComponent() {
    const [isOpen, setOpen] = useState(false)
    const [settings, setSettings] = useState(() => loadAccessibility())

    function updateSettings(changes) {
        const newSettings = { ...settings, ...changes }

        setSettings(newSettings)
        applyAccessibility(newSettings)
        saveAccessibility(newSettings)
    }

    return (
        <>
            <button
                className="accessibility_button"
                onClick={() => setOpen(previous => !previous)}
                aria-label="Abrir opções de acessibilidade"
                aria-expanded={isOpen}
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="4" r="2" />
                    <path d="M21 9h-6v13h-2v-6h-2v6H9V9H3V7h18v2z" />
                </svg>
            </button>

            {isOpen && (
                <div className="accessibility_panel" role="dialog" aria-label="Acessibilidade">
                    <h2>Acessibilidade</h2>

                    <h3>Tema</h3>
                    <div className="accessibility_options">
                        {THEME_OPTIONS.map(option => (
                            <button
                                key={option.id}
                                className="accessibility_option"
                                aria-pressed={settings.theme === option.id}
                                onClick={() => updateSettings({ theme: option.id })}
                            >{option.label}</button>
                        ))}
                    </div>
                </div>
            )}
        </>
    )
}

