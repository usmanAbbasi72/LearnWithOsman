# **App Name**: AcePrepAI

## Core Features:

- User Authentication: Secure user login and registration.
- Profile Management: Allow users to set their name, target band, and current level, storing this data in Firebase Database.
- Subscription Status: Track user's 'isPremium' status and subscription expiry date in Firebase Database to control access to premium content.
- AI-Powered Scoring: Submit user audio files to the external Python FastAPI server to return a score and feedback.
- Speaking and Pronunciation Analysis: Use OpenAI Whisper (STT) + Wav2Vec 2.0 (Phoneme) model. Whisper converts speech to text. Wav2Vec 2.0 (fine-tuned for phonemes) breaks audio down into sounds to detect mispronunciation at the syllable level.
- Writing & Grammar Analysis: Analyze essays using Llama 3 (8B). Act as an IELTS Examiner to give a Band Score (0-9) and correct grammar.
- Exam History Tracking: Store user's scores for Speaking, Writing, Listening, and Reading exams in Firebase Database with AI Feedback, Band Score, and Date.
- Adaptive Practice Tests: Serve practice tests (Speaking Topics, Reading Passages) from Firebase Database, dynamically adjusted based on the difficulty level. AI tool suggests topics or questions depending on a user's progress and needs
- Weekly Progress Chart: Display the user's test scores over the last 7 days, fetched from Firebase Database to provide a visual representation of their progress.
- Chat/Speaking Partner: Simulates an examiner asking questions for the Speaking test.
- Listening (TTS): Generates high-quality, human-like voices for listening exercises so it doesn't sound robotic.
- Vocabulary Exercises: Provide vocabulary exercises from basic to advanced levels.
- Pronunciation Exercises: Offer pronunciation exercises to improve speaking skills.
- Grammar Rules Exercises: Implement grammar rules exercises from basic to advanced levels.
- Personalized Recommendations: Ask name, user habits, and purpose of learning English to give personalized recommendations.

## Style Guidelines:

- Primary color: Dark Blue (#1E3A8A) to inspire trust and competence. It gives the sense of high-end without being pretentious.
- Background color: Light blue-gray (#E5E7EB), for a clean, neutral backdrop.
- Accent color: Teal (#34D399), for CTAs and highlighting progress; it provides a visual pop.
- Headline font: 'Playfair', a modern serif font that evokes a high-end, sophisticated, fashionable, stylish feel; Body font: 'PT Sans' (sans-serif)
- Code font: 'Source Code Pro' for displaying code snippets (such as prompts).
- Use icons related to education, language learning, and progress tracking.
- Subtle transitions and progress animations to give positive feedback as the user progresses in the learning process.