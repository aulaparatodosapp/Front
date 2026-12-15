export interface EvaluationPayload {
  titulo: string;
  descripcion?: string;
  fechaInicio: string;
  fechaFin: string;
  duracionMinutos: number;
  intentosMaximos: number;
  porcentajeAprobacion: number;
}

export interface Evaluation
  extends Omit<EvaluationPayload, "descripcion"> {
  id: string;
  moduloId: string;
  descripcion: string | null;
  activo: boolean;
  cantidadPreguntas: number;
  puntajeMaximo: number;
  progresoModulo?: {
    habilitada: boolean;
    clasesRequeridas: number;
    clasesCompletadas: number;
    clasesPendientes: number;
  };
}

export interface QuestionOptionPayload {
  texto: string;
  esCorrecta: boolean;
  orden: number;
}

export interface QuestionPayload {
  enunciado: string;
  puntaje: number;
  orden: number;
  opciones: QuestionOptionPayload[];
}

export interface EvaluationQuestionOption
  extends QuestionOptionPayload {
  id: string;
  preguntaId: string;
}

export interface EvaluationQuestion {
  id: string;
  evaluacionId: string;
  enunciado: string;
  puntaje: number;
  orden: number;
  opciones: EvaluationQuestionOption[];
}

// Opciones que puede consultar un estudiante.
// No incluyen la respuesta correcta.
export interface StudentQuestionOption {
  id: string;
  texto: string;
  orden: number;
}

export interface StudentQuestion {
  id: string;
  enunciado: string;
  puntaje: number;
  orden: number;
  opcionSeleccionadaId: string | null;
  opciones: StudentQuestionOption[];
}

export type AttemptStatus =
  | "in_progress"
  | "completed"
  | "expired";

export interface EvaluationAttempt {
  id: string;
  evaluacionId: string;
  numeroIntento: number;
  estado: AttemptStatus;
  fechaInicio: string;
  fechaLimite: string;
  fechaFin: string | null;
  puntajeMaximo: number;
  puntajeObtenido: number | null;
  porcentajeAprobacion: number;
  calificacion: number | null;
  aprobado: boolean | null;
  segundosRestantes: number;
}

export interface EvaluationAttemptDetail
  extends EvaluationAttempt {
  preguntas: StudentQuestion[];
}

export interface EvaluationResult {
  evaluacionId: string;
  intentosMaximos: number;
  intentosRealizados: number;
  intentosFinalizados: number;
  intentosRestantes: number;
  mejorCalificacion: number | null;
  mejorIntentoId: string | null;
  aprobado: boolean;
  intentoEnProgresoId: string | null;
  puedeIniciarNuevoIntento: boolean;
  puedeContinuarIntento: boolean;
  porcentajeAprobacion: number;
}

export type EvaluationResultStatus =
  | "not_started"
  | "in_progress"
  | "approved"
  | "retry_available"
  | "failed";

export interface AdminEvaluationResult {
  studentId: string;
  inscripcionId: string;
  nombre: string;
  apellido: string | null;
  email: string;
  intentosRealizados: number;
  intentosFinalizados: number;
  intentosMaximos: number;
  intentosRestantes: number;
  mejorCalificacion: number | null;
  mejorIntentoId: string | null;
  aprobado: boolean;
  estado: EvaluationResultStatus;
}

export interface EvaluationStatistics {
  totalEstudiantes: number;
  aprobados: number;
  desaprobados: number;
  enProgreso: number;
  sinRendir: number;
  conReintentoDisponible: number;
  promedioCalificaciones: number | null;
}

export interface AdminEvaluationResultsResponse {
  evaluacionId: string;
  titulo: string;
  porcentajeAprobacion: number;
  estadisticas: EvaluationStatistics;
  data: AdminEvaluationResult[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
