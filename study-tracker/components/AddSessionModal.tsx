import React, { useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    View,
    Text,
    TextInput,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import {Subject} from "@/types";


type AddSessionModalProps = {
    visible: boolean;
    onClose: () => void;
    onSubmit: (data: { subjectId: string; duration: number; note: string }) => void;
    subjects: Subject[];
    getRemainingMinutes: (subjectId: string) => number;
};

export function AddSessionModal({ visible, onClose, onSubmit, subjects, getRemainingMinutes }: AddSessionModalProps) {
    const [subjectId, setSubjectId] = useState("");
    const [note, setNote] = useState("");
    const [durationMinutesText, setDurationMinutesText] = useState("");

    const selectedSubject = subjects.find((subject) => subject.id === subjectId);
    const sessionTime = Number(durationMinutesText);
    const hasValidDuration = Number.isFinite(sessionTime) && Number.isInteger(sessionTime) && sessionTime > 0;
    const remainingMinutes = selectedSubject ? getRemainingMinutes(selectedSubject.id) : 0;
    const withinRemainingLimit = !!selectedSubject && hasValidDuration && sessionTime <= remainingMinutes;
    const isValid =
        subjects.length > 0 &&
        subjectId.length > 0 &&
        withinRemainingLimit;

    const handleCancel = () => {
        setSubjectId("");
        setNote("");
        setDurationMinutesText("");
        onClose();
    };

    const handleSave = () => {
        if (!isValid) return;

        onSubmit({
            subjectId: subjectId.trim(),
            duration: Number(durationMinutesText),
            note: note.trim(),
        });

        setSubjectId("");
        setDurationMinutesText("");
        setNote("");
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
                            <Text style={styles.title}>Add Session</Text>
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
                                <Text style={styles.label}>Select subject</Text>

                                {subjects.length === 0 ? (
                                    <Text style={styles.emptyText}>No subjects available. Create a subject first.</Text>
                                ) : (
                                    <View style={styles.subjectList}>
                                        {subjects.map((subject) => {
                                            const selected = subject.id === subjectId;
                                            return (
                                                <Pressable
                                                    key={subject.id}
                                                    style={[styles.subjectItem, selected && styles.subjectItemSelected]}
                                                    onPress={() => setSubjectId(subject.id)}
                                                >
                                                    <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                                                        {selected && <View style={styles.radioInner} />}
                                                    </View>

                                                    <View style={[styles.subjectColorDot, { backgroundColor: subject.color }]} />
                                                    <Text style={styles.subjectText}>{subject.name}</Text>
                                                </Pressable>
                                            );
                                        })}
                                    </View>
                                )}
                                <TextInput
                                    value={durationMinutesText}
                                    onChangeText={setDurationMinutesText}
                                    keyboardType="numeric"
                                    placeholder="Session time (minutes)"
                                    style={styles.input}
                                    editable={subjects.length > 0}
                                />
                                {selectedSubject ? (
                                    <Text style={styles.helperText}>
                                        Remaining for {selectedSubject.name}: {remainingMinutes} min
                                    </Text>
                                ) : null}
                                {selectedSubject && hasValidDuration && sessionTime > remainingMinutes ? (
                                    <Text style={styles.errorText}>
                                        Session exceeds remaining weekly time for this subject.
                                    </Text>
                                ) : null}
                                <TextInput
                                    value={note}
                                    onChangeText={setNote}
                                    placeholder="Notes"
                                    style={[styles.input, styles.notesInput]}
                                    multiline
                                    numberOfLines={4}
                                    textAlignVertical="top"
                                    editable={subjects.length > 0}
                                />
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
    notesInput: {
        minHeight: 96,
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
    emptyText: {
        color: "#6b7280",
        fontSize: 13,
    },
    helperText: {
        color: "#6b7280",
        fontSize: 13,
    },
    errorText: {
        color: "#b91c1c",
        fontSize: 13,
        fontWeight: "600",
    },
    subjectList: {
        gap: 8,
    },
    subjectItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderWidth: 1,
        borderColor: "#d1d5db",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    subjectItemSelected: {
        borderColor: "#4F46E5",
        backgroundColor: "#eef2ff",
    },
    radioOuter: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: "#9ca3af",
        alignItems: "center",
        justifyContent: "center",
    },
    radioOuterSelected: {
        borderColor: "#4F46E5",
    },
    radioInner: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#4F46E5",
    },
    subjectColorDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    subjectText: {
        fontSize: 15,
        color: "#111827",
        fontWeight: "500",
    },
});
