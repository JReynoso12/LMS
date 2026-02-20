# LMS API Outline

Base URL: `http://localhost:3001/api`

## Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/register | Register (body: email, password, name, role?) |
| POST | /auth/login | Login (body: email, password) |
| GET | /auth/me | Current user (Bearer token) |

## Courses

| Method | Path | Description |
|--------|------|-------------|
| GET | /courses | List published courses (query: limit, offset) |
| GET | /courses/creator/mine | My courses (creator, auth) |
| GET | /courses/:courseId | Get course with lessons (public) |
| POST | /courses | Create course (creator, auth) |
| PATCH | /courses/:courseId | Update course (creator, auth) |
| POST | /courses/:courseId/enroll | Enroll in free course (auth) |
| GET | /courses/:courseId/lessons | List lessons |
| GET | /courses/:courseId/lessons/:lessonId | Get lesson |
| POST | /courses/:courseId/lessons | Create lesson (creator, auth) |
| PATCH | /courses/:courseId/lessons/:lessonId | Update lesson (creator, auth) |

## Me (Student dashboard)

| Method | Path | Description |
|--------|------|-------------|
| GET | /me/enrollments | My enrollments with progress |
| GET | /me/courses/:courseId/enrollment | Get my enrollment for course |
| POST | /me/courses/:courseId/lessons/:lessonId/complete | Mark lesson complete |
| GET | /me/courses/:courseId/lessons/:lessonId/stream | Secure content URL (video/PDF) |

## Certificates

| Method | Path | Description |
|--------|------|-------------|
| GET | /certificates/verify/:certificateId | **Public** verify certificate |
| GET | /certificates | My certificates (auth) |

## Quizzes

| Method | Path | Description |
|--------|------|-------------|
| POST | /quizzes | Create quiz (creator, auth) |
| POST | /quizzes/:quizId/questions | Add question (creator, auth) |
| GET | /quizzes/:quizId | Get quiz (auth, enrolled) |
| POST | /quizzes/:quizId/attempt | Submit attempt (auth) |
| GET | /quizzes/:quizId/attempts | My attempts (auth) |

## Payments

| Method | Path | Description |
|--------|------|-------------|
| POST | /payments/checkout | Create checkout (body: courseId, successUrl, cancelUrl) |
| GET | /payments/earnings | Creator earnings (creator, auth) |
| POST | /payments/webhook | Stripe webhook (raw body) |

## Analytics

| Method | Path | Description |
|--------|------|-------------|
| GET | /analytics/creator | Creator analytics (query: courseId?) |

## Skills

| Method | Path | Description |
|--------|------|-------------|
| GET | /skills | List all skills |
| POST | /skills | Create skill (admin) |
| GET | /skills/me/badges | My skill badges (auth) |
| GET | /skills/courses/:courseId/skills | Course skills |
| POST | /skills/courses/:courseId/skills | Add skill to course (body: skillId) (creator) |
| DELETE | /skills/courses/:courseId/skills/:skillId | Remove skill (creator) |

## AI

| Method | Path | Description |
|--------|------|-------------|
| POST | /ai/lessons/:lessonId/generate-quiz | Generate quiz from video (creator) |
| POST | /ai/lessons/:lessonId/captions | Add caption (creator) |
| GET | /ai/lessons/:lessonId/captions | List captions |
| GET | /ai/lessons/:lessonId/captions/:language | Get caption content |

## Admin

| Method | Path | Description |
|--------|------|-------------|
| GET | /admin/users | List users (admin) |
| GET | /admin/courses | List all courses (admin) |
| GET | /admin/certificates/verify/:certificateId | Verify certificate (admin) |
| GET | /admin/payments | List payments (admin) |

## Frontend route map

- `/` – Home / catalog
- `/login`, `/register` – Auth
- `/courses` – Browse courses
- `/courses/:id` – Course detail (enroll / buy)
- `/courses/:id/learn` – Learning (lesson list + player)
- `/courses/:id/learn/:lessonSlug` – Lesson player
- `/dashboard` – Student dashboard (my learning, certificates)
- `/creator` – Creator dashboard (my courses, earnings, analytics)
- `/creator/courses/new` – Create course
- `/creator/courses/:id/edit` – Edit course/lessons
- `/verify/:certificateId` – Public certificate verification
- `/admin` – Admin (users, courses, payouts)
