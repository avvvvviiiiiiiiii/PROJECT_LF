import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image, Dimensions } from 'react-native';
import { getTheme } from '../../constants/Colour';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

const LoadingScreen = () => {
    const { isLight } = useTheme();
    const theme = getTheme(isLight);
    
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.loop(
                Animated.sequence([
                    Animated.timing(progressAnim, {
                        toValue: 1,
                        duration: 1500,
                        useNativeDriver: false,
                    }),
                    Animated.timing(progressAnim, {
                        toValue: 0,
                        duration: 0,
                        useNativeDriver: false,
                    })
                ])
            ).start()
        ]).start();
    }, []);

    const progressWidth = progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%']
    });

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
                {/* Logo Placeholder - User can replace this with their actual logo in assets */}
                <View style={[styles.logoContainer, { borderColor: theme.border }]}>
                    <Image 
                        source={require('../../assets/culf_logo.png')} 
                        style={styles.logo}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.textContainer}>
                    <Text style={[styles.title, { color: theme.textPrimary }]}>CULF</Text>
                    <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Initializing Engine...</Text>
                </View>

                {/* Animated Progress Bar */}
                <View style={styles.progressContainer}>
                    <View style={[styles.progressBarBg, { backgroundColor: theme.surface }]}>
                        <Animated.View 
                            style={[
                                styles.progressBarFill, 
                                { 
                                    backgroundColor: theme.primary,
                                    width: progressWidth 
                                }
                            ]} 
                        />
                    </View>
                    <View class="flex flex-row justify-between mt-2">
                        <Text style={[styles.statusText, { color: theme.textSecondary }]}>Node: 01</Text>
                        <Text style={[styles.statusText, { color: theme.textSecondary }]}>SECURE</Text>
                    </View>
                </View>
            </Animated.View>

            {/* Bottom Credit */}
            <View style={styles.footer}>
                <Text style={[styles.footerText, { color: theme.textSecondary }]}>POWERED BY ANTIGRAVITY</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        width: '100%',
        paddingHorizontal: 40,
    },
    logoContainer: {
        width: 120,
        height: 120,
        borderRadius: 30,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: '#fff',
        overflow: 'hidden'
    },
    logo: {
        width: 100,
        height: 100,
    },
    textContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: 2,
    },
    subtitle: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 4,
        marginTop: 5,
        opacity: 0.6,
    },
    progressContainer: {
        width: '100%',
        maxWidth: 200,
    },
    progressBarBg: {
        height: 4,
        width: '100%',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 2,
    },
    statusText: {
        fontSize: 8,
        fontWeight: '800',
        marginTop: 6,
        letterSpacing: 1,
    },
    footer: {
        position: 'absolute',
        bottom: 40,
    },
    footerText: {
        fontSize: 9,
        fontWeight: '900',
        letterSpacing: 3,
        opacity: 0.3,
    }
});

export default LoadingScreen;
