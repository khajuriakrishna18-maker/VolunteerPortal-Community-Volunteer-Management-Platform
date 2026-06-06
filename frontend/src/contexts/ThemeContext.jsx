import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    const [isDarkMode, setIsDarkMode] = useState(() => {
        // Check localStorage for saved preference
        try {
            const saved = localStorage.getItem('darkMode');
            console.log('Initial darkMode from localStorage:', saved);
            return saved === 'true';
        } catch (error) {
            console.error('Error reading localStorage:', error);
            return false;
        }
    });

    useEffect(() => {
        // Update document class and localStorage when dark mode changes
        console.log('Dark mode changed to:', isDarkMode);
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('darkMode', 'true');
            console.log('Dark mode enabled');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('darkMode', 'false');
            console.log('Dark mode disabled');
        }
    }, [isDarkMode]);

    const toggleDarkMode = () => {
        console.log('Toggle dark mode clicked! Current state:', isDarkMode);
        setIsDarkMode(prev => !prev);
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
