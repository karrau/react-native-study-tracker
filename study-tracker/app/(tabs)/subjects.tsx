import React, { useCallback, useState } from "react";
import { StyleSheet, View, Text, TouchableOpacity, FlatList } from "react-native";
import { StudySession, Subject } from "@/types";
import { storageUtils } from "@/utils/storage";
import { AddSubjectModal } from "@/components/AddSubjectModal";
import { SubjectCard } from "@/components/SubjectCard";
import { useFocusEffect } from "expo-router";

const isInCurrentWeek = (isoDate: string) => {
    const date = new Date(isoDate);
    const now = new Date();

    const weekStart = new Date(now);
    weekStart.setHours(0, 0, 0, 0);
    const weekday = (weekStart.getDay() + 6) % 7;
    weekStart.setDate(weekStart.getDate() - weekday);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    return date >= weekStart && date < weekEnd;
};

export default function Subjects() {
    const [isModalVisible, setModalVisible] = useState(false);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [sessions, setSessions] = useState<StudySession[]>([]);

    const loadData = useCallback(async () => {
        const [subjectsData, sessionsData] = await Promise.all([
            storageUtils.loadSubjects(),
            storageUtils.loadSessions(),
        ]);

        setSubjects(subjectsData);
        setSessions(sessionsData);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadData().then(() => {});
        }, [loadData])
    );

    const handleCloseModal = () => setModalVisible(false);

    const handleDeleteSubject = async (id: string) => {
        const updatedSubjects = subjects.filter((s) => s.id !== id);
        const updatedSessions = sessions.filter((session) => session.subjectId !== id);

        await Promise.all([
            storageUtils.saveSubjects(updatedSubjects),
            storageUtils.saveSessions(updatedSessions),
        ]);

        setSubjects(updatedSubjects);
        setSessions(updatedSessions);
    };

    const handleSubmitSubject = async (values: { name: string; weeklyGoal: number; color: string }) => {
        const newSubject: Subject = {
            id: Date.now().toString(),
            name: values.name.trim(),
            weeklyGoal: values.weeklyGoal,
            color: values.color,
            createdAt: new Date().toISOString(),
        };

        const updated = [...subjects, newSubject];
        await storageUtils.saveSubjects(updated);
        setSubjects(updated);
        setModalVisible(false);
    };

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                data={subjects}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16, paddingBottom: 140 }}
                renderItem={({ item }) => (
                    <SubjectCard
                        subject={item}
                        onDelete={handleDeleteSubject}
                        studiedMinutes={sessions
                            .filter((session) => session.subjectId === item.id && isInCurrentWeek(session.date))
                            .reduce((sum, session) => sum + session.duration, 0)}
                    />
                )}
            />

            <TouchableOpacity
                style={styles.floatingbutton}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.8}
            >
                <Text>+</Text>
            </TouchableOpacity>

            <AddSubjectModal
                visible={isModalVisible}
                onClose={handleCloseModal}
                onSubmit={handleSubmitSubject}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor : "white",
        alignItems: 'center',
        justifyContent: 'center',
    },
    modal : {
        backgroundColor : "white" ,
        height : 250,
        width : 250,
        borderRadius : 15,
        alignItems : "center",
        justifyContent : "center",
        borderColor : "purple",
        borderWidth:2,
    },
    text : {
        fontSize : 20,
        color : "purple",
        marginBottom:20
    },
    floatingbutton: {
        backgroundColor: "green",
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: "center",
        alignItems: "center",
        position: "absolute",
        bottom: 90,      // move above tab bar
        right: 24,
        zIndex: 1000,    // iOS layering
        elevation: 12,   // Android layering
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        width: '100%',
    },
});
