/**
 * SharedComponents.jsx
 * ────────────────────
 * UI sub-components that are identical in found.jsx and lost.jsx:
 *   • CATEGORIES  — master list of item categories
 *   • CategoryPicker — typeahead combobox for picking a category
 *   • InputField     — labelled text-input row
 *   • SafetyBanner   — fraud / safety guidelines banner
 *
 * Import example:
 *   import { CATEGORIES, CategoryPicker, InputField, SafetyBanner }
 *     from '../../constants/SharedComponents'
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import {
    View, Text, TextInput, TouchableOpacity, ScrollView, Modal, StyleSheet,
    Animated, Dimensions, Easing, TouchableWithoutFeedback, KeyboardAvoidingView, Platform
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import S from './SharedStyles'

// ── InfoTooltip ────────────────────────────────────────────────────────────────
// A small ⓘ icon that, when tapped, animates a speech-bubble tooltip into view.
// Props:
//   text  — the info text to show inside the tooltip
//   color — accent colour for the icon (optional, default #0be1e1)

export const InfoTooltip = ({ text, color = '#0be1e1' }) => {
    const [visible, setVisible] = useState(false)
    const fadeAnim = useRef(new Animated.Value(0)).current
    const scaleAnim = useRef(new Animated.Value(0.85)).current

    const show = useCallback(() => {
        setVisible(true)
        Animated.parallel([
            Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 6 }),
            Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
        ]).start()
    }, [fadeAnim, scaleAnim])

    const hide = useCallback(() => {
        setVisible(false) // Instant dismiss
        scaleAnim.setValue(0.85)
        fadeAnim.setValue(0)
    }, [fadeAnim, scaleAnim])

    return (
        <View style={{ position: 'relative' }}>
            <TouchableOpacity
                onPress={visible ? hide : show}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={tipSt.iconBtn}
                activeOpacity={0.7}
            >
                <Ionicons
                    name={visible ? 'information-circle' : 'information-circle-outline'}
                    size={16}
                    color={visible ? color : color + 'aa'}
                />
            </TouchableOpacity>

            {visible && (
                <Modal transparent animationType="none" onRequestClose={hide}>
                    <TouchableWithoutFeedback onPress={hide}>
                        <View style={tipSt.backdrop}>
                            <TouchableWithoutFeedback onPress={() => {}}>
                                <Animated.View
                                    style={[
                                        tipSt.bubble,
                                        {
                                            opacity: fadeAnim,
                                            transform: [{ scale: scaleAnim }],
                                            borderColor: color + '55',
                                        },
                                    ]}
                                >
                                    <View style={[tipSt.iconHeader, { backgroundColor: color + '20' }]}>
                                        <Ionicons name="information-circle" size={18} color={color} />
                                        <Text style={[tipSt.headerText, { color }]}>Field Info</Text>
                                        <TouchableOpacity onPress={hide} style={{ marginLeft: 'auto' }}>
                                            <Ionicons name="close" size={18} color="#888" />
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={tipSt.bubbleText}>{text}</Text>
                                </Animated.View>
                            </TouchableWithoutFeedback>
                        </View>
                    </TouchableWithoutFeedback>
                </Modal>
            )}
        </View>
    )
}

const tipSt = StyleSheet.create({
    iconBtn: {
        padding: 2,
        borderRadius: 10,
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.35)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 28,
    },
    bubble: {
        backgroundColor: '#1a1a2e',
        borderRadius: 18,
        padding: 0,
        width: '100%',
        maxWidth: 340,
        borderWidth: 1.5,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.35,
        shadowRadius: 18,
        elevation: 14,
    },
    iconHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.08)',
    },
    headerText: {
        fontSize: 13,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    bubbleText: {
        fontSize: 14,
        color: '#e0e0e0',
        lineHeight: 21,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontWeight: '500',
    },
})

// ── Dimensions ────────────────────────────────────────────────────────────────
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window')

// ── Floating Background ────────────────────────────────────────────────────────
// College-themed emoji icons that float gently behind screen content.
const COLLEGE_ICONS = [
    '🎒', '📚', '🔑', '📝', '💻', '📱', '🎓', '🖊️',
    '📐', '🔍', '💳', '🎵', '⌚', '🧢', '📓', '🎧',
    '📌', '🔒', '🎒', '📚',
]

export const FloatingBackground = ({ theme }) => {
    const items = useMemo(() => {
        return Array.from({ length: 18 }, (_, i) => ({
            id: i,
            icon: COLLEGE_ICONS[i % COLLEGE_ICONS.length],
            x: Math.random() * SCREEN_W,
            y: Math.random() * SCREEN_H,
            size: 16 + Math.random() * 26,       // 16–42px
            duration: 4000 + Math.random() * 5000, // 4–9s per cycle
            delay: Math.random() * 4000,
            drift: 10 + Math.random() * 18,        // float distance
            opacity: 0.045 + Math.random() * 0.07, // 4.5–11.5%
        }))
    }, [])

    const anims = useRef(items.map(() => new Animated.Value(0))).current

    useEffect(() => {
        const loops = anims.map((anim, i) => {
            const item = items[i]
            return Animated.loop(
                Animated.sequence([
                    Animated.delay(item.delay),
                    Animated.timing(anim, {
                        toValue: 1,
                        duration: item.duration,
                        easing: Easing.inOut(Easing.sin),
                        useNativeDriver: false, // Fix: native driver + keyboard layout = flicker on Android
                    }),
                    Animated.timing(anim, {
                        toValue: 0,
                        duration: item.duration,
                        easing: Easing.inOut(Easing.sin),
                        useNativeDriver: false,
                    }),
                ])
            )
        })
        loops.forEach(l => l.start())
        return () => loops.forEach(l => l.stop())
    }, [])

    return (
        <View
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
        >
            {items.map((item, i) => {
                const translateY = anims[i].interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -item.drift],
                })
                const rotate = anims[i].interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '12deg'],
                })
                return (
                    <Animated.Text
                        key={item.id}
                        style={{
                            position: 'absolute',
                            left: item.x,
                            top: item.y,
                            fontSize: item.size,
                            opacity: item.opacity,
                            transform: [{ translateY }, { rotate }],
                        }}
                    >
                        {item.icon}
                    </Animated.Text>
                )
            })}
        </View>
    )
}


// ── Master category list ───────────────────────────────────────────────────────

export const CATEGORIES = [
    'Wallet/Purse', 'Phone', 'Bag/Backpack', 'Keys', 'Documents/Books',
    'Laptop/Tablet', 'Charger/Cable', 'Earbuds/Headphones', 'Water Bottle',
    'ID/Access Card', 'Clothing', 'Eyewear/Glasses', 'Other',
]

// ── CategoryPicker ─────────────────────────────────────────────────────────────
// A typeahead combobox that lets the user type or tap to pick a category.
// Props:
//   value        — current text value (controlled)
//   onChange     — (text) => void
//   theme        — theme colour object
//   accentColor  — highlight colour for border / chevron

export const CategoryPicker = ({ value, onChange, theme, accentColor, tooltip, tooltipColor }) => {
    const [open, setOpen] = useState(false)
    const filtered = value.trim()
        ? CATEGORIES.filter(c => c.toLowerCase().includes(value.toLowerCase()))
        : CATEGORIES

    return (
        <View style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <Text style={[S.fieldLabel, { color: theme.textPrimary, marginBottom: 0 }]}>ITEM CATEGORY</Text>
                {tooltip && <InfoTooltip text={tooltip} color={tooltipColor || theme.primary} />}
            </View>
            <TouchableOpacity
                style={[
                    S.inputWrap,
                    {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                    }
                ]}
                onPress={() => setOpen(true)}
                activeOpacity={0.8}
            >
                <Ionicons name="pricetag-outline" size={16} color={value ? accentColor : theme.textSecondary} style={{ marginRight: 8 }} />
                <Text style={[S.input, { color: value ? theme.textPrimary : theme.textSecondary, flex: 1, fontSize: 15 }]}>
                    {value || "Tap to pick a category…"}
                </Text>
                {value !== '' && (
                    <TouchableOpacity onPress={(e) => { e.stopPropagation(); onChange(''); }} style={{ padding: 4 }}>
                        <Ionicons name="close-circle" size={16} color={theme.textSecondary} />
                    </TouchableOpacity>
                )}
                <Ionicons name="chevron-down" size={16} color={theme.textSecondary} style={{ paddingLeft: 4 }} />
            </TouchableOpacity>

            {open && (
                <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
                    <TouchableWithoutFeedback onPress={() => setOpen(false)}>
                        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                            <KeyboardAvoidingView
                                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                                style={{ width: '100%' }}
                            >
                                <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                                    <View style={{ backgroundColor: theme.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden', maxHeight: SCREEN_H * 0.7 }}>
                                        {/* Header */}
                                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                                            <Text style={{ fontSize: 18, fontWeight: '700', color: theme.textPrimary }}>Select Category</Text>
                                            <TouchableOpacity onPress={() => setOpen(false)} style={{ padding: 4 }}>
                                                <Ionicons name="close-circle" size={24} color={theme.textSecondary} />
                                            </TouchableOpacity>
                                        </View>

                                        {/* List */}
                                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                                            {CATEGORIES.map((cat, idx) => {
                                                const isSelected = value === cat;
                                                return (
                                                    <TouchableOpacity
                                                        key={cat}
                                                        style={{
                                                            flexDirection: 'row',
                                                            alignItems: 'center',
                                                            paddingVertical: 16,
                                                            paddingHorizontal: 20,
                                                            borderBottomWidth: idx === CATEGORIES.length - 1 ? 0 : 1,
                                                            borderBottomColor: theme.border,
                                                            backgroundColor: isSelected ? accentColor + '15' : 'transparent'
                                                        }}
                                                        activeOpacity={0.7}
                                                        onPress={() => {
                                                            onChange(cat);
                                                            setOpen(false);
                                                        }}
                                                    >
                                                        <Ionicons
                                                            name="pricetag-outline"
                                                            size={18}
                                                            color={isSelected ? accentColor : theme.textSecondary}
                                                            style={{ marginRight: 12 }}
                                                        />
                                                        <Text style={{
                                                            fontSize: 16,
                                                            fontWeight: isSelected ? '700' : '500',
                                                            color: isSelected ? theme.textPrimary : theme.textSecondary,
                                                            flex: 1
                                                        }}>
                                                            {cat}
                                                        </Text>
                                                        {isSelected && (
                                                            <Ionicons name="checkmark-circle" size={20} color={accentColor} />
                                                        )}
                                                    </TouchableOpacity>
                                                )
                                            })}
                                        </ScrollView>
                                    </View>
                                </TouchableWithoutFeedback>
                            </KeyboardAvoidingView>
                        </View>
                    </TouchableWithoutFeedback>
                </Modal>
            )}
        </View>
    )
}

// ── InputField ────────────────────────────────────────────────────────────────
// A labelled, icon-prefixed TextInput row.
// Props: label, icon (Ionicons name), value, onChange, placeholder,
//        theme, multiline?, keyboardType?

export const InputField = ({ label, icon, value, onChange, placeholder, theme, multiline, keyboardType, tooltip, tooltipColor }) => {
    const [isFocused, setIsFocused] = useState(false)
    const inputRef = useRef(null)

    return (
        <View style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <Text style={[S.fieldLabel, { color: theme.textPrimary, marginBottom: 0 }]}>{label}</Text>
                {tooltip && <InfoTooltip text={tooltip} color={tooltipColor || theme.primary} />}
            </View>
            <TouchableOpacity
                activeOpacity={1}
                onPress={() => inputRef.current?.focus()}
                style={[
                    S.inputWrap,
                    {
                        backgroundColor: theme.surface,
                        borderColor: isFocused ? theme.primary : theme.border
                    },
                    isFocused && S.shadowSm
                ]}
            >
                <Ionicons name={icon} size={16} color={isFocused ? theme.primary : theme.textSecondary} style={{ marginRight: 8 }} />
                <TextInput
                    ref={inputRef}
                    style={[S.input, { color: theme.textPrimary, fontSize: 15, paddingVertical: 4 }, multiline && { height: 100, textAlignVertical: 'top', paddingTop: 8 }]}
                    placeholder={placeholder}
                    placeholderTextColor={theme.textSecondary}
                    value={value}
                    onChangeText={onChange}
                    multiline={multiline}
                    keyboardType={keyboardType || 'default'}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />
            </TouchableOpacity>
        </View>
    )
}

// ── SafetyBanner ──────────────────────────────────────────────────────────────
// The red fraud/safety guidelines block shown in claim modals.

export const SafetyBanner = ({ theme }) => (
    <View style={[S.safetyBanner, { backgroundColor: theme.error + '11', borderColor: theme.error + '44' }]}>
        <View style={S.safetyHeader}>
            <Ionicons name="shield-half" size={16} color={theme.error} />
            <Text style={[S.safetyTitle, { color: theme.error }]}>SAFETY GUIDELINES</Text>
        </View>
        <Text style={[S.safetyText, { color: theme.textSecondary }]}>
            {'• '}<Text style={{ fontWeight: '700', color: theme.textPrimary }}>No Advance Payments:</Text>
            {' Never pay for courier or "tips" before meeting.\n'}
            {'• '}<Text style={{ fontWeight: '700', color: theme.textPrimary }}>Meet in Public:</Text>
            {' Coordinate handovers in busy campus areas.\n'}
            {'• '}<Text style={{ fontWeight: '700', color: theme.textPrimary }}>Privacy:</Text>
            {" Don't share full ID cards or home addresses in chat."}
        </Text>
    </View>
)

// ── DatePickerModal ────────────────────────────────────────────────────────────
// A pure-JS calendar date picker modal — no native modules, works in Expo Go.
// Props:
//   visible      — boolean
//   onClose      — () => void
//   value        — Date object (selected date)
//   onChange     — (Date) => void — called when a day is tapped
//   accentColor  — highlight colour for selected day & nav buttons
//   theme        — theme colour object
//   maxDate?     — Date (defaults to today — can't pick future)

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
]

export const DatePickerModal = ({ visible, onClose, value, onChange, accentColor, theme, maxDate }) => {
    const today = maxDate || new Date()
    const initial = value instanceof Date ? value : today

    const [viewYear, setViewYear] = useState(initial.getFullYear())
    const [viewMonth, setViewMonth] = useState(initial.getMonth())

    // Update view when modal opens with a different value
    useEffect(() => {
        if (visible) {
            const v = value instanceof Date ? value : today
            setViewYear(v.getFullYear())
            setViewMonth(v.getMonth())
        }
    }, [visible, value])

    // Navigate months
    const prevMonth = () => {
        if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) }
        else setViewMonth(m => m - 1)
    }
    const nextMonth = () => {
        const nY = viewMonth === 11 ? viewYear + 1 : viewYear
        const nM = viewMonth === 11 ? 0 : viewMonth + 1
        // Block future months
        if (nY > today.getFullYear() || (nY === today.getFullYear() && nM > today.getMonth())) return
        setViewMonth(nM); if (viewMonth === 11) setViewYear(y => y + 1)
    }

    // Build days grid
    const firstDay = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < firstDay; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(d)
    while (cells.length % 7 !== 0) cells.push(null)

    const selDay = value instanceof Date ? value.getDate() : null
    const selMonth = value instanceof Date ? value.getMonth() : null
    const selYear = value instanceof Date ? value.getFullYear() : null

    const isFuture = (d) => {
        const dt = new Date(viewYear, viewMonth, d)
        dt.setHours(0, 0, 0, 0)
        const t = new Date(today); t.setHours(0, 0, 0, 0)
        return dt > t
    }

    const isSelected = (d) => d && d === selDay && viewMonth === selMonth && viewYear === selYear
    const atNextMonthLimit = () => {
        const nM = viewMonth === 11 ? 0 : viewMonth + 1
        const nY = viewMonth === 11 ? viewYear + 1 : viewYear
        return nY > today.getFullYear() || (nY === today.getFullYear() && nM > today.getMonth())
    }

    const rows = []
    for (let r = 0; r < cells.length / 7; r++) rows.push(cells.slice(r * 7, r * 7 + 7))

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <TouchableOpacity style={cal.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} onPress={e => e.stopPropagation()}>
                    <View style={[cal.card, { backgroundColor: theme.surface }]}>
                        {/* Header */}
                        <View style={cal.header}>
                            <TouchableOpacity onPress={prevMonth} style={cal.navBtn}>
                                <Ionicons name="chevron-back" size={20} color={accentColor} />
                            </TouchableOpacity>
                            <Text style={[cal.monthTitle, { color: theme.textPrimary }]}>
                                {MONTHS[viewMonth]} {viewYear}
                            </Text>
                            <TouchableOpacity onPress={nextMonth} style={cal.navBtn} disabled={atNextMonthLimit()}>
                                <Ionicons name="chevron-forward" size={20} color={atNextMonthLimit() ? theme.border : accentColor} />
                            </TouchableOpacity>
                        </View>

                        {/* Day names */}
                        <View style={cal.dayNamesRow}>
                            {DAYS.map(d => (
                                <Text key={d} style={[cal.dayName, { color: theme.textSecondary }]}>{d}</Text>
                            ))}
                        </View>

                        {/* Day grid */}
                        {rows.map((row, ri) => (
                            <View key={ri} style={cal.weekRow}>
                                {row.map((day, ci) => {
                                    const future = day && isFuture(day)
                                    const selected = isSelected(day)
                                    return (
                                        <TouchableOpacity
                                            key={ri + '_' + ci}
                                            style={[
                                                cal.dayCell,
                                                selected && { backgroundColor: accentColor, borderRadius: 22 },
                                            ]}
                                            onPress={() => {
                                                if (!day || future) return
                                                onChange(new Date(viewYear, viewMonth, day))
                                                onClose()
                                            }}
                                            disabled={!day || future}
                                        >
                                            <Text style={[
                                                cal.dayText,
                                                { color: selected ? '#fff' : future ? theme.border : theme.textPrimary },
                                                selected && { fontWeight: '700' },
                                            ]}>
                                                {day || ''}
                                            </Text>
                                        </TouchableOpacity>
                                    )
                                })}
                            </View>
                        ))}

                        {/* Footer */}
                        <TouchableOpacity
                            style={[cal.cancelBtn, { borderColor: theme.border }]}
                            onPress={onClose}
                        >
                            <Text style={[cal.cancelText, { color: theme.textSecondary }]}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    )
}

const cal = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 18,
        width: 320,
        elevation: 10,
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 16,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    navBtn: { padding: 6 },
    monthTitle: { fontSize: 16, fontWeight: '700' },
    dayNamesRow: { flexDirection: 'row', marginBottom: 4 },
    dayName: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700' },
    weekRow: { flexDirection: 'row', marginBottom: 2 },
    dayCell: {
        flex: 1, height: 38,
        alignItems: 'center', justifyContent: 'center',
    },
    dayText: { fontSize: 14 },
    cancelBtn: {
        marginTop: 12,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        alignItems: 'center',
    },
    cancelText: { fontSize: 14, fontWeight: '600' },
})
