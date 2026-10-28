import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { StudySession } from "@/types";

type SessionCardProps = {
    studySession: StudySession;
    subjectName: string;
    subjectColor: string;
    onDelete: (id: string) => void;
};

export function SessionCard({ studySession, subjectName, subjectColor, onDelete }: SessionCardProps) {
    return (
        <View style={[styles.card, { borderLeftColor: subjectColor }]}>
            <View style={styles.info}>
                <Text style={styles.title}>Subject: {subjectName}</Text>
                <Text style={styles.meta}>Duration: {studySession.duration} min</Text>
                <Text style={styles.meta}>
                    Date: {new Date(studySession.date).toLocaleString()}
                </Text>
                {studySession.note ? <Text style={styles.note}>Note: {studySession.note}</Text> : null}
            </View>

            <Pressable
                onPress={() => onDelete(studySession.id)}
                style={styles.deleteButton}
                hitSlop={8}
            >
                <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: "100%",
        backgroundColor: "#fff",
        borderRadius: 12,
        borderLeftWidth: 8,
        padding: 14,
        marginBottom: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",

        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 2,
    },
    info: {
        flex: 1,
        paddingRight: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
    },
    meta: {
        marginTop: 4,
        fontSize: 14,
        color: "#4b5563",
    },
    note: {
        marginTop: 6,
        fontSize: 14,
        color: "#1f2937",
    },
    deleteButton: {
        backgroundColor: "#fee2e2",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    deleteText: {
        color: "#b91c1c",
        fontWeight: "700",
        fontSize: 13,
    },
});
