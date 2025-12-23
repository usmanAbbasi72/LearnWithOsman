export const weeklyProgressData = [
    { date: 'Mon', speaking: 6.5, writing: 7.0, reading: 8.0, listening: 7.5 },
    { date: 'Tue', speaking: 7.0, writing: 7.0, reading: 7.5, listening: 8.0 },
    { date: 'Wed', speaking: 6.5, writing: 7.5, reading: 8.5, listening: 7.5 },
    { date: 'Thu', speaking: 7.5, writing: 7.0, reading: 8.0, listening: 8.5 },
    { date: 'Fri', speaking: 7.0, writing: 7.5, reading: 8.0, listening: 8.0 },
    { date: 'Sat', speaking: 8.0, writing: 7.5, reading: 8.5, listening: 8.5 },
    { date: 'Sun', speaking: 7.5, writing: 8.0, reading: 9.0, listening: 8.5 },
];

export const examHistory = [
  { id: 'exm1', type: 'Speaking', date: '2024-07-20', score: 7.5, feedback: 'Good fluency, but some grammatical errors.' },
  { id: 'exm2', type: 'Writing', date: '2024-07-19', score: 7.0, feedback: 'Task achievement was good, but coherence could be improved.' },
  { id: 'exm3', type: 'Reading', date: '2024-07-18', score: 9.0, feedback: 'Excellent performance.' },
  { id: 'exm4', type: 'Listening', date: '2024-07-17', score: 8.5, feedback: 'Great listening skills, minor spelling mistakes in answers.' },
  { id: 'exm5', type: 'Speaking', date: '2024-07-13', score: 7.0, feedback: 'Pronunciation is clear, work on expanding vocabulary.' },
];
  
export const practiceTests = [
    { id: 'speak1', type: 'Speaking', title: 'Topic: Hobbies', description: 'Discuss your favorite hobbies and why you enjoy them.' },
    { id: 'write1', type: 'Writing', title: 'Task 2: Education', description: 'Some people think that universities should provide graduates with the knowledge and skills needed in the workplace. Others think that the true function of a university should be to give access to knowledge for its own sake, regardless of whether the course is useful to an employer. What, in your opinion, should be the main function of a university?' },
    { id: 'read1', type: 'Reading', title: 'Passage: The History of Glass', description: 'Read the passage about the history of glass and answer the questions.' },
    { id: 'listen1', type: 'Listening', title: 'Conversation: Booking a Hotel', description: 'Listen to a conversation and fill in the missing information.' },
];

export const exercises = [
    { id: 'vocab1', type: 'Vocabulary', title: 'Beginner: Common Nouns', level: 'Beginner' },
    { id: 'pron1', type: 'Pronunciation', title: 'The /θ/ sound (as in "think")', level: 'Beginner' },
    { id: 'gram1', type: 'Grammar', title: 'Present Simple Tense', level: 'Beginner' },
    { id: 'vocab2', type: 'Vocabulary', title: 'Intermediate: Idiomatic Expressions', level: 'Intermediate' },
    { id: 'pron2', type: 'Pronunciation', title: 'Intonation in Questions', level: 'Intermediate' },
    { id: 'gram2', type: 'Grammar', title: 'Conditional Clauses (Type 1 and 2)', level: 'Intermediate' },
    { id: 'vocab3', type: 'Vocabulary', title: 'Advanced: Academic Word List', level: 'Advanced' },
    { id: 'pron3', type: 'Pronunciation', title: 'Connected Speech: Elision', level: 'Advanced' },
    { id: 'gram3', type: 'Grammar', title: 'Inversion and Emphasis', level: 'Advanced' },
];

export const recommendations = {
    title: "Your Personalized Plan",
    introduction: "Based on your goals and habits, here's a plan to get you started on your path to a high score:",
    points: [
        {
            title: "Focus on Academic Vocabulary",
            description: "Since your goal is university admission, strengthening your academic vocabulary is key. Start with the 'Advanced: Academic Word List' exercise.",
        },
        {
            title: "Daily Speaking Practice",
            description: "You mentioned you can only study for 30 minutes a day. Use 10 of those minutes with our AI Speaking Partner to build fluency and confidence.",
        },
        {
            title: "Weekend Writing Task",
            description: "Dedicate time on the weekend to complete one full Writing Task 2. This will help you manage your time and structure your essays effectively under pressure.",
        },
        {
            title: "Review Grammar Rules",
            description: "Start with the 'Intermediate: Conditional Clauses' grammar exercise to solidify your understanding of complex sentence structures, which is crucial for a higher writing score.",
        }
    ]
};
