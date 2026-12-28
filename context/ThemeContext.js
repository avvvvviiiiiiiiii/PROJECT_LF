import { createContext, useContext, useState } from 'react'
import { useColorScheme } from 'react-native'

const ThemeContext = createContext()

export const ThemeProvider = ({ children }) => {
    const systemScheme = useColorScheme()
    const [isLight, setIsLight] = useState(true)

    const toggleTheme = () => setIsLight(prev => !prev)

    return (
        <ThemeContext.Provider value={{ isLight, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    )
}

export const useTheme = () => {
    const context = useContext(ThemeContext)
    // Fallback if provider isn't mounted (prevent crash during startup errors)
    return context || { isLight: true, toggleTheme: () => {} }
}
