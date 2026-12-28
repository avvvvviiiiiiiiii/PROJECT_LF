import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import S from '../../constants/SharedStyles';

const LiveCounter = ({ count, theme }) => {
    const scale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.timing(scale, { toValue: 1.15, duration: 300, useNativeDriver: true }),
            Animated.timing(scale, { toValue: 1, duration: 300, useNativeDriver: true }),
        ]).start();
    }, [count]);

    return (
        <View
            style={[styles.counterBanner, S.shadowMd, { backgroundColor: theme.surface, borderWidth: 2, borderColor: theme.border, borderRadius: 20 }]}
        >
            <View style={styles.counterLeft}>
                <View style={[styles.counterIconBox, { backgroundColor: theme.textPrimary, borderRadius: 20, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }]}>
                    <Ionicons name="checkmark" size={20} color={theme.background} />
                </View>
                <View style={{ marginLeft: 12 }}>
                    <Text style={[styles.counterLabel, { color: theme.textPrimary, fontWeight: '800', fontSize: 20 }]}>Cases Resolved</Text>
                    <Text style={[styles.counterSub, { color: theme.textSecondary, fontSize: 12 }]}>Items returned to owners</Text>
                </View>
            </View>
            <Animated.Text style={[styles.counterNumber, { color: theme.textPrimary, fontSize: 50, fontWeight: '900', transform: [{ scale }] }]}>
                {count}
            </Animated.Text>
        </View>
    );
};

const styles = StyleSheet.create({
    counterBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        marginTop: 15,
        marginBottom: 20,
        justifyContent: 'space-between',
    },
    counterLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});

export default LiveCounter;
