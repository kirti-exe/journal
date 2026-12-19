const PROMPTS = [
    'What is one thing you want to remember about today?',
    'What gave you energy this week, and what drained it?',
    'Describe a small moment you almost missed.',
    'What are you putting off, and what is the first tiny step?',
    'Write about someone you are grateful for and why.',
    'What would make today feel well spent?',
    'What are you worried about, and what is in your control?',
    'Describe your ideal ordinary day.',
    'What did you learn recently that surprised you?',
    'What would you tell yourself a year ago?',
    'What is something you did well lately?',
    'Where did your attention go today?',
    'What do you need more of right now? Less of?',
    'Write down three things you noticed on your way here.',
    'What are you looking forward to?',
    'What is a decision you keep circling? Write both sides.',
    'Describe a place where you feel calm.',
    'What did you avoid today, and why?',
    'What is one habit you want to build, and what gets in the way?',
    'What conversation is on your mind?',
    'Write a letter to your future self, six months from now.',
    'What made you laugh recently?',
    'What are you proud oof that nobody knows about?',
    'What would you do if you were not afraid of failing?',
    'What does rest look like for you?',
    'What is one thing you can let go of?',
    'Describe how you feel right now, in as much detail as you can.',
    'What is a small win form the last few days?',
];

/** Same prompt all day for a 'YYYY-MM-DD' date, a different one tomorrow. */
export function promptFor(date: string){
    const [y, m, d] = date.split('-').map(Number);
    const day = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
    return PROMPTS[day % PROMPTS.length];
}