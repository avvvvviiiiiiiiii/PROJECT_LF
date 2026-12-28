import React, { useRef, useState } from 'react';
import { Animated, View, StyleSheet } from 'react-native';

const CollapsibleScreen = ({ header, children, contentContainerStyle, ...scrollViewProps }) => {
    const scrollY = useRef(new Animated.Value(0)).current;
    const [headerHeight, setHeaderHeight] = useState(130); // Default estimate

    // diffClamp hides header on scroll down, shows on scroll up (YouTube style)
    const scrollYClamped = Animated.diffClamp(scrollY, 0, headerHeight);
    
    const translateY = scrollYClamped.interpolate({
        inputRange: [0, headerHeight],
        outputRange: [0, -headerHeight],
    });

    return (
        <View style={styles.container}>
            <Animated.ScrollView
                style={styles.scrollView}
                contentContainerStyle={[
                    contentContainerStyle,
                    { paddingTop: headerHeight + 5 } // Ensure content starts below header
                ]}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                {...scrollViewProps}
            >
                {children}
            </Animated.ScrollView>

            <Animated.View 
                style={[
                    styles.headerContainer, 
                    { transform: [{ translateY }] }
                ]}
                onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}
            >
                {header}
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    headerContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
    }
});

export default CollapsibleScreen;
