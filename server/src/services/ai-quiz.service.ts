import { env } from '../config/env.js';
import { quizService } from './quiz.service.js';
import { lessonRepository } from '../repositories/lesson.repository.js';
import { courseRepository } from '../repositories/course.repository.js';

// Placeholder: in production use Whisper for transcript + OpenAI/Anthropic for questions.
export const aiQuizService = {
  async generateQuizFromLesson(creatorId: string, lessonId: string, numQuestions = 5) {
    const lesson = await lessonRepository.findById(lessonId);
    if (!lesson) throw new Error('Lesson not found');
    const course = await courseRepository.findById(lesson.course_id);
    if (!course || course.creator_id !== creatorId) throw new Error('Forbidden');
    if (lesson.type !== 'video') throw new Error('Only video lessons support AI quiz generation');
    // If we had transcript: const transcript = await this.getTranscript(lesson.content_url);
    const transcript = ''; // TODO: Whisper or provider API
    if (!transcript && !env.OPENAI_API_KEY) {
      return { message: 'AI quiz requires OPENAI_API_KEY and video transcript. Add transcript or use manual quiz.' };
    }
    // TODO: call OpenAI to generate questions from transcript, then quizService.addQuestion for each
    const quiz = await quizService.create(creatorId, { lessonId: lessonId, title: `Quiz: ${lesson.title}`, requiredToComplete: false });
    if (!quiz) throw new Error('Failed to create quiz');
    return { quizId: quiz.id, message: 'Quiz created. Add questions manually or implement OpenAI integration.' };
  },
};
