import { v4 as uuidv4 } from 'uuid';
import { courseRepository } from '../repositories/course.repository.js';
import { quizRepository } from '../repositories/quiz.repository.js';
import { enrollmentService } from './enrollment.service.js';

type QuizOption = { id: string; text: string; isCorrect: boolean };

export const quizService = {
  async create(creatorId: string, data: { lessonId?: string; courseId?: string; title: string; passingScore?: number; requiredToComplete?: boolean }) {
    const id = uuidv4();
    if (data.courseId) {
      const course = await courseRepository.findById(data.courseId);
      if (!course || course.creator_id !== creatorId) throw new Error('Forbidden');
    }
    await quizRepository.createQuiz({
      id,
      lesson_id: data.lessonId ?? null,
      course_id: data.courseId ?? null,
      title: data.title,
      passing_score: data.passingScore ?? 70,
      required_to_complete: data.requiredToComplete ?? false,
    });
    const quiz = await quizRepository.findQuizById(id);
    return quiz ? { id: quiz.id, lessonId: quiz.lesson_id, courseId: quiz.course_id, title: quiz.title, passingScore: quiz.passing_score, requiredToComplete: !!quiz.required_to_complete } : null;
  },

  async addQuestion(creatorId: string, quizId: string, data: { type: string; questionText: string; options: QuizOption[]; sortOrder?: number }) {
    const quiz = await quizRepository.findQuizById(quizId);
    if (!quiz) throw new Error('Quiz not found');
    if (quiz.course_id) {
      const course = await courseRepository.findById(quiz.course_id);
      if (!course || course.creator_id !== creatorId) throw new Error('Forbidden');
    } else if (quiz.lesson_id) {
      const lesson = await import('../repositories/lesson.repository.js').then((m) => m.lessonRepository.findById(quiz.lesson_id!));
      if (!lesson) throw new Error('Forbidden');
      const course = await courseRepository.findById(lesson.course_id);
      if (!course || course.creator_id !== creatorId) throw new Error('Forbidden');
    }
    const questions = await quizRepository.findQuestionsByQuiz(quizId);
    const id = uuidv4();
    await quizRepository.createQuestion({
      id,
      quiz_id: quizId,
      type: data.type,
      question_text: data.questionText,
      sort_order: data.sortOrder ?? questions.length,
      options: JSON.stringify(data.options),
    });
    return { id, quizId, type: data.type, questionText: data.questionText, options: data.options, sortOrder: data.sortOrder ?? questions.length };
  },

  async getQuiz(quizId: string, forAttempt = false) {
    const quiz = await quizRepository.findQuizById(quizId);
    if (!quiz) return null;
    const questions = await quizRepository.findQuestionsByQuiz(quizId);
    const questionsOut = questions.map((q) => {
      const opts = q.options ? (JSON.parse(q.options) as QuizOption[]) : [];
      return {
        id: q.id,
        type: q.type,
        questionText: q.question_text,
        sortOrder: q.sort_order,
        options: forAttempt ? opts.map((o) => ({ id: o.id, text: o.text })) : opts,
      };
    });
    return {
      id: quiz.id,
      lessonId: quiz.lesson_id,
      courseId: quiz.course_id,
      title: quiz.title,
      passingScore: quiz.passing_score,
      requiredToComplete: !!quiz.required_to_complete,
      questions: questionsOut,
    };
  },

  async submitAttempt(userId: string, quizId: string, answers: Record<string, string | string[]>) {
    const quiz = await quizRepository.findQuizById(quizId);
    if (!quiz) throw new Error('Quiz not found');
    const questions = await quizRepository.findQuestionsByQuiz(quizId);
    let correct = 0;
    for (const q of questions) {
      const opts = (q.options ? JSON.parse(q.options) : []) as QuizOption[];
      const correctIds = opts.filter((o) => o.isCorrect).map((o) => o.id);
      const userAnswer = answers[q.id];
      const userIds = Array.isArray(userAnswer) ? userAnswer : userAnswer ? [userAnswer] : [];
      const match = correctIds.length === userIds.length && correctIds.every((id) => userIds.includes(id));
      if (match) correct++;
    }
    const score = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    const passed = score >= quiz.passing_score;
    const id = uuidv4();
    await quizRepository.createAttempt({
      id,
      user_id: userId,
      quiz_id: quizId,
      score,
      passed,
      answers: JSON.stringify(answers),
    });
    return { id, score, passed };
  },

  async getAttempts(userId: string, quizId: string) {
    const attempts = await quizRepository.findAttemptsByUserAndQuiz(userId, quizId);
    return attempts.map((a) => ({ id: a.id, score: a.score, passed: !!a.passed, completedAt: a.completed_at }));
  },
};
