export interface Subject {
    id: string;
    name: string;
    weeklyGoal: number;  // in hours
    color: string;       // hex color picked in AddSubjectModal, e.g. "#4F46E5"
    createdAt: string;   // ISO date string
}

export interface StudySession {
    id: string;
    subjectId: string;   // references Subject.id
    duration: number;    // in minutes
    date: string;        // ISO date string
    note: string;        // study notes, may be an empty string
    createdAt: string;   // ISO date string
}