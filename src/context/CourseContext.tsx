"use client";

import {createContext,useContext,useState,} from "react";
import type { Course } from "@/types";
import { coursesMock } from "@/app/(admin)/admin/mocks/coursesMock";

    interface CourseContextValue {
        courses: Course[];
        setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
    }

    const CourseContext = createContext<CourseContextValue | null>(null);

    export function CourseProvider({children,}: { children: React.ReactNode; }) { 
        const [courses, setCourses] = useState<Course[]>(coursesMock);

        return (
            <CourseContext.Provider value={{ courses, setCourses }}>
            {children}
            </CourseContext.Provider>
        );
}

    export function useCourses() {
        const context = useContext(CourseContext);

        if (!context) {
            throw new Error(
            "useCourses debe utilizarse dentro de CourseProvider"
            );
        }

        return context;
        }