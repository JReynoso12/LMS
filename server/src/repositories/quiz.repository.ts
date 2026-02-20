import db from '../db/index.js';

export type QuizRow = {
  id: string;
  lesson_id: string | null;
  course_id: string | null;
  title: string;
  passing_score: number;
  required_to_complete: number; // boolean in sqlite 0/1
  created_at: string;
  updated_at: string;
};

export type QuizQuestionRow = {
  id: string;
  quiz_id: string;
  type: string;
  question_text: string;
  sort_order: number;
  options: string | null; // JSON
  created_at: string;
  updated_at: string;
};

export type QuizAttemptRow = {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number;
  passed: number;
  answers: string | null;
  completed_at: string;
};

export const quizRepository = {
  async createQuiz(data: { id: string; lesson_id?: string | null; course_id?: string | null; title: string; passing_score?: number; required_to_complete?: boolean }) {
    const [row] = await db('quizzes')
      .insert({
        id: data.id,
        lesson_id: data.lesson_id ?? null,
        course_id: data.course_id ?? null,
        title: data.title,
        passing_score: data.passing_score ?? 70,
        required_to_complete: data.required_to_complete ? 1 : 0,
      })
      .returning('*');
    return row as QuizRow;
  },

  async createQuestion(data: { id: string; quiz_id: string; type: string; question_text: string; sort_order?: number; options?: string }) {
    const [row] = await db('quiz_questions')
      .insert({
        id: data.id,
        quiz_id: data.quiz_id,
        type: data.type,
        question_text: data.question_text,
        sort_order: data.sort_order ?? 0,
        options: data.options ?? null,
      })
      .returning('*');
    return row as QuizQuestionRow;
  },

  async createAttempt(data: { id: string; user_id: string; quiz_id: string; score: number; passed: boolean; answers: string }) {
    await db('quiz_attempts').insert({
      id: data.id,
      user_id: data.user_id,
      quiz_id: data.quiz_id,
      score: data.score,
      passed: data.passed ? 1 : 0,
      answers: data.answers,
      completed_at: new Date().toISOString(),
    });
  },

  async findQuizById(id: string): Promise<QuizRow | undefined> {
    return db('quizzes').where({ id }).first();
  },

  async findQuestionsByQuiz(quizId: string): Promise<QuizQuestionRow[]> {
    return db('quiz_questions').where({ quiz_id: quizId }).orderBy('sort_order');
  },

  async findAttemptsByUserAndQuiz(userId: string, quizId: string): Promise<QuizAttemptRow[]> {
    return db('quiz_attempts').where({ user_id: userId, quiz_id: quizId }).orderBy('completed_at', 'desc');
  },
};
