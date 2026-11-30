// --> Variables <-- //
import { useState } from "react"
import { loadAccessibility, saveAccessibility, applyAccessibility } from "../utils/accessibility.js"
import "../styles/accessibility.css"

// Opções do menu
const THEME_OPTIONS = [
    { id: "light", label: "Claro" },
    { id: "dark", label: "Escuro" }
]

const COLOR_MODE_OPTIONS = [
    { id: "none", label: "Desligado" },
    { id: "protanopia", label: "Protanopia" },
    { id: "deuteranopia", label: "Deuteranopia" }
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
            <ColorFilters />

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

                    <h3>Daltonismo</h3>
                    <div className="accessibility_options">
                        {COLOR_MODE_OPTIONS.map(option => (
                            <button
                                key={option.id}
                                className="accessibility_option"
                                aria-pressed={settings.colorMode === option.id}
                                onClick={() => updateSettings({ colorMode: option.id })}
                            >{option.label}</button>
                        ))}
                    </div>

                </div>
            )}
        </>
    )
}

// Functions 2: Filtros de cor do daltonismo (usados pelo CSS) //
function ColorFilters() {
    return (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
            <defs>
                <filter id="spongs_filter_protanopia">
                    <feColorMatrix type="matrix" values="1 0 0 0 0  0.4789 0.4769 0.0442 0 0  0.5973 -0.6887 1.0914 0 0  0 0 0 1 0" />
                </filter>
                <filter id="spongs_filter_deuteranopia">
                    <feColorMatrix type="matrix" values="1 0 0 0 0  0.1628 0.7250 0.1122 0 0  0.4547 -0.6454 1.1907 0 0  0 0 0 1 0" />
                </filter>
            </defs>
        </svg>
    )
}
