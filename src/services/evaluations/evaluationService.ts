import { apiRequest, BAD_RESPONSE } from "@/services/http";

import type {
  Evaluation,
  EvaluationPayload,
  EvaluationQuestion,
  QuestionPayload,
  EvaluationAttempt,
  EvaluationAttemptDetail,
  EvaluationResult,
  AdminEvaluationResultsResponse,
} from "@/types/evaluation";

function parseObject<T>(
  value: unknown,
  idField = "id"
): T {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error(BAD_RESPONSE);
  }

  const object = value as Record<string, unknown>;

  if (typeof object[idField] !== "string") {
    throw new Error(BAD_RESPONSE);
  }

  return value as T;
}

function parseList<T>(value: unknown): T[] {
  if (!Array.isArray(value)) {
    throw new Error(BAD_RESPONSE);
  }

  return value.map((item) => parseObject<T>(item));
}

function parseAttempt(
  value: unknown
): EvaluationAttemptDetail {
  const attempt =
    parseObject<EvaluationAttemptDetail>(value);

  if (!Array.isArray(attempt.preguntas)) {
    throw new Error(BAD_RESPONSE);
  }

  return attempt;
}

const id = (value: string) =>
  encodeURIComponent(value);

export const evaluationService = {
  // =====================================================
  // ADMINISTRACIÓN DE EVALUACIONES
  // =====================================================

  async listAdmin(
    moduleId: string,
    token: string
  ): Promise<Evaluation[]> {
    const response = await apiRequest(
      `/admin/modules/${id(moduleId)}/evaluations`,
      { token }
    );

    return parseList<Evaluation>(response);
  },

  async getAdmin(
    evaluationId: string,
    token: string
  ): Promise<Evaluation> {
    const response = await apiRequest(
      `/admin/evaluations/${id(evaluationId)}`,
      { token }
    );

    return parseObject<Evaluation>(response);
  },

  async create(
    moduleId: string,
    payload: EvaluationPayload,
    token: string
  ): Promise<Evaluation> {
    const response = await apiRequest(
      `/admin/modules/${id(moduleId)}/evaluations`,
      {
        method: "POST",
        token,
        body: payload,
      }
    );

    return parseObject<Evaluation>(response);
  },

  async update(
    evaluationId: string,
    payload: Partial<EvaluationPayload>,
    token: string
  ): Promise<Evaluation> {
    const response = await apiRequest(
      `/admin/evaluations/${id(evaluationId)}`,
      {
        method: "PATCH",
        token,
        body: payload,
      }
    );

    return parseObject<Evaluation>(response);
  },

  async publish(
    evaluationId: string,
    token: string
  ): Promise<Evaluation> {
    const response = await apiRequest(
      `/admin/evaluations/${id(evaluationId)}/publish`,
      {
        method: "PATCH",
        token,
      }
    );

    return parseObject<Evaluation>(response);
  },

  async unpublish(
    evaluationId: string,
    token: string
  ): Promise<Evaluation> {
    const response = await apiRequest(
      `/admin/evaluations/${id(evaluationId)}/unpublish`,
      {
        method: "PATCH",
        token,
      }
    );

    return parseObject<Evaluation>(response);
  },

  async remove(
    evaluationId: string,
    token: string
  ): Promise<void> {
    await apiRequest(
      `/admin/evaluations/${id(evaluationId)}`,
      {
        method: "DELETE",
        token,
      }
    );
  },

  // =====================================================
  // ADMINISTRACIÓN DE PREGUNTAS
  // =====================================================

  async listQuestions(
    evaluationId: string,
    token: string
  ): Promise<EvaluationQuestion[]> {
    const response = await apiRequest(
      `/admin/evaluations/${id(evaluationId)}/questions`,
      { token }
    );

    return parseList<EvaluationQuestion>(response);
  },

  async createQuestion(
    evaluationId: string,
    payload: QuestionPayload,
    token: string
  ): Promise<EvaluationQuestion> {
    const response = await apiRequest(
      `/admin/evaluations/${id(evaluationId)}/questions`,
      {
        method: "POST",
        token,
        body: payload,
      }
    );

    return parseObject<EvaluationQuestion>(response);
  },

  async updateQuestion(
    questionId: string,
    payload: Partial<QuestionPayload>,
    token: string
  ): Promise<EvaluationQuestion> {
    const response = await apiRequest(
      `/admin/questions/${id(questionId)}`,
      {
        method: "PATCH",
        token,
        body: payload,
      }
    );

    return parseObject<EvaluationQuestion>(response);
  },

  async removeQuestion(
    questionId: string,
    token: string
  ): Promise<void> {
    await apiRequest(
      `/admin/questions/${id(questionId)}`,
      {
        method: "DELETE",
        token,
      }
    );
  },

  async getAdminResults(
    evaluationId: string,
    token: string,
    page = 1,
    limit = 10
  ): Promise<AdminEvaluationResultsResponse> {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    const response = await apiRequest(
      `/admin/evaluations/${id(evaluationId)}/results?${params}`,
      { token }
    );

    const result =
      parseObject<AdminEvaluationResultsResponse>(
        response,
        "evaluacionId"
      );

    if (
      !Array.isArray(result.data) ||
      !result.estadisticas ||
      typeof result.totalPages !== "number"
    ) {
      throw new Error(BAD_RESPONSE);
    }

    return result;
  },

  // =====================================================
  // EVALUACIONES DEL ESTUDIANTE
  // =====================================================

  async listStudent(
    moduleId: string,
    token: string
  ): Promise<Evaluation[]> {
    const response = await apiRequest(
      `/modules/${id(moduleId)}/evaluations`,
      { token }
    );

    return parseList<Evaluation>(response);
  },

  async getStudent(
    evaluationId: string,
    token: string
  ): Promise<Evaluation> {
    const response = await apiRequest(
      `/evaluations/${id(evaluationId)}`,
      { token }
    );

    return parseObject<Evaluation>(response);
  },

  async getResult(
    evaluationId: string,
    token: string
  ): Promise<EvaluationResult> {
    const response = await apiRequest(
      `/evaluations/${id(evaluationId)}/result`,
      { token }
    );

    return parseObject<EvaluationResult>(
      response,
      "evaluacionId"
    );
  },

  async getAttempts(
    evaluationId: string,
    token: string
  ): Promise<EvaluationAttempt[]> {
    const response = await apiRequest(
      `/evaluations/${id(evaluationId)}/attempts`,
      { token }
    );

    return parseList<EvaluationAttempt>(response);
  },

  async startAttempt(
    evaluationId: string,
    token: string
  ): Promise<EvaluationAttemptDetail> {
    const response = await apiRequest(
      `/evaluations/${id(evaluationId)}/attempts`,
      {
        method: "POST",
        token,
      }
    );

    return parseAttempt(response);
  },

  async getAttempt(
    attemptId: string,
    token: string
  ): Promise<EvaluationAttemptDetail> {
    const response = await apiRequest(
      `/attempts/${id(attemptId)}`,
      { token }
    );

    return parseAttempt(response);
  },

  async saveAnswer(
    attemptId: string,
    questionId: string,
    optionId: string,
    token: string
  ): Promise<void> {
    await apiRequest(
      `/attempts/${id(attemptId)}/questions/${id(questionId)}/answer`,
      {
        method: "PUT",
        token,
        body: {
          opcionId: optionId,
        },
      }
    );
  },

  async removeAnswer(
    attemptId: string,
    questionId: string,
    token: string
  ): Promise<void> {
    await apiRequest(
      `/attempts/${id(attemptId)}/questions/${id(questionId)}/answer`,
      {
        method: "DELETE",
        token,
      }
    );
  },

  async finishAttempt(
    attemptId: string,
    token: string
  ): Promise<EvaluationAttempt> {
    const response = await apiRequest(
      `/attempts/${id(attemptId)}/finish`,
      {
        method: "POST",
        token,
      }
    );

    return parseObject<EvaluationAttempt>(response);
  },
};