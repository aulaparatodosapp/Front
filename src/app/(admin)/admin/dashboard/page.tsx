
"use client";

import AlertMessage from "@/components/AlertMessage";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCourses } from "@/context/CourseContext";
import { donationService } from "@/services/donations/donationService";
import { studentAdminService } from "@/services/admin/studentAdminService";
import { enrollmentService } from "@/services/enrollment/enrollmentService";

import {
  Users,
  BookOpen,
  ClipboardList,
  HeartHandshake,
} from "lucide-react";

const Dashboard = () => {
  const { token, isLoading: authLoading } = useAuth();
  const { courses, loading: coursesLoading, error: coursesError } = useCourses();

  const [totalDonated, setTotalDonated] = useState(0);
  const [totalDonations, setTotalDonations] = useState(0);
  const [donationsLoading, setDonationsLoading] = useState(true);
  const [donationsError, setDonationsError] = useState(false);
  const [totalStudents, setTotalStudents] = useState<number | null>(null);
  const [totalEnrollments, setTotalEnrollments] = useState<number | null>(null);
  const [countsLoading, setCountsLoading] = useState(true);
  const [countsError, setCountsError] = useState(false);

  useEffect(() => {
    if (authLoading || !token) return;

    let active = true;

    void Promise.all([
      studentAdminService.list(token, { page: 1, limit: 1 }),
      enrollmentService.getAll(token, { page: 1, limit: 1 }),
    ])
      .then(([students, enrollments]) => {
        if (!active) return;
        setTotalStudents(students.meta.total);
        setTotalEnrollments(enrollments.meta.total);
      })
      .catch(() => {
        if (active) setCountsError(true);
      })
      .finally(() => {
        if (active) setCountsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, token]);

  useEffect(() => {
    if (authLoading || !token) return;

    let active = true;

    void Promise.resolve()
      .then(() => donationService.getSummary(token))
      .then((summary) => {
        if (!active) return;

        setTotalDonated(summary.totalAmount);
        setTotalDonations(summary.totalDonations);
        setDonationsError(false);
      })
      .catch(() => {
        if (active) setDonationsError(true);
      })
      .finally(() => {
        if (active) setDonationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, token]);

  return (
    <div className="p-6 bg-slate-100">
      <h1 className="text-3xl text-gray-800 font-bold mb-2">
        Panel principal
      </h1>

      <h2 className="text-lg font-medium text-gray-500 mb-6">
        Resumen general de Aula para Todos
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 gap-y-3 justify-items-start">
        <div className="bg-white rounded-md p-6 border border-blue-200 shadow-md flex items-center gap-4 w-full max-w-sm">
          <Users />
          <div className="flex flex-col gap-2 items-center">
            <h3 className="text-sm font-semibold text-blue-400">
              Alumnos
            </h3>
            <p className="text-3xl font-semibold text-blue-800">
              {authLoading || countsLoading ? "..." : countsError ? "—" : totalStudents}
            </p>
            {countsError && <p className="text-xs text-red-500">No se pudo cargar el total</p>}
          </div>
        </div>

        <div className="bg-white rounded-md p-6 border border-blue-200 shadow-md flex items-center gap-4 w-full max-w-sm">
          <BookOpen />
          <div className="flex flex-col gap-2 items-center">
            <h3 className="text-sm font-semibold text-blue-400">
              Cursos
            </h3>
            <p className="text-3xl font-semibold text-blue-800">
              {coursesLoading ? "..." : coursesError ? "—" : courses.length}
            </p>
            {coursesError && (
              <>
                <AlertMessage title="No se pudieron cargar los cursos" />
                <p className="text-xs text-slate-600">No se pudieron cargar los cursos</p>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-md p-6 border border-blue-200 shadow-md flex items-center gap-4 w-full max-w-sm">
          <ClipboardList />
          <div className="flex flex-col gap-2 items-center">
            <h3 className="text-sm font-semibold text-blue-400">
              Inscripciones
            </h3>
            <p className="text-3xl font-semibold text-blue-800">
              {authLoading || countsLoading ? "..." : countsError ? "—" : totalEnrollments}
            </p>
            {countsError && <p className="text-xs text-red-500">No se pudo cargar el total</p>}
          </div>
        </div>

        {/* Donaciones reales del backend */}
        <div className="bg-white rounded-md p-6 border border-blue-200 shadow-md flex items-center gap-4 w-full max-w-sm">
          <HeartHandshake />
          <div className="flex flex-col gap-2 items-center">
            <h3 className="text-sm font-semibold text-blue-400">
              Donaciones
            </h3>

            <p className="text-3xl font-semibold text-blue-800">
              {authLoading || donationsLoading
                ? "..."
                : donationsError || !token
                  ? "—"
                  : totalDonated.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                    })}
            </p>

            {!donationsLoading && !donationsError && token && (
              <p className="text-xs text-gray-500">
                {totalDonations} donaciones recibidas
              </p>
            )}

            {donationsError && (
              <>
                <AlertMessage title="No se pudo cargar el resumen de donaciones" />
                <p className="text-xs text-slate-600">No se pudo cargar el resumen</p>
              </>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
