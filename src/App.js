import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'studysense-ai-state';

const starterLesson = {
  topicTitle: 'Linear Equations Fundamentals',
  summary:
    'Linear equations help us describe relationships where values change at a steady rate. We can solve them by isolating the unknown one step at a time.',
  keyConcepts: [
    'Keep both sides of the equation balanced',
    'Undo operations in reverse order',
    'Check your answer by substituting it back in',
  ],
  steps: [
    'Identify the variable you want to solve for.',
    'Subtract or add terms so the variable term stands alone.',
    'Divide by the coefficient to isolate the variable.',
  ],
  deeperExplanation:
    'Think of an equation like a scale. Every operation you do on one side must happen on the other side too. That keeps the scale balanced and the math honest.',
  workedExample: 'Solve 3x + 6 = 18. Subtract 6 from both sides to get 3x = 12, then divide by 3 to find x = 4.',
  practiceQuestions: [
    {
      question: 'Solve: x + 7 = 15',
      answer: '8',
      hint: 'Undo the +7 by subtracting 7 from both sides.',
    },
    {
      question: 'Solve: 2x = 14',
      answer: '7',
      hint: 'Divide both sides by 2.',
    },
    {
      question: 'Solve: 5x - 5 = 20',
      answer: '5',
      hint: 'Add 5 first, then divide by 5.',
    },
  ],
};

const starterUsers = {
  demo: {
    name: 'Maya Chen',
    email: 'student@studysense.ai',
    password: 'demo123',
    profile: {
      grade: 'Grade 10',
      learningStyle: 'Visual + step-by-step',
      streak: 12,
      focusHours: '4.5 hrs this week',
    },
    dashboard: {
      currentSubject: 'Mathematics',
      currentTopic: 'Linear Equations',
      confidence: 78,
      mastery: 64,
      learningPath: ['Review notes', 'Guided example', 'Practice check', 'Confidence boost'],
      weakAreas: ['Negative numbers in equations', 'Multi-step equation setup'],
      nextStep: 'Try one more guided practice set with hints turned on.',
      history: ['Reviewed balancing equations', 'Completed 2 worked examples'],
      uploadedFiles: [],
      activeLesson: starterLesson,
    },
  },
};

const subjectKeywords = [
  { keyword: /biology|cell|photosynthesis|ecosystem/i, subject: 'Biology', topic: 'Cell Processes' },
  { keyword: /history|war|revolution|empire|constitution/i, subject: 'History', topic: 'Historical Analysis' },
  { keyword: /equation|algebra|geometry|function|triangle/i, subject: 'Mathematics', topic: 'Problem Solving' },
  { keyword: /atom|force|energy|motion|chemistry|reaction/i, subject: 'Science', topic: 'Core Science Concepts' },
];

const loadState = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return { users: starterUsers, currentUser: null };
    }
    const parsed = JSON.parse(saved);
    return {
      users: parsed.users || starterUsers,
      currentUser: parsed.currentUser || null,
    };
  } catch (error) {
    return { users: starterUsers, currentUser: null };
  }
};

const buildLessonFromUpload = (file) => {
  const fileName = file.name.replace(/\.pdf$/i, '');
  const inferred = subjectKeywords.find(({ keyword }) => keyword.test(fileName));
  const subject = inferred?.subject || 'General Studies';
  const topic = inferred?.topic || 'Class Material Review';

  return {
    fileName: file.name,
    uploadStatus: 'Ready to study',
    extractedPreview:
      'Mock extraction complete. StudySense AI created a calm, student-friendly lesson based on the PDF title and a placeholder text summary.',
    lesson: {
      topicTitle: `${topic}: ${fileName}`,
      summary: `This lesson is a guided summary of ${file.name}. It highlights the likely main ideas, pulls out the most important terms, and turns the material into manageable study steps.`,
      keyConcepts: [
        `Likely subject: ${subject}`,
        'Important vocabulary and definitions',
        'How the topic connects to classwork and assessments',
      ],
      steps: [
        'Start with a simple overview of the uploaded material.',
        'Break the content into smaller concepts you can review one by one.',
        'Use hints and practice prompts to check understanding without pressure.',
      ],
      deeperExplanation:
        'For now, StudySense uses a placeholder extraction flow so the experience stays reliable without complex PDF parsing dependencies. The lesson still demonstrates how uploaded school materials can become personalized tutoring sessions.',
      workedExample:
        `Example: take one key idea from ${file.name}, explain it in plain language, and connect it to something you already learned in class.`,
      practiceQuestions: [
        {
          question: `What is one big idea you expect to learn from ${file.name}?`,
          answer: 'open-ended',
          hint: 'Look at the file title and think about the chapter or class topic.',
        },
        {
          question: 'Which concept in this lesson feels least familiar right now?',
          answer: 'open-ended',
          hint: 'Pick the idea you would want a teacher to explain more slowly.',
        },
      ],
    },
  };
};

function App() {
  const initialState = useMemo(() => loadState(), []);
  const [users, setUsers] = useState(initialState.users);
  const [currentUser, setCurrentUser] = useState(initialState.currentUser);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authMessage, setAuthMessage] = useState('');
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState('You are doing great. When you feel ready, try the next practice question.');
  const [uploadMessage, setUploadMessage] = useState('');

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ users, currentUser }));
  }, [users, currentUser]);

  const activeUser = currentUser ? users[currentUser] : null;
  const dashboard = activeUser?.dashboard;
  const activeLesson = dashboard?.activeLesson || starterLesson;
  const currentQuestion = activeLesson.practiceQuestions[0];

  const updateUserDashboard = (updater) => {
    if (!currentUser) return;
    setUsers((prev) => ({
      ...prev,
      [currentUser]: {
        ...prev[currentUser],
        dashboard: updater(prev[currentUser].dashboard),
      },
    }));
  };

  const handleAuthChange = ({ target: { name, value } }) => {
    setAuthForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSignup = (event) => {
    event.preventDefault();
    const emailKey = authForm.email.trim().toLowerCase();
    if (!emailKey || !authForm.password.trim() || !authForm.name.trim()) {
      setAuthMessage('Please fill in your name, email, and password to create your StudySense account.');
      return;
    }
    if (users[emailKey]) {
      setAuthMessage('That email already has an account. Try logging in instead.');
      return;
    }

    const newUser = {
      name: authForm.name.trim(),
      email: emailKey,
      password: authForm.password,
      profile: {
        grade: 'New learner',
        learningStyle: 'Supportive guided practice',
        streak: 1,
        focusHours: '0.5 hrs this week',
      },
      dashboard: {
        currentSubject: 'Personalized Learning',
        currentTopic: 'Getting Started',
        confidence: 65,
        mastery: 20,
        learningPath: ['Upload materials', 'Read summary', 'Practice gently', 'Track progress'],
        weakAreas: ['Building study confidence'],
        nextStep: 'Upload your first class PDF to generate a lesson from your own materials.',
        history: ['Created account'],
        uploadedFiles: [],
        activeLesson: starterLesson,
      },
    };

    setUsers((prev) => ({ ...prev, [emailKey]: newUser }));
    setCurrentUser(emailKey);
    setAuthForm({ name: '', email: '', password: '' });
    setAuthMessage('Welcome to StudySense AI! Your private dashboard is ready.');
  };

  const handleLogin = (event) => {
    event.preventDefault();
    const emailKey = authForm.email.trim().toLowerCase();
    const account = users[emailKey];
    if (!account || account.password !== authForm.password) {
      setAuthMessage('We could not find a matching account. Try the demo account or create a new one.');
      return;
    }
    setCurrentUser(emailKey);
    setAuthMessage(`Welcome back, ${account.name.split(' ')[0]}!`);
    setAuthForm({ name: '', email: '', password: '' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAnswerInput('');
    setUploadMessage('');
    setFeedback('You are doing great. When you feel ready, try the next practice question.');
    setAuthMessage('You have been logged out safely.');
  };

  const handleCheckAnswer = () => {
    if (!currentQuestion) return;
    const expected = currentQuestion.answer.trim().toLowerCase();
    const submitted = answerInput.trim().toLowerCase();
    const openEnded = expected === 'open-ended';

    if (!submitted) {
      setFeedback('Try sharing your thinking first. Even a small step helps your tutor support you better.');
      return;
    }

    const isCorrect = openEnded || submitted === expected;

    updateUserDashboard((prev) => ({
      ...prev,
      confidence: Math.min(100, prev.confidence + (isCorrect ? 6 : -4)),
      mastery: Math.min(100, Math.max(0, prev.mastery + (isCorrect ? 8 : -3))),
      weakAreas: isCorrect
        ? prev.weakAreas.filter((area) => area !== 'Negative numbers in equations')
        : Array.from(new Set([...prev.weakAreas, 'Breaking problems into smaller steps'])),
      history: [
        `${isCorrect ? 'Solved' : 'Reviewed'} practice question: ${currentQuestion.question}`,
        ...prev.history,
      ].slice(0, 5),
      nextStep: isCorrect
        ? 'Great work. Move to the next example or upload another class PDF for a fresh lesson.'
        : 'Let’s slow down, revisit the worked example, and use the hint before trying again.',
    }));

    setFeedback(
      isCorrect
        ? 'Nice job! You got it. StudySense increased your progress and is ready with the next step.'
        : `Not quite yet. Hint: ${currentQuestion.hint} StudySense simplified the path so you can rebuild the idea step by step.`
    );
  };

  const handlePdfUpload = async ({ target }) => {
    const file = target.files?.[0];
    if (!file) return;

    const allowedPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!allowedPdf) {
      setUploadMessage('Please upload a PDF file so StudySense can create a lesson from your school material.');
      return;
    }

    const generated = buildLessonFromUpload(file);
    setUploadMessage(`Uploaded ${file.name}. Mock extraction finished and your lesson is ready.`);
    setFeedback('Your uploaded material has been turned into a guided lesson. Explore the summary, concepts, and practice prompts below.');

    updateUserDashboard((prev) => ({
      ...prev,
      currentSubject: generated.lesson.keyConcepts[0].replace('Likely subject: ', ''),
      currentTopic: generated.lesson.topicTitle,
      confidence: Math.min(100, prev.confidence + 4),
      mastery: Math.min(100, prev.mastery + 6),
      uploadedFiles: [
        {
          name: generated.fileName,
          status: generated.uploadStatus,
          extractedPreview: generated.extractedPreview,
          uploadedAt: new Date().toLocaleString(),
        },
        ...prev.uploadedFiles,
      ].slice(0, 4),
      activeLesson: generated.lesson,
      history: [`Uploaded ${generated.fileName}`, ...prev.history].slice(0, 5),
      nextStep: 'Review the new AI lesson, then answer a reflection prompt to strengthen understanding.',
    }));

    target.value = '';
  };

  if (!activeUser) {
    return (
      <div className="app-shell">
        <section className="hero-panel">
          <div className="hero-copy">
            <span className="eyebrow">StudySense AI</span>
            <h1>A tutor that helps you understand, not just memorize.</h1>
            <p>
              A calm, modern learning workspace that turns school materials into supportive,
              step-by-step tutoring sessions.
            </p>
            <div className="hero-badges">
              <span>Personalized learning</span>
              <span>Private student dashboard</span>
              <span>PDF-based lesson creation</span>
            </div>
            <div className="demo-card">
              <strong>Demo login</strong>
              <p>Email: student@studysense.ai</p>
              <p>Password: demo123</p>
            </div>
          </div>

          <div className="auth-card">
            <div className="auth-tabs">
              <button
                className={authMode === 'login' ? 'active' : ''}
                onClick={() => setAuthMode('login')}
              >
                Log in
              </button>
              <button
                className={authMode === 'signup' ? 'active' : ''}
                onClick={() => setAuthMode('signup')}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={authMode === 'login' ? handleLogin : handleSignup} className="auth-form">
              {authMode === 'signup' && (
                <label>
                  Full name
                  <input name="name" value={authForm.name} onChange={handleAuthChange} placeholder="Avery Johnson" />
                </label>
              )}
              <label>
                Email
                <input name="email" type="email" value={authForm.email} onChange={handleAuthChange} placeholder="student@school.edu" />
              </label>
              <label>
                Password
                <input name="password" type="password" value={authForm.password} onChange={handleAuthChange} placeholder="••••••••" />
              </label>
              <button type="submit" className="primary-btn">
                {authMode === 'login' ? 'Enter dashboard' : 'Create account'}
              </button>
            </form>
            {authMessage && <p className="auth-message">{authMessage}</p>}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <div>
          <span className="eyebrow">Private dashboard</span>
          <h1>Welcome back, {activeUser.name.split(' ')[0]}.</h1>
          <p>Study with your own class materials, track progress, and get gentle next-step guidance.</p>
        </div>
        <button className="secondary-btn" onClick={handleLogout}>
          Log out
        </button>
      </header>

      <main className="dashboard-grid">
        <section className="profile-card panel">
          <h2>Student profile</h2>
          <div className="profile-details">
            <div>
              <strong>{activeUser.name}</strong>
              <span>{activeUser.profile.grade}</span>
            </div>
            <div>
              <strong>Learning style</strong>
              <span>{activeUser.profile.learningStyle}</span>
            </div>
            <div>
              <strong>Focus streak</strong>
              <span>{activeUser.profile.streak} days</span>
            </div>
            <div>
              <strong>Study time</strong>
              <span>{activeUser.profile.focusHours}</span>
            </div>
          </div>
        </section>

        <section className="overview-card panel">
          <div className="section-title-row">
            <h2>Learning overview</h2>
            <span className="confidence-pill">Confidence {dashboard.confidence}%</span>
          </div>
          <div className="stat-grid">
            <article>
              <span>Current subject</span>
              <strong>{dashboard.currentSubject}</strong>
            </article>
            <article>
              <span>Current topic</span>
              <strong>{dashboard.currentTopic}</strong>
            </article>
            <article>
              <span>Next step</span>
              <strong>{dashboard.nextStep}</strong>
            </article>
          </div>
          <div className="progress-block">
            <div className="progress-meta">
              <span>Mastery progress</span>
              <strong>{dashboard.mastery}%</strong>
            </div>
            <div className="progress-bar"><span style={{ width: `${dashboard.mastery}%` }} /></div>
          </div>
        </section>

        <section className="path-card panel">
          <h2>Learning path</h2>
          <ul className="path-list">
            {dashboard.learningPath.map((step, index) => (
              <li key={step}>
                <span>{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="weak-card panel">
          <h2>Weak areas detection</h2>
          <div className="tag-list">
            {dashboard.weakAreas.map((area) => (
              <span key={area}>{area}</span>
            ))}
          </div>
          <h3>Recent learning history</h3>
          <ul className="history-list">
            {dashboard.history.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="upload-card panel wide-panel">
          <div className="section-title-row">
            <div>
              <h2>Upload School PDF</h2>
              <p>Upload your school notes, slides, or class PDF to start learning with AI.</p>
            </div>
            <label className="upload-button">
              Choose PDF
              <input type="file" accept=".pdf,application/pdf" onChange={handlePdfUpload} />
            </label>
          </div>
          {uploadMessage && <p className="upload-message">{uploadMessage}</p>}

          {dashboard.uploadedFiles.length === 0 ? (
            <div className="empty-state">
              <h3>No class material uploaded yet</h3>
              <p>Upload your school notes, slides, or class PDF to start learning with AI.</p>
            </div>
          ) : (
            <div className="file-list">
              {dashboard.uploadedFiles.map((file) => (
                <article key={`${file.name}-${file.uploadedAt}`} className="file-card">
                  <div>
                    <strong>{file.name}</strong>
                    <span>{file.status}</span>
                  </div>
                  <p>{file.extractedPreview}</p>
                  <small>{file.uploadedAt}</small>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="lesson-card panel wide-panel">
          <div className="section-title-row">
            <div>
              <h2>{activeLesson.topicTitle}</h2>
              <p>{activeLesson.summary}</p>
            </div>
            <span className="confidence-pill accent">Adaptive tutoring session</span>
          </div>

          <div className="lesson-grid">
            <article>
              <h3>Key concepts</h3>
              <ul>
                {activeLesson.keyConcepts.map((concept) => (
                  <li key={concept}>{concept}</li>
                ))}
              </ul>
            </article>
            <article>
              <h3>Step-by-step explanation</h3>
              <ol>
                {activeLesson.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </article>
            <article>
              <h3>Deeper explanation</h3>
              <p>{activeLesson.deeperExplanation}</p>
            </article>
            <article>
              <h3>Worked example</h3>
              <p>{activeLesson.workedExample}</p>
            </article>
          </div>

          <div className="practice-card">
            <div>
              <h3>Practice question</h3>
              <p>{currentQuestion?.question}</p>
              <span className="hint-chip">Hint: {currentQuestion?.hint}</span>
            </div>
            <div className="practice-inputs">
              <input
                value={answerInput}
                onChange={(event) => setAnswerInput(event.target.value)}
                placeholder="Type your answer or reflection"
              />
              <button className="primary-btn" onClick={handleCheckAnswer}>
                Check answer
              </button>
            </div>
            <p className="feedback-box">{feedback}</p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
