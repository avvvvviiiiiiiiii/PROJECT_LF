import { Stack } from 'expo-router'
import { StatusBar } from 'react-native'
import { getTheme } from '../../constants/Colour'
import { useTheme } from '../../context/ThemeContext'

const AuthLayout = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)

    return (
        <>
            <StatusBar barStyle={isLight ? 'dark-content' : 'light-content'} />
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: theme.surface },
                    headerTintColor: theme.textPrimary,
                    headerShadowVisible: false,
                }}
            >
                <Stack.Screen name="login" options={{ headerShown: false }} />
                <Stack.Screen name="signup" options={{ headerShown: false }} />
            </Stack>
        </>
    )
}

export default AuthLayout
