import React, { useCallback, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {StudySession, Subject} from "@/types";
import { storageUtils } from "@/utils/storage";
import {AddSessionModal} from "@/components/AddSessionModal";
import {SessionCard} from "@/components/SessionCard";
import {useFocusEffect} from "expo-router";


export default function Sessions() {
    const [isModalVisible, setModalVisible] = useState(false);
    const [studySessions, setStudySessions] = useState<StudySession[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);


    const loadData = useCallback(async () => {
        const [sessionsData, subjectsData] = await Promise.all([
            storageUtils.loadSessions(),
            storageUtils.loadSubjects(),
        ]);
        setStudySessions(sessionsData);
        setSubjects(subjectsData);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadData().then(() => {});
        }, [loadData])
    );

    const getSubjectName = (subjectId: string) =>
        subjects.find((s) => s.id === subjectId)?.name ?? `Unknown (${subjectId})`;

    const getSubjectColor = (subjectId: string) =>
        subjects.find((s) => s.id === subjectId)?.color ?? "#4F46E5";

    const getRemainingMinutes = useCallback((subjectId: string) => {
        const subject = subjects.find((item) => item.id === subjectId);

        if (!subject) {
            return 0;
        }

        const goalMinutes = subject.weeklyGoal * 60;
        const usedMinutes = studySessions
            .filter((session) => session.subjectId === subjectId)
            .reduce((sum, session) => sum + session.duration, 0);

        return Math.max(goalMinutes - usedMinutes, 0);
    }, [studySessions, subjects]);

    const handleCloseModal = () => setModalVisible(false);

    const handleDeleteStudySession = async (id: string) => {
        const updated = studySessions.filter((s) => s.id !== id);
        await storageUtils.saveSessions(updated);
        setStudySessions(updated);
    };

    const handleSubmitStudySession = async (values: { subjectId: string; duration: number; note: string}) => {
        const trimmedSubjectId = values.subjectId.trim();
        const duration = Number(values.duration);
        const subject = subjects.find((item) => item.id === trimmedSubjectId);

        if (!subject) {
            Alert.alert("Invalid subject", "Please select a valid subject.");
            return;
        }

        if (!Number.isFinite(duration) || !Number.isInteger(duration) || duration <= 0) {
            Alert.alert("Invalid duration", "Session duration must be a positive number of minutes.");
            return;
        }

        const remainingMinutes = getRemainingMinutes(trimmedSubjectId);
        if (duration > remainingMinutes) {
            Alert.alert(
                "Duration exceeds weekly goal",
                `${subject.name} has ${remainingMinutes} minutes remaining this week.`
            );
            return;
        }

        const newStudySession: StudySession = {
            id: Date.now().toString(),
            subjectId: trimmedSubjectId,
            duration,
            note: values.note.trim(),
            date: new Date().toISOString(),
            createdAt: new Date().toISOString()
        };

        const updated = [...studySessions, newStudySession];
        await storageUtils.saveSessions(updated);
        setStudySessions(updated);
        setModalVisible(false);
    };

    const handleOpenModal = () => {
        if (subjects.length === 0) {
            Alert.alert("No subjects yet", "Create a subject before adding sessions.");
            return;
        }

        setModalVisible(true);
    };

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                data={studySessions}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16, paddingBottom: 140 }}
                renderItem={({ item }) => (
                    <SessionCard
                        studySession={item}
                        subjectName={getSubjectName(item.subjectId)}
                        subjectColor={getSubjectColor(item.subjectId)}
                        onDelete={handleDeleteStudySession}
                    />
                )}
            />

            <TouchableOpacity
                style={[styles.floatingbutton, subjects.length === 0 && styles.floatingbuttonDisabled]}
                onPress={handleOpenModal}
                activeOpacity={0.8}
            >
                <Text>+</Text>
            </TouchableOpacity>

            <AddSessionModal
                visible={isModalVisible}
                onClose={handleCloseModal}
                onSubmit={handleSubmitStudySession}
                subjects={subjects}
                getRemainingMinutes={getRemainingMinutes}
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
    floatingbuttonDisabled: {
        opacity: 0.6,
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
