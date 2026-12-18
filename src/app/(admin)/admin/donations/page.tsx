
"use client";

import AlertMessage from "@/components/AlertMessage";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { donationService } from "@/services/donations/donationService";
import type { Donation } from "@/types";

const Donations = () => {
  const { token, isLoading: authLoading } = useAuth();

  const [donations, setDonations] = useState<Donation[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalDonations, setTotalDonations] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDonations = useCallback(async () => {
    if (!token) return;

    try {
      const [donationsResponse, summaryResponse] = await Promise.all([
        donationService.getAll(token, { page, limit: 10 }),
        donationService.getSummary(token),
      ]);

      setError(null);
      setDonations(donationsResponse.data);
      setTotalPages(donationsResponse.meta.totalPages);
      setTotalAmount(summaryResponse.totalAmount);
      setTotalDonations(summaryResponse.totalDonations);
    } catch {
      setError("No pudimos cargar las donaciones. Intentá nuevamente.");
    } finally {
      setIsLoading(false);
    }
  }, [token, page]);

 useEffect(() => {
  if (authLoading || !token) return;

  void Promise.resolve().then(() => loadDonations());
}, [authLoading, token, loadDonations]);

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    void loadDonations();
  };

  const handlePreviousPage = () => {
    setIsLoading(true);
    setPage((current) => current - 1);
  };

  const handleNextPage = () => {
    setIsLoading(true);
    setPage((current) => current + 1);
  };

  return (
    <div className="space-y-6 bg-slate-100 p-6">
      {/* Título y subtítulo */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Donaciones</h1>
        <p className="mt-1 text-sm text-slate-500">
          Consultá el historial de donaciones recibidas.
        </p>
      </div>

      {!authLoading && !token && (
        <p className="text-sm text-red-600">
          No pudimos identificar tu sesión.
        </p>
      )}

      {/* Contenido recuadrado */}
      <div className="space-y-6 rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
        {/* Resumen */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total recaudado
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-800">
              {totalAmount.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              })}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-500">
              Donaciones recibidas
            </p>
            <p className="mt-1 text-3xl font-bold text-slate-800">
              {totalDonations}
            </p>
          </div>
        </div>

        {/* Cargando */}
        {(authLoading || (!!token && isLoading)) && (
          <p className="py-6 text-center text-sm text-slate-500">
            Cargando donaciones...
          </p>
        )}

        {/* Error */}
        {!authLoading && !!token && !isLoading && error && (
          <div className="space-y-3 text-center">
            <AlertMessage title={error} />
            <p className="text-sm text-slate-600">{error}</p>
            <button
              onClick={handleRetry}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* Tabla */}
        {!authLoading && !!token && !isLoading && !error && (
          <>
            {donations.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No hay donaciones confirmadas todavía.
              </p>
            ) : (
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100">
                      <tr>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                          Donante
                        </th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                          Correo electrónico
                        </th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                          Monto donado
                        </th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                          Fecha
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {donations.map((donation) => (
                        <tr
                          key={donation.id}
                          className="transition-colors hover:bg-blue-50/40"
                        >
                          <td className="px-6 py-4 text-sm font-medium text-slate-800">
                            {donation.donorName?.trim() || "Anónimo"}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {donation.donorEmail?.trim() || "—"}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                            {donation.amount.toLocaleString("en-US", {
                              style: "currency",
                              currency: donation.currency.toUpperCase(),
                            })}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {donation.createdAt
                              ? new Date(donation.createdAt).toLocaleDateString(
                                  "es-AR",
                                )
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  Página {page} de {totalPages}
                </p>

                <div className="flex gap-2">
                  <button
                    disabled={page === 1}
                    onClick={handlePreviousPage}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Anterior
                  </button>

                  <button
                    disabled={page >= totalPages}
                    onClick={handleNextPage}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Donations;
