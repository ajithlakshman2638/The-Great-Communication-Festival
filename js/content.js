/* ==========================================================
   content.js - the original Level 2 LC EOS question bank and scoring
   configuration, copied unchanged from
   Input/level_2_language_communication_eos_assessment_v2.html.
   The missions in missions.js are only a game layer over these items:
   every mission returns the index of one of these options.
   ========================================================== */
window.CONTENT = {
  schema: "ulipsu.eos-content.v1",
  eosId: "EOS_L2_LC",
  packageId: "EOS_L2_LC_v1.0.0",
  title: "Level 2 · Language & Communication EOS",
  level: 2,
  theme: "LC",
  themeName: "Language & Communication",
  version: "1.0.0",
  estimatedMinutes: 20,
  scoringConfig: {
    weightsByThinkingLevel: {
      "Recall/Understand": 4,
      "Application": 6,
      "HOTS": 10
    },
    maxPerIlm: 20,
    maxRankPoints: 120,
    bands: [
      { minPercent: 85, band: "Gold", title: "Master Wordsmith", cssClass: "band-gold" },
      { minPercent: 70, band: "Silver", title: "Story Builder", cssClass: "band-silver" },
      { minPercent: 50, band: "Bronze", title: "Rising Communicator", cssClass: "band-bronze" },
      { minPercent: 0,  band: "Explorer", title: "Curious Explorer", cssClass: "band-explorer" }
    ]
  },
  ilms: [
    { code: "L2LC01", name: "Active Listening & Constructive Dialogue" },
    { code: "L2LC02", name: "Digital & Context-Aware Messaging" },
    { code: "L2LC03", name: "Writing Informative Travel Guides" },
    { code: "L2LC04", name: "Public Announcements & Calls to Action" },
    { code: "L2LC05", name: "Dynamic Sports Commentary" },
    { code: "L2LC06", name: "Confident Speech & Live Presentation" }
  ],
  questions: [
    /* ---------------- ILM 1: L2LC01 · Active Listening & Constructive Dialogue ---------------- */
    {
      qid: "L2-LC-001",
      number: 1,
      ilmCode: "L2LC01",
      ilmName: "Active Listening & Constructive Dialogue",
      lo: "LC.L2.01.1",
      bloom: "Understand",
      thinkingLevel: "Recall/Understand",
      difficulty: "Easy",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "What is a key characteristic of active listening in negotiation?",
      options: [
        "Thinking about your response while listening carefully",
        "Listening carefully and responding thoughtfully",
        "Focusing on the main points while the other person speaks"
      ],
      correct: [1]
    },
    {
      qid: "L2-LC-002",
      number: 2,
      ilmCode: "L2LC01",
      ilmName: "Active Listening & Constructive Dialogue",
      lo: "LC.L2.01.2",
      bloom: "Apply",
      thinkingLevel: "Application",
      difficulty: "Medium",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "In a group discussion, Sam summarises others’ points before responding. Which skill is he demonstrating?",
      options: [
        "Active listening to ask questions and clarify ideas",
        "Active listening to show understanding of others’ ideas",
        "Active listening to notice tone and body language"
      ],
      correct: [1]
    },
    {
      qid: "L2-LC-003",
      number: 3,
      ilmCode: "L2LC01",
      ilmName: "Active Listening & Constructive Dialogue",
      lo: "LC.L2.01.3",
      bloom: "Evaluate",
      thinkingLevel: "HOTS",
      difficulty: "Hard",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "Mia keeps interrupting Leo during a debate without acknowledging his views. What should she do to improve?",
      options: [
        "Ask questions to understand Leo’s concerns before replying",
        "Explain her points more clearly to persuade Leo",
        "Pause and consider Leo’s ideas before giving her opinion"
      ],
      correct: [0]
    },

    /* ---------------- ILM 2: L2LC02 · Digital & Context-Aware Messaging ---------------- */
    {
      qid: "L2-LC-004",
      number: 4,
      ilmCode: "L2LC02",
      ilmName: "Digital & Context-Aware Messaging",
      lo: "LC.L2.02.1",
      bloom: "Understand",
      thinkingLevel: "Recall/Understand",
      difficulty: "Easy",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "Which sentence best represents an informal digital message?",
      options: [
        "Hey! Can you send me the meeting link?'",
        "Could you send me the meeting link quickly?'",
        "Please send me the meeting link soon.'"
      ],
      correct: [0]
    },
    {
      qid: "L2-LC-005",
      number: 5,
      ilmCode: "L2LC02",
      ilmName: "Digital & Context-Aware Messaging",
      lo: "LC.L2.02.2",
      bloom: "Apply",
      thinkingLevel: "Application",
      difficulty: "Medium",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "Which closing is most appropriate for a professional email?",
      options: [
        "Catch you later",
        "See you soon",
        "Best regards"
      ],
      correct: [2]
    },
    {
      qid: "L2-LC-006",
      number: 6,
      ilmCode: "L2LC02",
      ilmName: "Digital & Context-Aware Messaging",
      lo: "LC.L2.02.3",
      bloom: "Analyze",
      thinkingLevel: "HOTS",
      difficulty: "Hard",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "Aman uses slang with his teacher while Sara uses formal language with her friend. What does this reveal about both writers?",
      options: [
        "Both are experimenting with different communication styles",
        "Aman's message will fail while Sara's will still be understood",
        "Both lack awareness of how context shapes communication"
      ],
      correct: [2]
    },

    /* ---------------- ILM 3: L2LC03 · Writing Informative Travel Guides ---------------- */
    {
      qid: "L2-LC-007",
      number: 7,
      ilmCode: "L2LC03",
      ilmName: "Writing Informative Travel Guides",
      lo: "LC.L2.03.1",
      bloom: "Understand",
      thinkingLevel: "Recall/Understand",
      difficulty: "Easy",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "What is the primary purpose of a travel guide?",
      options: [
        "To inspire readers to explore a destination",
        "To help travellers plan and navigate a trip",
        "To document the cultural history of a place"
      ],
      correct: [1]
    },
    {
      qid: "L2-LC-008",
      number: 8,
      ilmCode: "L2LC03",
      ilmName: "Writing Informative Travel Guides",
      lo: "LC.L2.03.2",
      bloom: "Apply",
      thinkingLevel: "Application",
      difficulty: "Medium",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "A student is writing a travel guide section on local food. What should they include?",
      options: [
        "Names of dishes with descriptions and context",
        "A list of restaurants ranked by price and location",
        "Recipes and cooking instructions for local dishes"
      ],
      correct: [0]
    },
    {
      qid: "L2-LC-009",
      number: 9,
      ilmCode: "L2LC03",
      ilmName: "Writing Informative Travel Guides",
      lo: "LC.L2.03.3",
      bloom: "Evaluate",
      thinkingLevel: "HOTS",
      difficulty: "Hard",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "A travel guide uses local phrases but gives no explanation. What is the likely impact on readers?",
      options: [
        "Readers will appreciate the authentic cultural touch.",
        "Readers may be inspired to learn the local language.",
        "Readers may feel excluded rather than immersed."
      ],
      correct: [2]
    },

    /* ---------------- ILM 4: L2LC04 · Public Announcements & Calls to Action ---------------- */
    {
      qid: "L2-LC-010",
      number: 10,
      ilmCode: "L2LC04",
      ilmName: "Public Announcements & Calls to Action",
      lo: "LC.L2.04.1",
      bloom: "Understand",
      thinkingLevel: "Recall/Understand",
      difficulty: "Easy",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "What is the key purpose of a 'call to action' in a public announcement?",
      options: [
        "To provide background context on the topic",
        "To guide the audience towards a specific response",
        "To summarise the main point of the announcement"
      ],
      correct: [1]
    },
    {
      qid: "L2-LC-011",
      number: 11,
      ilmCode: "L2LC04",
      ilmName: "Public Announcements & Calls to Action",
      lo: "LC.L2.04.2",
      bloom: "Apply",
      thinkingLevel: "Application",
      difficulty: "Medium",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "A student is writing a school announcement about a missing library book. What should they include first?",
      options: [
        "A plea for honesty and responsible behaviour",
        "The consequences of keeping a borrowed book too long",
        "A clear description of the book and where to return it"
      ],
      correct: [2]
    },
    {
      qid: "L2-LC-012",
      number: 12,
      ilmCode: "L2LC04",
      ilmName: "Public Announcements & Calls to Action",
      lo: "LC.L2.04.3",
      bloom: "Evaluate",
      thinkingLevel: "HOTS",
      difficulty: "Hard",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "A PSA on littering ends with 'Littering is bad'. What is the biggest weakness of this closing?",
      options: [
        "It does not tell the audience what they should do.",
        "It does not tell the audience why littering is harmful.",
        "It uses language that is too simple for the audience."
      ],
      correct: [0]
    },

    /* ---------------- ILM 5: L2LC05 · Dynamic Sports Commentary ---------------- */
    {
      qid: "L2-LC-013",
      number: 13,
      ilmCode: "L2LC05",
      ilmName: "Dynamic Sports Commentary",
      lo: "LC.L2.05.1",
      bloom: "Understand",
      thinkingLevel: "Recall/Understand",
      difficulty: "Easy",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "Which combination of elements makes sports commentary most effective?",
      options: [
        "A formal tone, complex vocabulary, and long sentences",
        "Precise statistics, neutral tone, and factual descriptions",
        "Accurate jargon, varied pace, and descriptive language"
      ],
      correct: [2]
    },
    {
      qid: "L2-LC-014",
      number: 14,
      ilmCode: "L2LC05",
      ilmName: "Dynamic Sports Commentary",
      lo: "LC.L2.05.2",
      bloom: "Apply",
      thinkingLevel: "Application",
      difficulty: "Medium",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "A commentator describes a goal as 'the ball went in'. What is wrong with this?",
      options: [
        "It uses informal language unsuitable for commentary.",
        "It lacks the energy and detail the moment deserves.",
        "It does not mention which player scored the goal."
      ],
      correct: [1]
    },
    {
      qid: "L2-LC-015",
      number: 15,
      ilmCode: "L2LC05",
      ilmName: "Dynamic Sports Commentary",
      lo: "LC.L2.05.3",
      bloom: "Evaluate",
      thinkingLevel: "HOTS",
      difficulty: "Hard",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "A commentator covers a tense final minute with the same calm tone throughout. What is the likely impact?",
      options: [
        "Listeners may find the commentary hard to follow.",
        "Listeners may feel the commentary lacks excitement.",
        "Listeners may appreciate the consistent neutral tone."
      ],
      correct: [1]
    },

    /* ---------------- ILM 6: L2LC06 · Confident Speech & Live Presentation ---------------- */
    {
      qid: "L2-LC-016",
      number: 16,
      ilmCode: "L2LC06",
      ilmName: "Confident Speech & Live Presentation",
      lo: "LC.L2.06.1",
      bloom: "Understand",
      thinkingLevel: "Recall/Understand",
      difficulty: "Easy",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "What is the purpose of varying your tone and pace during a speech?",
      options: [
        "To show the audience that you have rehearsed well",
        "To ensure all your points are delivered with equal clarity",
        "To help the audience follow and engage with the content"
      ],
      correct: [2]
    },
    {
      qid: "L2-LC-017",
      number: 17,
      ilmCode: "L2LC06",
      ilmName: "Confident Speech & Live Presentation",
      lo: "LC.L2.06.2",
      bloom: "Apply",
      thinkingLevel: "Application",
      difficulty: "Medium",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "A student is asked an unexpected question at a science fair. What is the best first step?",
      options: [
        "Admit uncertainty and redirect to the display board",
        "Pause, restate the question, and organise a response",
        "Answer immediately using the nearest exhibit on display"
      ],
      correct: [1]
    },
    {
      qid: "L2-LC-018",
      number: 18,
      ilmCode: "L2LC06",
      ilmName: "Confident Speech & Live Presentation",
      lo: "LC.L2.06.3",
      bloom: "Evaluate",
      thinkingLevel: "HOTS",
      difficulty: "Hard",
      type: "mcq-single",
      lockOptionOrder: false,
      scenario: "",
      stem: "A student presents well but keeps looking at their notes. What is the most likely impact on the audience?",
      options: [
        "They may question the student's knowledge of the topic.",
        "They may find the presentation too detailed to follow.",
        "They may feel the student is nervous but well-prepared."
      ],
      correct: [0]
    }
  ]
};
