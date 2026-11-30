// --> Variables <-- //
const STORAGE_KEY = "spongs_accessibility"
const THEMES = ["light", "dark"]
const COLOR_MODES = ["none", "protanopia", "deuteranopia"]

// --> Functions <-- //

// Functions 1: Ler e salvar a escolha do usuário //
export function loadAccessibility() {
    // Se nunca escolheu, segue o tema do computador
    const defaults = {
        theme: window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light",
        colorMode: "none"
    }

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))

        return {
            theme: THEMES.includes(saved?.theme) ? saved.theme : defaults.theme,
            colorMode: COLOR_MODES.includes(saved?.colorMode) ? saved.colorMode : defaults.colorMode
        }
    } catch {
        return defaults
    }
}

export function saveAccessibility(settings) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
        // navegador bloqueou o armazenamento, só não vai lembrar da escolha
    }
}

// Functions 2: Aplicar na página //
export function applyAccessibility(settings) {
    const root = document.documentElement

    root.dataset.theme = settings.theme
    root.dataset.colorMode = "none" // daltonismo desativado
}
