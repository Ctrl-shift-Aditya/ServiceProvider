(function (App) {
  'use strict';

  function offsetDateISO(deltaDays) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + deltaDays);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function offsetTimestampISO(deltaHours) {
    var d = new Date(Date.now() + deltaHours * 3600 * 1000);
    return d.toISOString();
  }

  var APP_CONFIG = {
    brandName: 'VidyaEdge Partner',
    partnerTier: 'Verified Educator • Top Mentor',
    currencySymbol: '₹',
    gstRate: 0.18,
    commissionRate: 0.12,
    categories: ['Live Cohorts', '1-on-1 Tutoring', 'Recorded Courses', 'Test Series', 'Workshops']
  };

  var SIMILAR_PROVIDERS = [
    {
      id: 'sp-peer-1',
      name: 'Prof. Vikramaditya Rao',
      initials: 'VR',
      specialty: 'Quantitative Finance & Python Modeling',
      location: 'Bengaluru • Online',
      rating: 4.9,
      reviewCount: 118,
      verified: true,
      startingPrice: 1800,
      summary: 'Ex-quant researcher helping professionals transition into Python analytics, algorithmic modeling, and interview readiness.'
    },
    {
      id: 'sp-peer-2',
      name: 'Sankalp STEM Mentors',
      initials: 'SS',
      specialty: 'JEE Physics, Chemistry & Olympiad Coaching',
      location: 'Hyderabad • Hybrid',
      rating: 4.8,
      reviewCount: 204,
      verified: true,
      startingPrice: 4500,
      summary: 'Small-cohort concept clinics and weekly diagnostic mocks for Class 11–12 JEE & BITSAT aspirants.'
    },
    {
      id: 'sp-peer-3',
      name: 'Niharika Sen',
      initials: 'NS',
      specialty: 'SQL, Tableau & Product Analytics',
      location: 'Mumbai • Online',
      rating: 4.9,
      reviewCount: 89,
      verified: true,
      startingPrice: 1299,
      summary: 'Hands-on portfolio sprint coach specializing in product metrics, A/B testing case studies, and BI storytelling.'
    }
  ];

  function createPublicProfileSeed() {
    return {
      publishStatus: 'published',
      lastSavedAt: offsetTimestampISO(-1),
      lastPublishedAt: offsetTimestampISO(-1),
      slug: 'horizon-learning-academy',
      appearance: {
        accentPreset: 'orange',
        coverPreset: 'cover-grid-amber',
        coverDataUrl: '',
        avatarDataUrl: ''
      },
      identity: {
        displayName: 'Horizon Learning Academy',
        headline: 'Ph.D.-Led Data Analytics, Python & JEE/CBSE STEM Mentorship',
        primaryCategory: 'Data Science & STEM Education',
        shortIntro: 'Practical, outcome-focused cohorts and 1-on-1 mentorship led by Dr. Ananya Deshmukh—helping 2,400+ learners master Python, SQL, and competitive Physics & Mathematics.',
        about: 'Horizon Learning Academy bridges academic rigor with real-world problem solving. Whether you are preparing for campus tech interviews, transitioning into Data Analytics, or targeting 95%+ in JEE & CBSE Board exams, our small-group cohorts emphasize live code reviews, structured feedback, and measurable outcomes.\n\nEvery learner receives recorded session replays, curated practice sheets, and direct mentor office hours.',
        location: 'Pune, India',
        serviceMode: 'hybrid',
        languages: ['English', 'Hindi', 'Marathi'],
        experienceYears: 11
      },
      sectionMeta: {
        services:     { visible: true, order: 0 },
        about:        { visible: true, order: 1 },
        skills:       { visible: true, order: 2 },
        portfolio:    { visible: true, order: 3 },
        experience:   { visible: true, order: 4 },
        education:    { visible: true, order: 5 },
        credentials:  { visible: true, order: 6 },
        testimonials: { visible: true, order: 7 },
        availability: { visible: true, order: 8 },
        faqs:         { visible: true, order: 9 },
        social:       { visible: true, order: 10 }
      },
      services: [
        {
          id: 'psrv-1',
          title: 'Full-Stack Data Analytics Bootcamp',
          category: 'Live Cohorts',
          shortDesc: '8-week live cohort covering SQL, Python Pandas, Power BI dashboards, and capstone reviews.',
          detailedDesc: 'Includes 24 live interactive classes, weekly graded datasets, and 1-on-1 mock analyst interviews.',
          inclusions: ['24 live classes + HD recordings', '3 real-world capstone projects', '1-on-1 resume & SQL portfolio review'],
          deliveryMode: 'online',
          pricingModel: 'fixed',
          price: 14999,
          durationLabel: '8 Weeks',
          tags: ['SQL', 'Python', 'Power BI'],
          imageDataUrl: '',
          featured: true
        },
        {
          id: 'psrv-2',
          title: '1-on-1 Python & DSA Mentorship',
          category: '1-on-1 Tutoring',
          shortDesc: 'Personalized coding drills, recursion walkthroughs, and interview prep tailored to your pace.',
          detailedDesc: 'Diagnostic baseline assessment followed by weekly live debugging and curated LeetCode-style sets.',
          inclusions: ['60-min live 1-on-1 session', 'Custom practice sheet', 'Async code review via inbox'],
          deliveryMode: 'both',
          pricingModel: 'starting_at',
          price: 1499,
          durationLabel: '60 mins / session',
          tags: ['Python', 'DSA', 'Interview Prep'],
          imageDataUrl: '',
          featured: true
        },
        {
          id: 'psrv-3',
          title: 'Custom Institutional / Corporate Analytics Workshop',
          category: 'Workshops',
          shortDesc: 'Tailored SQL, Excel, and BI upskilling sprints for college departments or analyst teams.',
          detailedDesc: 'Curriculum customized around your team datasets, schedule, and skill benchmarks.',
          inclusions: ['Pre-workshop skill audit', 'Custom dataset & workbook', 'Completion assessment report'],
          deliveryMode: 'both',
          pricingModel: 'quote',
          price: null,
          durationLabel: '2–5 Days (Flexible)',
          tags: ['Corporate Training', 'Power BI', 'Custom Syllabus'],
          imageDataUrl: '',
          featured: false
        }
      ],
      experience: [
        {
          id: 'exp-1',
          organization: 'Horizon Learning Academy',
          role: 'Founder & Lead STEM / Data Science Educator',
          startDate: '2019-06',
          endDate: '',
          current: true,
          responsibilities: 'Design cohort curricula, lead live Python/SQL bootcamps, and oversee faculty mentorship quality.',
          accomplishments: 'Mentored 2,400+ learners with 4.9★ average rating and 420+ verified career/exam placements.'
        },
        {
          id: 'exp-2',
          organization: 'FinSight Analytics Labs',
          role: 'Lead Data Scientist',
          startDate: '2016-07',
          endDate: '2019-05',
          current: false,
          responsibilities: 'Led a 9-person analytics team building credit-risk models and executive BI pipelines.',
          accomplishments: 'Reduced reporting latency by 62% and mentored 18 junior analysts into senior roles.'
        }
      ],
      education: [
        {
          id: 'edu-1',
          institution: 'IIT Bombay',
          degree: 'Ph.D.',
          field: 'Computer Science & Machine Learning',
          startYear: '2012',
          endYear: '2016',
          description: 'Doctoral research in applied statistical learning and interpretable data pipelines.',
          url: ''
        },
        {
          id: 'edu-2',
          institution: 'College of Engineering, Pune (COEP)',
          degree: 'B.Tech',
          field: 'Computer Engineering',
          startYear: '2008',
          endYear: '2012',
          description: 'Graduated with First Class Distinction; Teaching Assistant for Algorithms.',
          url: ''
        }
      ],
      credentials: [
        {
          id: 'cred-1',
          name: 'Ph.D. Degree & Academic Identity Verification',
          issuer: 'VidyaEdge Trust & Safety (IIT Bombay Record)',
          issueDate: '2016-08',
          expiryDate: '',
          credentialId: 'PHD-CS-2016-IITB',
          verificationUrl: '',
          docName: 'IITB_Doctoral_Certificate.pdf',
          docPreviewUrl: '',
          verificationStatus: 'verified'
        },
        {
          id: 'cred-2',
          name: 'Microsoft Certified: Power BI Data Analyst Associate',
          issuer: 'Microsoft',
          issueDate: '2024-03',
          expiryDate: '2027-03',
          credentialId: 'MS-PL300-88412',
          verificationUrl: 'https://learn.microsoft.com/',
          docName: 'PL300_Badge.png',
          docPreviewUrl: '',
          verificationStatus: 'verification_pending'
        },
        {
          id: 'cred-3',
          name: 'CBSE Senior Secondary Pedagogy Fellowship',
          issuer: 'National Educator Guild',
          issueDate: '2022-11',
          expiryDate: '',
          credentialId: 'NEG-2022-419',
          verificationUrl: '',
          docName: 'Pedagogy_Fellowship.pdf',
          docPreviewUrl: '',
          verificationStatus: 'submitted'
        },
        {
          id: 'cred-4',
          name: 'Advanced SQL & Warehouse Modeling Workshop Lead',
          issuer: 'Pune Data Practitioners Forum',
          issueDate: '2023-05',
          expiryDate: '',
          credentialId: '',
          verificationUrl: '',
          docName: '',
          docPreviewUrl: '',
          verificationStatus: 'not_verified'
        }
      ],
      portfolio: [
        {
          id: 'port-1',
          title: 'Retail Cohort SQL & Power BI Revenue Suite',
          category: 'Analytics Curriculum',
          shortDesc: 'End-to-end multi-table retail dataset and executive retention dashboard used in our flagship cohort.',
          role: 'Lead Architect & Instructor',
          tools: ['PostgreSQL', 'Power BI', 'DAX'],
          outcome: 'Adopted by 140+ learners; 38 alumni showcased this project in analyst interviews.',
          projectUrl: 'https://github.com/',
          videoUrl: '',
          coverDataUrl: '',
          galleryUrls: [],
          featured: true
        },
        {
          id: 'port-2',
          title: 'Interactive JEE Mechanics Visual Derivation Pack',
          category: 'STEM Pedagogy',
          shortDesc: 'Step-by-step rotational dynamics and electrostatics problem-solving playbook for rank boosters.',
          role: 'Curriculum Co-Author',
          tools: ['LaTeX', 'Python Matplotlib', 'Diagnostic Rubrics'],
          outcome: 'Helped 2025 cohort students improve physics mock accuracy by 28% in 6 weeks.',
          projectUrl: '',
          videoUrl: 'https://www.youtube.com/',
          coverDataUrl: '',
          galleryUrls: [],
          featured: true
        }
      ],
      externalTestimonials: [
        {
          id: 'ext-1',
          authorName: 'Arvind Subramanian',
          authorRole: 'Engineering Manager, CloudScale India',
          text: 'We engaged Dr. Ananya for a 4-day SQL & BI upskilling sprint for 22 associate analysts. Her clarity and live debugging sessions elevated our team output within two weeks.',
          photoDataUrl: '',
          sourceUrl: 'https://www.linkedin.com/',
          authorized: true
        }
      ],
      socialLinks: [
        { id: 'soc-1', platform: 'Website', label: 'Horizon Academy Site', url: 'https://horizonacademy.in' },
        { id: 'soc-2', platform: 'LinkedIn', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
        { id: 'soc-3', platform: 'GitHub', label: 'GitHub Curriculum', url: 'https://github.com/' },
        { id: 'soc-4', platform: 'YouTube', label: 'Free Demo Lectures', url: 'https://www.youtube.com/' }
      ],
      skills: [
        { id: 'sk-1', name: 'Data Analytics & SQL', category: 'Data & Code', primary: true },
        { id: 'sk-2', name: 'Python & DSA', category: 'Data & Code', primary: true },
        { id: 'sk-3', name: 'Power BI & DAX', category: 'Data & Code', primary: true },
        { id: 'sk-4', name: 'JEE Physics', category: 'STEM Prep', primary: false },
        { id: 'sk-5', name: 'CBSE Class 12 Maths', category: 'STEM Prep', primary: false },
        { id: 'sk-6', name: 'CAT Quant & DI/LR', category: 'STEM Prep', primary: false },
        { id: 'sk-7', name: 'Interview Coaching', category: 'Mentorship', primary: false }
      ],
      availabilityPrefs: {
        acceptingClients: true,
        statusLabel: 'Accepting New Cohorts & 1-on-1 Trials',
        responseTime: 'Within 2 hours',
        preferredMode: 'Online Live & Pune Hybrid',
        serviceAreas: 'Pan-India (Online) • Pune (Onsite)',
        leadTime: '24 hours advance booking',
        workingHours: 'Mon–Sat, 9:00 AM – 8:30 PM IST'
      },
      faqs: [
        {
          id: 'faq-1',
          question: 'Do I get class recordings if I miss a live session?',
          answer: 'Yes. Every live cohort and 1-on-1 session includes HD video replay, annotated slides, and dataset links within 2 hours of class completion.'
        },
        {
          id: 'faq-2',
          question: 'Can I book a diagnostic trial before joining a full cohort?',
          answer: 'Yes! You can request a 1-on-1 trial session or consultation to assess your current level and get a personalized learning roadmap.'
        },
        {
          id: 'faq-3',
          question: 'What background do I need for the Data Analytics Bootcamp?',
          answer: 'No prior coding experience is mandatory. Basic comfort with spreadsheets and logical problem-solving is enough to start.'
        }
      ]
    };
  }

  function createSeedState() {
    var today = offsetDateISO(0);
    var tomorrow = offsetDateISO(1);
    var dayPlus2 = offsetDateISO(2);

    var courses = [
      {
        id: 'crs-1',
        title: 'Full-Stack Data Analytics Bootcamp',
        category: 'Live Cohorts',
        level: 'Intermediate',
        pricingType: 'cohort',
        price: 14999,
        durationLabel: '8 Weeks • 24 Classes',
        durationMins: 90,
        seatsFilled: 22,
        seatCapacity: 25,
        gradient: 'grad-1',
        active: true,
        enrolmentsCount: 142,
        description: 'Hands-on SQL, Python, Power BI, and capstone analytics projects with live weekend code reviews.',
        syllabus: ['Module 1: Advanced SQL & Data Modelling', 'Module 2: Python Pandas & Exploratory Analysis', 'Module 3: Power BI Dashboards & Storytelling', 'Module 4: Live Capstone & Mock Interviews'],
        addons: [
          { name: '1-on-1 Portfolio Review', price: 1499 },
          { name: 'Printed Workbook Kit', price: 599 }
        ]
      },
      {
        id: 'crs-2',
        title: '1-on-1 Python & DSA Mentorship',
        category: '1-on-1 Tutoring',
        level: 'Beginner',
        pricingType: 'session',
        price: 1499,
        durationLabel: '60 mins / session',
        durationMins: 60,
        seatsFilled: 8,
        seatCapacity: 10,
        gradient: 'grad-2',
        active: true,
        enrolmentsCount: 96,
        description: 'Personalised 1-on-1 problem solving, recursion, trees, and interview coding drills tailored to your pace.',
        syllabus: ['Arrays, Hashing & Two Pointers', 'Recursion, Backtracking & Trees', 'Dynamic Programming Foundations'],
        addons: [
          { name: 'Extra Mock Coding Round', price: 499 }
        ]
      },
      {
        id: 'crs-3',
        title: 'JEE Main & Advanced Physics Mastery',
        category: 'Live Cohorts',
        level: 'Exam Prep',
        pricingType: 'cohort',
        price: 9999,
        durationLabel: '12 Weeks • 36 Classes',
        durationMins: 90,
        seatsFilled: 28,
        seatCapacity: 30,
        gradient: 'grad-3',
        active: true,
        enrolmentsCount: 184,
        description: 'Concept-first mechanics, electrodynamics, and optics with daily practice sheets and ranker doubt clinics.',
        syllabus: ['Rotational Mechanics & Gravitation', 'Electrostatics & Current Electricity', 'Magnetism, EMI & Modern Physics'],
        addons: [
          { name: 'NTA Pattern Test Pack', price: 999 }
        ]
      },
      {
        id: 'crs-4',
        title: 'CBSE Class 12 Mathematics Board Sprint',
        category: 'Live Cohorts',
        level: 'Exam Prep',
        pricingType: 'cohort',
        price: 4999,
        durationLabel: '6 Weeks • 18 Classes',
        durationMins: 75,
        seatsFilled: 19,
        seatCapacity: 25,
        gradient: 'grad-4',
        active: true,
        enrolmentsCount: 118,
        description: 'High-yield Calculus, Vectors, 3D Geometry, and step-marking answer writing for 95%+ board scores.',
        syllabus: ['Continuity, Differentiability & Integrals', 'Differential Equations & Vectors', '3D Geometry & Linear Programming'],
        addons: []
      },
      {
        id: 'crs-5',
        title: 'CAT Quantitative & DI/LR Test Series',
        category: 'Test Series',
        level: 'Exam Prep',
        pricingType: 'fixed',
        price: 2499,
        durationLabel: '20 Proctored Mocks',
        durationMins: 60,
        seatsFilled: 46,
        seatCapacity: 60,
        gradient: 'grad-5',
        active: true,
        enrolmentsCount: 210,
        description: 'All-India percentile benchmarking, video solutions for every set, and live strategy debriefs.',
        syllabus: ['10 Full-Length CAT Mock Tests', '10 Sectional DI/LR & QA Drills', 'Weekly Live Error-Log Review'],
        addons: []
      },
      {
        id: 'crs-6',
        title: 'SQL & Power BI Weekend Workshop',
        category: 'Workshops',
        level: 'Beginner',
        pricingType: 'fixed',
        price: 999,
        durationLabel: '2 Days • 6 Hours',
        durationMins: 120,
        seatsFilled: 34,
        seatCapacity: 40,
        gradient: 'grad-2',
        active: true,
        enrolmentsCount: 75,
        description: 'Build an executive sales dashboard from raw CSVs in one weekend—ideal for aspiring analysts.',
        syllabus: ['SQL Joins, CTEs & Window Functions', 'Power BI DAX & Interactive Visuals'],
        addons: []
      },
      {
        id: 'crs-7',
        title: 'Python Foundations Self-Paced Library',
        category: 'Recorded Courses',
        level: 'Beginner',
        pricingType: 'fixed',
        price: 1999,
        durationLabel: '32 Video Lessons',
        durationMins: 45,
        seatsFilled: 64,
        seatCapacity: 100,
        gradient: 'grad-1',
        active: false,
        enrolmentsCount: 64,
        description: 'HD recorded lectures with downloadable Jupyter notebooks and automated coding quizzes.',
        syllabus: ['Python Syntax & Data Structures', 'OOP, File Handling & APIs'],
        addons: []
      }
    ];

    var faculty = [
      {
        id: 'fac-1',
        name: 'Dr. Ananya Deshmukh',
        role: 'Founder & Lead Mentor',
        specialisation: 'Data Analytics & Python',
        phone: '+91 98230 44110',
        status: 'in_class',
        rating: 4.9
      },
      {
        id: 'fac-2',
        name: 'Prof. Rajeshwar Iyer',
        role: 'Senior Physics Educator',
        specialisation: 'JEE Physics & Mechanics',
        phone: '+91 98221 77402',
        status: 'available',
        rating: 4.9
      },
      {
        id: 'fac-3',
        name: 'Meenakshi Krishnan',
        role: 'Mathematics & CAT Mentor',
        specialisation: 'CBSE Maths & CAT Quant',
        phone: '+91 97650 33819',
        status: 'available',
        rating: 4.8
      },
      {
        id: 'fac-4',
        name: 'Karanvir Singh',
        role: 'Teaching Assistant & Lab Coach',
        specialisation: 'SQL, Power BI & Doubt Clinics',
        phone: '+91 99210 61845',
        status: 'reviewing',
        rating: 4.8
      }
    ];

    function calcSessionNumbers(base, addons) {
      var addonsSum = (addons || []).reduce(function (s, a) { return s + Number(a.price || 0); }, 0);
      var subtotal = base + addonsSum;
      var gstAmount = Math.round(subtotal * APP_CONFIG.gstRate);
      var totalAmount = subtotal + gstAmount;
      var commissionAmount = Math.round(totalAmount * APP_CONFIG.commissionRate);
      var netPayout = totalAmount - commissionAmount;
      return {
        baseFee: base,
        gstAmount: gstAmount,
        totalAmount: totalAmount,
        commissionAmount: commissionAmount,
        netPayout: netPayout
      };
    }

    function makeSession(cfg) {
      var nums = calcSessionNumbers(cfg.baseFee, cfg.addons);
      return Object.assign({
        addons: [],
        meetingLink: 'https://meet.vidyaedge.in/room/' + cfg.id.toLowerCase(),
        recordingUploaded: cfg.status === 'completed',
        attendanceRoster: [
          { name: cfg.studentName, present: cfg.status === 'completed' || cfg.status === 'live' },
          { name: 'Aarav Kulkarni', present: cfg.status === 'completed' },
          { name: 'Ishita Banerjee', present: cfg.status === 'completed' || cfg.status === 'live' }
        ],
        lessonPlan: [
          { label: 'Share pre-read slides & dataset', done: cfg.status !== 'pending' },
          { label: 'Live concept walkthrough & Q&A', done: cfg.status === 'completed' },
          { label: 'Assign practice worksheet & upload recording', done: cfg.status === 'completed' }
        ],
        notes: '',
        isManual: false,
        createdAt: offsetTimestampISO(-16)
      }, nums, cfg);
    }

    var sessions = [
      // Pending Trial / Enrolment Requests
      makeSession({
        id: 'VE-2048',
        studentName: 'Rohan Verma',
        studentPhone: '+91 98204 51290',
        studentEmail: 'rohan.verma@example.in',
        courseId: 'crs-2',
        courseTitle: '1-on-1 Python & DSA Mentorship',
        batchCode: '1-ON-1',
        category: '1-on-1 Tutoring',
        mode: 'Live 1-on-1',
        learningGoal: 'Prepare for campus placement coding rounds in 6 weeks.',
        addons: [{ name: 'Extra Mock Coding Round', price: 499 }],
        date: today,
        startTime: '17:00',
        durationMins: 60,
        facultyId: 'fac-1',
        status: 'pending',
        baseFee: 1499,
        notes: 'Requested diagnostic Python trial focusing on recursion and trees.'
      }),
      makeSession({
        id: 'VE-2049',
        studentName: 'Tanvi Joshi',
        studentPhone: '+91 98601 88321',
        studentEmail: 'tanvi.joshi@example.in',
        courseId: 'crs-4',
        courseTitle: 'CBSE Class 12 Mathematics Board Sprint',
        batchCode: 'CBSE-12B',
        category: 'Live Cohorts',
        mode: 'Cohort Batch',
        learningGoal: 'Target 96+ in CBSE Maths board exam; needs help in Integration.',
        date: tomorrow,
        startTime: '16:00',
        durationMins: 75,
        facultyId: 'fac-3',
        status: 'pending',
        baseFee: 4999
      }),
      makeSession({
        id: 'VE-2050',
        studentName: 'Siddharth Nair',
        studentPhone: '+91 97302 19450',
        studentEmail: 'siddharth.n@example.in',
        courseId: 'crs-1',
        courseTitle: 'Full-Stack Data Analytics Bootcamp',
        batchCode: 'DS-14',
        category: 'Live Cohorts',
        mode: 'Cohort Batch',
        learningGoal: 'Transition from Operations to Business Analyst role.',
        addons: [{ name: '1-on-1 Portfolio Review', price: 1499 }],
        date: dayPlus2,
        startTime: '19:00',
        durationMins: 90,
        facultyId: 'fac-1',
        status: 'pending',
        baseFee: 14999
      }),

      // Today's Live & Scheduled Classes
      makeSession({
        id: 'VE-2047',
        studentName: 'Batch #DS-14 (22 Learners)',
        studentPhone: '+91 98230 44110',
        studentEmail: 'cohort-ds14@horizonacademy.in',
        courseId: 'crs-1',
        courseTitle: 'Full-Stack Data Analytics Bootcamp',
        batchCode: 'DS-14',
        category: 'Live Cohorts',
        mode: 'Cohort Batch',
        learningGoal: 'Week 4: Window Functions & Cohort Retention SQL Queries.',
        date: today,
        startTime: '11:00',
        durationMins: 90,
        facultyId: 'fac-1',
        status: 'live',
        baseFee: 14999,
        lessonPlan: [
          { label: 'Share SQL retail dataset & problem brief', done: true },
          { label: 'Live concept walkthrough & Q&A', done: true },
          { label: 'Assign practice worksheet & upload recording', done: false }
        ],
        notes: '20/22 learners joined on time; focus on LAG/LEAD examples.'
      }),
      makeSession({
        id: 'VE-2046',
        studentName: 'Aditi Sharma',
        studentPhone: '+91 98114 72903',
        studentEmail: 'aditi.s@example.in',
        courseId: 'crs-3',
        courseTitle: 'JEE Main & Advanced Physics Mastery',
        batchCode: 'JEE-09',
        category: 'Live Cohorts',
        mode: 'Doubt Clearing',
        learningGoal: 'Rotational inertia & rolling motion numericals.',
        date: today,
        startTime: '15:00',
        durationMins: 60,
        facultyId: 'fac-2',
        status: 'link_sent',
        baseFee: 2999,
        notes: 'Joining link sent via Student Inbox & SMS reminder.'
      }),
      makeSession({
        id: 'VE-2045',
        studentName: 'Batch #CBSE-12A (19 Learners)',
        studentPhone: '+91 97650 33819',
        studentEmail: 'cbse12a@horizonacademy.in',
        courseId: 'crs-4',
        courseTitle: 'CBSE Class 12 Mathematics Board Sprint',
        batchCode: 'CBSE-12A',
        category: 'Live Cohorts',
        mode: 'Cohort Batch',
        learningGoal: 'Definite Integrals & Area Under Curves PYQ Sprint.',
        date: today,
        startTime: '18:30',
        durationMins: 75,
        facultyId: 'fac-3',
        status: 'upcoming',
        baseFee: 4999
      }),
      makeSession({
        id: 'VE-2044',
        studentName: 'Neha Deshpande',
        studentPhone: '+91 98901 66341',
        studentEmail: 'neha.d@example.in',
        courseId: 'crs-2',
        courseTitle: '1-on-1 Python & DSA Mentorship',
        batchCode: '1-ON-1',
        category: '1-on-1 Tutoring',
        mode: 'Live 1-on-1',
        learningGoal: 'Graph BFS/DFS & shortest path patterns.',
        date: today,
        startTime: '09:00',
        durationMins: 60,
        facultyId: 'fac-1',
        status: 'completed',
        baseFee: 1499
      }),
      makeSession({
        id: 'VE-2043',
        studentName: 'Arjun Malhotra',
        studentPhone: '+91 98860 55418',
        studentEmail: 'arjun.m@example.in',
        courseId: 'crs-6',
        courseTitle: 'SQL & Power BI Weekend Workshop',
        batchCode: 'WK-08',
        category: 'Workshops',
        mode: 'Cohort Batch',
        learningGoal: 'DAX calculated columns vs measures.',
        date: tomorrow,
        startTime: '11:00',
        durationMins: 120,
        facultyId: 'fac-4',
        status: 'upcoming',
        baseFee: 999
      }),

      // Historical Completed & Cancelled Enrolments
      makeSession({
        id: 'VE-2042',
        studentName: 'Ishaan Chatterjee',
        studentPhone: '+91 98301 44912',
        studentEmail: 'ishaan.c@example.in',
        courseId: 'crs-1',
        courseTitle: 'Full-Stack Data Analytics Bootcamp',
        batchCode: 'DS-13',
        category: 'Live Cohorts',
        mode: 'Cohort Batch',
        learningGoal: 'End-to-end E-commerce Analytics Capstone.',
        addons: [{ name: '1-on-1 Portfolio Review', price: 1499 }],
        date: offsetDateISO(-2),
        startTime: '19:00',
        durationMins: 90,
        facultyId: 'fac-1',
        status: 'completed',
        baseFee: 14999
      }),
      makeSession({
        id: 'VE-2041',
        studentName: 'Pranav Kulkarni',
        studentPhone: '+91 98234 10982',
        studentEmail: 'pranav.k@example.in',
        courseId: 'crs-3',
        courseTitle: 'JEE Main & Advanced Physics Mastery',
        batchCode: 'JEE-08',
        category: 'Live Cohorts',
        mode: 'Cohort Batch',
        learningGoal: 'Electrostatics & Gauss Law mastery.',
        date: offsetDateISO(-4),
        startTime: '17:00',
        durationMins: 90,
        facultyId: 'fac-2',
        status: 'completed',
        baseFee: 9999
      }),
      makeSession({
        id: 'VE-2040',
        studentName: 'Shruti Agarwal',
        studentPhone: '+91 97400 66218',
        studentEmail: 'shruti.a@example.in',
        courseId: 'crs-5',
        courseTitle: 'CAT Quantitative & DI/LR Test Series',
        batchCode: 'CAT-26',
        category: 'Test Series',
        mode: 'Doubt Clearing',
        learningGoal: 'Time allocation strategy for DI/LR sets.',
        date: offsetDateISO(-6),
        startTime: '16:00',
        durationMins: 60,
        facultyId: 'fac-3',
        status: 'completed',
        baseFee: 2499
      }),
      makeSession({
        id: 'VE-2039',
        studentName: 'Kabir Sen',
        studentPhone: '+91 98802 44107',
        studentEmail: 'kabir.s@example.in',
        courseId: 'crs-4',
        courseTitle: 'CBSE Class 12 Mathematics Board Sprint',
        batchCode: 'CBSE-12A',
        category: 'Live Cohorts',
        mode: 'Cohort Batch',
        learningGoal: 'Matrices & Determinants full revision.',
        date: offsetDateISO(-9),
        startTime: '18:30',
        durationMins: 75,
        facultyId: 'fac-3',
        status: 'completed',
        baseFee: 4999
      }),
      makeSession({
        id: 'VE-2038',
        studentName: 'Riya Menon',
        studentPhone: '+91 99001 77421',
        studentEmail: 'riya.m@example.in',
        courseId: 'crs-2',
        courseTitle: '1-on-1 Python & DSA Mentorship',
        batchCode: '1-ON-1',
        category: '1-on-1 Tutoring',
        mode: 'Live 1-on-1',
        learningGoal: 'Dynamic Programming on grids.',
        date: offsetDateISO(-13),
        startTime: '20:00',
        durationMins: 60,
        facultyId: 'fac-1',
        status: 'completed',
        baseFee: 1499
      }),
      makeSession({
        id: 'VE-2037',
        studentName: 'Devansh Patel',
        studentPhone: '+91 98459 31029',
        studentEmail: 'devansh.p@example.in',
        courseId: 'crs-6',
        courseTitle: 'SQL & Power BI Weekend Workshop',
        batchCode: 'WK-07',
        category: 'Workshops',
        mode: 'Cohort Batch',
        learningGoal: 'SQL Window functions & KPI cards.',
        date: offsetDateISO(-18),
        startTime: '10:30',
        durationMins: 120,
        facultyId: 'fac-4',
        status: 'completed',
        baseFee: 999
      }),
      makeSession({
        id: 'VE-2036',
        studentName: 'Anushka Rao',
        studentPhone: '+91 99807 14822',
        studentEmail: 'anushka.r@example.in',
        courseId: 'crs-2',
        courseTitle: '1-on-1 Python & DSA Mentorship',
        batchCode: '1-ON-1',
        category: '1-on-1 Tutoring',
        mode: 'Live 1-on-1',
        learningGoal: 'Trial session rescheduled due to university exam.',
        date: offsetDateISO(-5),
        startTime: '17:00',
        durationMins: 60,
        facultyId: 'fac-1',
        status: 'cancelled',
        baseFee: 1499,
        notes: 'Student requested deferment to next month.'
      })
    ];

    var transactions = sessions
      .filter(function (s) { return s.status === 'completed'; })
      .map(function (s, idx) {
        return {
          id: 'TXN-' + (8120 - idx),
          sessionId: s.id,
          date: s.date,
          studentName: s.studentName,
          courseTitle: s.courseTitle,
          gross: s.totalAmount,
          commission: s.commissionAmount,
          net: s.netPayout,
          status: 'settled'
        };
      });

    transactions.push({
      id: 'TXN-8105',
      sessionId: 'VE-2031',
      date: offsetDateISO(-25),
      studentName: 'Batch #DS-12 Settlement',
      courseTitle: 'Full-Stack Data Analytics Bootcamp',
      gross: 35398,
      commission: 4248,
      net: 31150,
      status: 'settled'
    });

    var payouts = [
      {
        id: 'PAY-6602',
        date: offsetDateISO(-10),
        accountLabel: 'HDFC Bank Academy Current •••• 7412',
        amount: 42000,
        status: 'settled',
        utr: 'HDFCR5202611216602'
      },
      {
        id: 'PAY-6589',
        date: offsetDateISO(-24),
        accountLabel: 'horizon.academy@okhdfcbank',
        amount: 12500,
        status: 'settled',
        utr: 'UPI658920491823'
      }
    ];

    var conversations = [
      {
        id: 'conv-1',
        sessionId: 'VE-2048',
        batchTag: '1-ON-1 • Python & DSA',
        senderName: 'Rohan Verma (Student)',
        initials: 'RV',
        unreadCount: 2,
        messages: [
          { id: 'm-101', sender: 'student', text: 'Hello Dr. Ananya, I booked the 5:00 PM Python & DSA trial session for today.', timestamp: offsetTimestampISO(-2.5), read: true },
          { id: 'm-102', sender: 'student', text: 'Should I keep LeetCode or HackerRank open before joining the live room?', timestamp: offsetTimestampISO(-0.8), read: false }
        ]
      },
      {
        id: 'conv-2',
        sessionId: 'VE-2049',
        batchTag: 'CBSE-12B • Maths Sprint',
        senderName: 'Mrs. Sunita Joshi (Parent)',
        initials: 'SJ',
        unreadCount: 1,
        messages: [
          { id: 'm-201', sender: 'educator', text: 'Namaste Mrs. Joshi, Tanvi\'s diagnostic worksheet for Calculus has been shared.', timestamp: offsetTimestampISO(-2), read: true },
          { id: 'm-202', sender: 'student', text: 'Thank you Ma\'am! Will Tanvi receive the recorded class replay if she has a school practical?', timestamp: offsetTimestampISO(-0.5), read: false }
        ]
      },
      {
        id: 'conv-3',
        sessionId: 'VE-2047',
        batchTag: 'Batch #DS-14 • Analytics',
        senderName: 'Ishita Banerjee (Cohort Rep)',
        initials: 'IB',
        unreadCount: 0,
        messages: [
          { id: 'm-301', sender: 'student', text: 'Ma\'am, the Week 4 SQL retail dataset link is working smoothly for the whole batch.', timestamp: offsetTimestampISO(-3), read: true },
          { id: 'm-302', sender: 'educator', text: 'Awesome! See everyone in the live room at 11:00 AM sharp.', timestamp: offsetTimestampISO(-2.5), read: true }
        ]
      },
      {
        id: 'conv-4',
        sessionId: 'VE-2042',
        batchTag: 'Batch #DS-13 • Analytics',
        senderName: 'Ishaan Chatterjee (Alumni)',
        initials: 'IC',
        unreadCount: 0,
        messages: [
          { id: 'm-401', sender: 'educator', text: 'Congratulations on completing the capstone! Your certificate & invoice are ready.', timestamp: offsetTimestampISO(-48), read: true },
          { id: 'm-402', sender: 'student', text: 'Thank you so much Dr. Ananya! Just cleared my Data Analyst interview at Razorpay.', timestamp: offsetTimestampISO(-45), read: true }
        ]
      }
    ];

    var reviews = [
      {
        id: 'rev-1',
        sessionId: 'VE-2042',
        studentName: 'Ishaan Chatterjee',
        courseTitle: 'Full-Stack Data Analytics Bootcamp',
        rating: 5,
        outcomeBadge: 'Placed as Data Analyst',
        comment: 'The live SQL & Power BI capstone reviews made all the difference. Dr. Ananya explains complex window functions intuitively.',
        date: offsetDateISO(-2),
        reply: ''
      },
      {
        id: 'rev-2',
        sessionId: 'VE-2039',
        studentName: 'Kabir Sen',
        courseTitle: 'CBSE Class 12 Mathematics Board Sprint',
        rating: 5,
        outcomeBadge: '97% in CBSE Class 12',
        comment: 'Meenakshi Ma\'am\'s step-marking templates and timed PYQ drills boosted my confidence in Calculus.',
        date: offsetDateISO(-9),
        reply: 'So proud of your 97% score, Kabir! Wishing you the very best for engineering admissions.'
      },
      {
        id: 'rev-3',
        sessionId: 'VE-2041',
        studentName: 'Pranav Kulkarni',
        courseTitle: 'JEE Main & Advanced Physics Mastery',
        rating: 5,
        outcomeBadge: '99.2 %ile in JEE Main',
        comment: 'Prof. Iyer\'s visual derivations for Rotational Mechanics & Electrodynamics cleared concepts I struggled with for a year.',
        date: offsetDateISO(-4),
        reply: ''
      },
      {
        id: 'rev-4',
        sessionId: 'VE-2040',
        studentName: 'Shruti Agarwal',
        courseTitle: 'CAT Quantitative & DI/LR Test Series',
        rating: 4,
        outcomeBadge: 'CAT 98.4 %ile',
        comment: 'Super realistic DI/LR sets and crisp video explanations. Would love two extra Geometry sectional tests.',
        date: offsetDateISO(-6),
        reply: 'Thank you Shruti! We are adding 3 new Geometry drills to the upcoming test pack.'
      },
      {
        id: 'rev-5',
        sessionId: 'VE-2044',
        studentName: 'Neha Deshpande',
        courseTitle: '1-on-1 Python & DSA Mentorship',
        rating: 5,
        outcomeBadge: 'SDE Intern Offer',
        comment: '1-on-1 live debugging and recursion tree walkthroughs helped me crack my summer internship.',
        date: today,
        reply: ''
      }
    ];

    var notifications = [
      {
        id: 'not-1',
        title: 'Rohan Verma booked a 1-on-1 Python Trial',
        body: 'Requested today at 5:00 PM IST (₹1,998 net tuition)',
        route: '#sessions?id=VE-2048',
        read: false,
        timestamp: offsetTimestampISO(-0.8)
      },
      {
        id: 'not-2',
        title: 'Batch #DS-14 is Live Now',
        body: 'Full-Stack Data Analytics Bootcamp — 20/22 learners joined',
        route: '#sessions?id=VE-2047',
        read: false,
        timestamp: offsetTimestampISO(-0.3)
      },
      {
        id: 'not-3',
        title: 'New 5★ review on Full-Stack Bootcamp',
        body: 'Ishaan Chatterjee: "Placed as Data Analyst — live SQL capstone reviews made all the difference."',
        route: '#reviews',
        read: false,
        timestamp: offsetTimestampISO(-2)
      },
      {
        id: 'not-4',
        title: 'Tuition payout of ₹42,000 settled',
        body: 'Transferred to HDFC Bank Academy Current •••• 7412',
        route: '#tuition',
        read: true,
        timestamp: offsetTimestampISO(-240)
      }
    ];

    return {
      version: 3,
      theme: 'dark',
      isOnline: true,
      sidebarCollapsed: false,
      defaultSessionMins: 60,
      config: Object.assign({}, APP_CONFIG),
      profile: {
        businessName: 'Horizon Learning Academy',
        ownerName: 'Dr. Ananya Deshmukh',
        initials: 'AD',
        bio: 'Ph.D. in Computer Science & former Lead Data Scientist mentoring 2,400+ learners across Data Analytics, Python, JEE Physics, and CBSE Mathematics.',
        experienceYears: 11,
        phone: '+91 98230 44110',
        email: 'ananya@horizonacademy.in',
        location: 'Pune / Online Pan-India',
        gstin: '27AABCH8492K1Z3',
        subjects: ['Data Analytics', 'Python & DSA', 'JEE Physics', 'CBSE Mathematics', 'CAT Quant'],
        languages: ['English', 'Hindi', 'Marathi'],
        audienceFocus: 'High School (Class 11–12), JEE/CAT Aspirants & Working Professionals',
        profileCompletion: 94
      },
      kyc: [
        { id: 'kyc-pan', title: 'Identity Verification (PAN / Aadhaar)', status: 'verified', docRef: 'AABPD8492K', updatedAt: offsetDateISO(-60) },
        { id: 'kyc-deg', title: 'Academic Degree / Teaching Certificate', status: 'verified', docRef: 'PHD-CS-2016-IITB', updatedAt: offsetDateISO(-60) },
        { id: 'kyc-gst', title: 'Institute Registration & GSTIN', status: 'verified', docRef: '27AABCH8492K1Z3', updatedAt: offsetDateISO(-45) },
        { id: 'kyc-demo', title: 'Demo Lecture Quality Verification', status: 'pending', docRef: '', updatedAt: null }
      ],
      payoutAccounts: [
        { id: 'acc-1', type: 'bank', label: 'HDFC Bank Academy Current •••• 7412', detail: 'IFSC: HDFC0000215', isDefault: true },
        { id: 'acc-2', type: 'upi', label: 'horizon.academy@okhdfcbank', detail: 'Verified Institute UPI', isDefault: false }
      ],
      preferences: {
        trialAlerts: true,
        classReminders: true,
        payoutEmails: true
      },
      availability: {
        mon: { label: 'Monday', enabled: true, start: '09:00', end: '21:00' },
        tue: { label: 'Tuesday', enabled: true, start: '09:00', end: '21:00' },
        wed: { label: 'Wednesday', enabled: true, start: '09:00', end: '21:00' },
        thu: { label: 'Thursday', enabled: true, start: '09:00', end: '21:00' },
        fri: { label: 'Friday', enabled: true, start: '09:00', end: '21:00' },
        sat: { label: 'Saturday', enabled: true, start: '09:00', end: '19:00' },
        sun: { label: 'Sunday', enabled: false, start: '10:00', end: '14:00' }
      },
      calendarBlocks: [
        { id: 'blk-1', title: 'Curriculum & Slide Prep', date: today, startTime: '13:00', endTime: '14:00' },
        { id: 'blk-2', title: 'Faculty Evaluation & Grading', date: tomorrow, startTime: '09:00', endTime: '10:00' }
      ],
      faculty: faculty,
      courses: courses,
      sessions: sessions,
      transactions: transactions,
      payouts: payouts,
      conversations: conversations,
      reviews: reviews,
      notifications: notifications,
      publicProfile: createPublicProfileSeed()
    };
  }

  App.MockData = {
    APP_CONFIG: APP_CONFIG,
    SIMILAR_PROVIDERS: SIMILAR_PROVIDERS,
    offsetDateISO: offsetDateISO,
    createPublicProfileSeed: createPublicProfileSeed,
    createSeedState: createSeedState
  };
})(window.App = window.App || {});
