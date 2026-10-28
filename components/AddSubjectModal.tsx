import React, { useMemo, useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    Alert,
    View,
    Text,
    TextInput,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import { COLORS } from "@/Constants/Colors";

type AddSubjectModalProps = {
    visible: boolean;
    onClose: () => void;
    onSubmit: (data: { name: string; weeklyGoal: number; color: string }) => void;
};

export function AddSubjectModal({ visible, onClose, onSubmit }: AddSubjectModalProps) {
    const palette = Object.values(COLORS);
    const defaultColor = COLORS.default ?? palette[0];

    const [color, setColor] = useState(defaultColor);
    const [name, setName] = useState("");
    const [hoursText, setHoursText] = useState("");


    const weeklyGoal = useMemo(() => Number(hoursText), [hoursText]);
    const isOverStudyLimit = Number.isFinite(weeklyGoal) && weeklyGoal > 999;
    const isValid = name.trim().length > 0 && Number.isFinite(weeklyGoal) && weeklyGoal > 0 && weeklyGoal <= 999;

    const handleCancel = () => {
        setName("");
        setHoursText("");
        setColor("#4F46E5");
        onClose();
    };

    const handleSave = () => {
        if (isOverStudyLimit) {
            Alert.alert("Too many hours", "You will not study this much.");
            return;
        }

        if (!isValid) return;

        onSubmit({
            name: name.trim(),
            weeklyGoal,
            color,
        });

        setName("");
        setHoursText("");
        setColor(color);
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleCancel}
            statusBarTranslucent
        >

            <Pressable style={styles.backdrop} onPress={handleCancel}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                    style={styles.centerWrap}
                >
                    <Pressable style={styles.card} onPress={() => {}}>
                        <View style={styles.header}>
                            <Text style={styles.title}>Add Subject</Text>
                            <Pressable onPress={handleCancel}>
                                <Text style={styles.closeText}>Close</Text>
                            </Pressable>
                        </View>

                        <ScrollView
                            style={styles.formScroll}
                            contentContainerStyle={styles.formContent}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={styles.body}>
                                <TextInput
                                    value={name}
                                    onChangeText={setName}
                                    placeholder="Subject name (e.g. Math)"
                                    style={styles.input}
                                />
                                <TextInput
                                    value={hoursText}
                                    onChangeText={setHoursText}
                                    keyboardType="numeric"
                                    placeholder="Weekly goal (hours)"
                                    style={styles.input}
                                />
                                {isOverStudyLimit ? (
                                    <Text style={styles.errorText}>You will not study this much.</Text>
                                ) : null}
                                <Text style={styles.label}>Pick a color</Text>
                                <View style={styles.colorRow}>
                                    {palette.map((c) => {
                                        const selected = c === color;
                                        return (
                                            <Pressable
                                                key={c}
                                                onPress={() => setColor(c)}
                                                style={[
                                                    styles.swatch,
                                                    { backgroundColor: c },
                                                    selected && styles.swatchSelected,
                                                ]}
                                            />
                                        );
                                    })}
                                </View>
                            </View>

                            <View style={styles.footer}>
                                <Pressable style={[styles.button, styles.cancelBtn]} onPress={handleCancel}>
                                    <Text style={styles.cancelText}>Cancel</Text>
                                </Pressable>
                                <Pressable
                                    style={[styles.button, styles.saveBtn, !isValid && styles.disabledBtn]}
                                    onPress={handleSave}
                                    disabled={!isValid}
                                >
                                    <Text style={styles.saveText}>Save</Text>
                                </Pressable>
                            </View>
                        </ScrollView>
                    </Pressable>
                </KeyboardAvoidingView>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
    },
    centerWrap: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    card: {
        width: "100%",
        maxWidth: 360,
        maxHeight: "90%",
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 16,
        gap: 12,
    },
    formScroll: {
        flexGrow: 0,
    },
    formContent: {
        gap: 12,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    title: {
        fontSize: 18,
        fontWeight: "700",
    },
    closeText: {
        color: "#6b7280",
        fontWeight: "600",
    },
    body: {
        gap: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    footer: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 10,
        marginTop: 4,
    },
    button: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
    },
    cancelBtn: {
        backgroundColor: "#f3f4f6",
    },
    saveBtn: {
        backgroundColor: "#4F46E5",
    },
    disabledBtn: {
        opacity: 0.5,
    },
    cancelText: {
        color: "#111827",
        fontWeight: "600",
    },
    saveText: {
        color: "#fff",
        fontWeight: "700",
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#374151",
    },
    errorText: {
        color: "#b91c1c",
        fontSize: 13,
        fontWeight: "600",
    },
    colorRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 4,
    },
    swatch: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#d1d5db",
    },
    swatchSelected: {
        borderWidth: 3,
        borderColor: "#111827",
    },
});
