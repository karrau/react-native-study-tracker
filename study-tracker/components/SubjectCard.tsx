
import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Subject } from "@/types";

type SubjectCardProps = {
    subject: Subject;
    onDelete: (id: string) => void;
    studiedMinutes: number;
};

export function SubjectCard({ subject, onDelete, studiedMinutes }: SubjectCardProps) {
    const goalMinutes = subject.weeklyGoal * 60;
    const progressPercent = goalMinutes > 0
        ? Math.min(100, Math.max(0, (studiedMinutes / goalMinutes) * 100))
        : 0;
    const remainingMinutes = Math.max(goalMinutes - studiedMinutes, 0);

    return (
        <View style={[styles.card, { borderLeftColor: subject.color }]}> 
            <View style={styles.info}>
                <Text style={styles.name}>{subject.name}</Text>
                <Text style={styles.goal}>Weekly goal: {subject.weeklyGoal}h</Text>
                <Text style={styles.progressMeta}>
                    Studied: {studiedMinutes} / {goalMinutes} min ({Math.round(progressPercent)}%)
                </Text>
                <Text style={styles.progressMeta}>Remaining: {remainingMinutes} min</Text>
                <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${progressPercent}%`, backgroundColor: subject.color }]} />
                </View>
            </View>

            <Pressable
                onPress={() => onDelete(subject.id)}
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

        // subtle shadow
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
    name: {
        fontSize: 17,
        fontWeight: "700",
        color: "#111827",
        textTransform: "capitalize",
    },
    goal: {
        marginTop: 4,
        fontSize: 14,
        color: "#4b5563",
    },
    progressMeta: {
        marginTop: 4,
        fontSize: 13,
        color: "#4b5563",
    },
    progressTrack: {
        marginTop: 8,
        height: 8,
        borderRadius: 999,
        backgroundColor: "#e5e7eb",
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: 999,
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
