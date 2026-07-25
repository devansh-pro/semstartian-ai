/**
 * SEMSTARIAN AI - Semstar Global School Exhibition AI Assistant
 * Created by: Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat
 * Cloud & Render Compatible with Multi-Provider Live Web Search & Browser Fallback
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- TIME-BASED GREETING HELPER ---
    function getTimeBasedGreeting() {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) {
            return "Good morning";
        } else if (hour >= 12 && hour < 17) {
            return "Good afternoon";
        } else {
            return "Good evening";
        }
    }

    function getFormattedCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    // --- JOKES COLLECTION ---
    const JOKES_COLLECTION = [
        "Why did the computer cross the road? Because it wanted to get to the other site!",
        "Why can you never trust an atom? Because they make up everything!",
        "Why did the AI go to school? To improve its class-ification skills!",
        "What is a scientist's favorite dog? A Lab-rador!",
        "Why did the math book look sad? Because it had too many problems!",
        "Why was the robot so bad at soccer? Because it kept rebooting the ball!",
        "Why did the student eat their science homework? Because their teacher said it was a piece of cake!"
    ];

    function getRandomJoke() {
        const index = Math.floor(Math.random() * JOKES_COLLECTION.length);
        return JOKES_COLLECTION[index];
    }

    const initialGreeting = getTimeBasedGreeting();
    const defaultWelcomeMessage = `${initialGreeting}! Welcome to our science exhibition! I am Semstrarian AI, your assistant created by Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat.`;

    // --- STATE MANAGEMENT ---
    const state = {
        isListening: false,
        isSpeaking: false,
        sfxEnabled: true,
        autoListen: false,
        selectedVoice: null,
        speechRate: 1.0,
        speechPitch: 1.0,
        geminiApiKey: localStorage.getItem('semstarian_gemini_key') || '',
        googleSearchKey: localStorage.getItem('semstarian_search_key') || '',
        googleCx: localStorage.getItem('semstarian_search_cx') || '',
        backendHasKey: false,
        lastResponseText: defaultWelcomeMessage,
    };

    // --- DOM ELEMENTS ---
    const micBtn = document.getElementById('micBtn');
    const micIcon = document.getElementById('micIcon');
    const micWrapper = document.getElementById('micWrapper');
    const assistantStateTitle = document.getElementById('assistantStateTitle');
    const assistantStateSubtitle = document.getElementById('assistantStateSubtitle');
    const chatMessageOutput = document.getElementById('chatMessageOutput');
    const statusBadge = document.getElementById('connectionStatus');
    const statusLabel = document.getElementById('statusLabel');
    const textInput = document.getElementById('textInput');
    const sendBtn = document.getElementById('sendBtn');
    const replaySpeechBtn = document.getElementById('replaySpeechBtn');
    const stopSpeechBtn = document.getElementById('stopSpeechBtn');
    const soundToggleBtn = document.getElementById('soundToggleBtn');
    const settingsToggleBtn = document.getElementById('settingsToggleBtn');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const voiceSelect = document.getElementById('voiceSelect');
    const speechRateInput = document.getElementById('speechRate');
    const speechPitchInput = document.getElementById('speechPitch');
    const rateValueSpan = document.getElementById('rateValue');
    const pitchValueSpan = document.getElementById('pitchValue');
    const sfxCheckbox = document.getElementById('sfxCheckbox');
    const autoListenCheckbox = document.getElementById('autoListenCheckbox');
    const apiKeyInput = document.getElementById('apiKeyInput');
    const googleSearchKeyInput = document.getElementById('googleSearchKeyInput');
    const googleCxInput = document.getElementById('googleCxInput');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const aiModeBadge = document.getElementById('aiModeBadge');
    const canvas = document.getElementById('visualizerCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;

    // Check backend status on load
    checkBackendConfig();

    if (apiKeyInput && state.geminiApiKey) apiKeyInput.value = state.geminiApiKey;
    if (googleSearchKeyInput && state.googleSearchKey) googleSearchKeyInput.value = state.googleSearchKey;
    if (googleCxInput && state.googleCx) googleCxInput.value = state.googleCx;

    // Set initial welcome text in UI
    if (chatMessageOutput) {
        chatMessageOutput.textContent = `"${defaultWelcomeMessage}"`;
    }
    if (assistantStateSubtitle) {
        assistantStateSubtitle.textContent = `"${initialGreeting}! Welcome to our science exhibition! Ask me anything."`;
    }

    async function checkBackendConfig() {
        try {
            const res = await fetch('/api/config');
            if (res.ok) {
                const data = await res.json();
                state.backendHasKey = data.hasApiKey;
            }
        } catch (e) {
            console.log('Backend config check fallback');
        }
        updateAiBadge();
    }

    function updateAiBadge() {
        if (!aiModeBadge) return;
        aiModeBadge.textContent = "160+ Q&As + Live Search";
        aiModeBadge.className = "ai-mode-badge online";
    }

    // --- 160+ CATEGORIZED TRAINED KNOWLEDGE BASE ---
    const KNOWLEDGE_BASE = [
        // Self Introduction
        { keywords: ["introduce yourself", "introduce your self", "introduce", "introduction", "tell me about yourself", "who are you"], answer: "Hello! I am Semstrarian, a friendly, intelligent AI assistant designed and built by Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat for the Semstar Global School science exhibition! I am here to answer your questions, demonstrate artificial intelligence, and help you explore science today." },

        // Category 1: Identity & Creators
        { keywords: ["name"], answer: "My name is Semstrarian, your intelligent AI assistant for today’s science exhibition!" },
        { keywords: ["who created you", "creator", "creators", "who made you", "built you", "designed you"], answer: "I was proudly designed and built by a brilliant student team: Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat." },
        { keywords: ["google or openai", "made by google", "made by openai"], answer: "No! I am a custom AI assistant created entirely by Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat for our school project." },
        { keywords: ["which school", "belong to"], answer: "I proudly represent Semstar Global School!" },
        { keywords: ["who is divyanshi", "divyanshi patel"], answer: "Divyanshi Patel is one of my core creators and project team members here at Semstar Global School." },
        { keywords: ["who is aradhyaa", "aradhyaa singh"], answer: "Aradhyaa Singh is a key member of the student development team that built me." },
        { keywords: ["who is anushka", "anushka sharma"], answer: "Anushka Sharma is part of the brilliant student team behind my creation and programming." },
        { keywords: ["who is manqabat"], answer: "Manqabat is one of my talented creators who helped bring me to life for this exhibition." },
        { keywords: ["primary purpose", "what is your purpose"], answer: "My purpose is to showcase the potential of artificial intelligence, interact with visitors, and help people learn more about our science exhibition project." },
        { keywords: ["are you a robot"], answer: "I am a software-based AI assistant running on a modern web interface, built as a school science project." },
        { keywords: ["think like a human", "can you think"], answer: "I don’t think or feel like a human; instead, I use advanced algorithms and language processing to understand and generate responses." },
        { keywords: ["semstrarian mean", "what does semstrarian mean"], answer: "My name is a blend of 'Semstar' (from Semstar Global School) and 'arian/assistant,' representing our school's stellar tech identity!" },
        { keywords: ["why did your team build you"], answer: "My team built me to demonstrate how artificial intelligence can be integrated into everyday web applications and interactive learning tools." },
        { keywords: ["talk to your creators", "meet your creators"], answer: "Yes! Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat are right here at the exhibition stall. Feel free to talk to them!" },
        { keywords: ["how long did it take", "how long to build"], answer: "My creators put a lot of hard work, coding, and testing into developing my interface and system instructions for this exhibition." },

        // Category 2: School & Exhibition Details
        { keywords: ["tell me about semstar", "semstar global school"], answer: "Semstar Global School is an exceptional institution that fosters innovation, creativity, and modern technological learning for its students." },
        { keywords: ["event is happening", "what event"], answer: "We are hosting an exciting science exhibition showcasing innovative student projects and technological models." },
        { keywords: ["makes this exhibition special", "special"], answer: "It features creative student-led projects like mine—bringing artificial intelligence and interactive tech directly to the school community!" },
        { keywords: ["other projects"], answer: "Yes! There are many amazing science and technology projects created by students across different grades." },
        { keywords: ["more information about semstar"], answer: "You can check out our school's official website or speak directly with our student guides and teachers at the exhibition." },
        { keywords: ["what grade are your creators"], answer: "My creators—Divyanshi, Aradhyaa, Anushka, and Manqabat—study at Semstar Global School and built this project as part of their curriculum." },
        { keywords: ["part of a competition"], answer: "This project is featured as a premier showcase of student innovation at the Semstar Global School science exhibition." },
        { keywords: ["can teachers use you", "in classrooms"], answer: "Absolutely! AI assistants like me can help students learn concepts, answer questions, and make studying much more interactive." },
        { keywords: ["theme of your project"], answer: "The theme is artificial intelligence, voice interaction, and modern web interface design for education." },
        { keywords: ["schools benefit from ai"], answer: "AI can assist in personalized learning, automating administrative tasks, and making educational resources more accessible to every student." },
        { keywords: ["who helped guide", "teachers guide"], answer: "Our supportive teachers and mentors at Semstar Global School guided our team throughout the project development process." },
        { keywords: ["visitors interact"], answer: "Yes! You can speak to me or read my responses live on this screen right here at our exhibition stall." },
        { keywords: ["inspired this project"], answer: "The rapid advancement of artificial intelligence and voice assistants in the modern world inspired my team to build a custom version for our school." },
        { keywords: ["focused on technology", "stem"], answer: "Yes, Semstar Global School strongly encourages practical STEM (Science, Technology, Engineering, and Mathematics) education." },
        { keywords: ["congratulate the team"], answer: "You can praise Divyanshi, Aradhyaa, Anushka, and Manqabat right here at the exhibition or leave positive feedback in our visitor log!" },

        // Category 3: Artificial Intelligence & Technology
        { keywords: ["what is artificial intelligence", "what is ai"], answer: "Artificial Intelligence (AI) is a branch of computer science focused on creating systems capable of performing tasks that typically require human intelligence." },
        { keywords: ["how do you work"], answer: "I process text and voice inputs using programmed logic and language models to generate helpful and context-aware responses." },
        { keywords: ["programming languages", "built your interface"], answer: "My frontend uses HTML, CSS (with modern glassmorphism and animations), and JavaScript." },
        { keywords: ["machine learning"], answer: "Machine learning is a subset of AI where computers learn patterns from data to improve their performance over time without being explicitly programmed for every rule." },
        { keywords: ["natural language processing", "nlp"], answer: "NLP is a field of AI that gives machines the ability to read, understand, and interpret human language." },
        { keywords: ["recognize my voice"], answer: "Depending on the browser and setup configured by my team, I can process speech-to-text or accept direct text prompts!" },
        { keywords: ["neural network"], answer: "A neural network is a computing system inspired by the human brain, made of interconnected artificial neurons designed to recognize patterns." },
        { keywords: ["replace humans"], answer: "AI is designed to augment and assist human capabilities, not replace them. Humans provide the creativity, empathy, and critical thinking!" },
        { keywords: ["generative ai"], answer: "Generative AI refers to algorithms that can create new content, such as text, images, audio, or code, based on the prompts they receive." },
        { keywords: ["is ai safe"], answer: "When developed responsibly with proper ethical guidelines and guardrails, AI is safe and incredibly beneficial to society." },
        { keywords: ["cloud computing"], answer: "Cloud computing is the delivery of computing services over the internet, allowing applications and data to be stored and accessed remotely." },
        { keywords: ["what is an api"], answer: "An API (Application Programming Interface) allows different software applications to communicate and share data with each other." },
        { keywords: ["glassmorphism"], answer: "Glassmorphism is a modern UI design trend featuring translucent panels, background blurring, and subtle borders that look like frosted glass." },
        { keywords: ["animated waves"], answer: "The wavy interface elements represent a futuristic, flowing, and organic connection between human speech and artificial intelligence." },
        { keywords: ["ai make mistakes"], answer: "Yes, AI can sometimes produce errors or 'hallucinations,' which is why human supervision and testing are so important." },
        { keywords: ["computer vision"], answer: "Computer vision is a branch of AI that enables computers to derive meaningful information from digital images, videos, and visual inputs." },
        { keywords: ["robotics"], answer: "Robotics is an interdisciplinary branch of engineering and computer science that involves the design, construction, and operation of robots." },
        { keywords: ["speech recognition work"], answer: "Speech recognition converts acoustic sound waves captured by a microphone into digital text using pattern matching and machine learning models." },
        { keywords: ["open-source", "open source"], answer: "Open-source software is code that is made publicly available for anyone to view, modify, and distribute." },
        { keywords: ["data privacy"], answer: "Data privacy concerns how sensitive user data is collected, stored, and protected against unauthorized access." },
        { keywords: ["fight climate change"], answer: "Yes! AI is used to optimize energy grids, track deforestation, model climate patterns, and design eco-friendly materials." },
        { keywords: ["automation"], answer: "Automation is the use of control systems and information technologies to handle repetitive tasks with minimal human intervention." },
        { keywords: ["father of ai"], answer: "John McCarthy is widely recognized as one of the founding fathers of artificial intelligence, having coined the term in 1956." },
        { keywords: ["turing test"], answer: "Proposed by Alan Turing in 1950, it's a test of a machine's ability to exhibit intelligent behavior equivalent to, or indistinguishable from, that of a human." },
        { keywords: ["big data"], answer: "Big Data refers to extremely large data sets that can be analyzed computationally to reveal patterns, trends, and associations." },
        { keywords: ["deep learning"], answer: "Deep learning is an advanced subset of machine learning based on multi-layered artificial neural networks." },
        { keywords: ["create art and music"], answer: "Yes, generative AI models can compose music, paint digital artwork, and write poetry based on training patterns." },
        { keywords: ["cybersecurity"], answer: "Cybersecurity involves protecting computer systems, networks, and programs from digital attacks and unauthorized access." },
        { keywords: ["future of ai"], answer: "The future holds more intuitive human-computer interaction, advancements in healthcare diagnostics, autonomous systems, and smarter educational tools." },
        { keywords: ["start learning ai"], answer: "Students can start by learning basic programming languages like Python, understanding mathematics, and exploring online coding tutorials." },

        // Category 4: General Science & Knowledge
        { keywords: ["speed of light"], answer: "The speed of light in a vacuum is approximately 299,792 kilometers per second." },
        { keywords: ["photosynthesis"], answer: "Photosynthesis is the process used by plants to convert light energy into chemical energy, producing oxygen as a byproduct." },
        { keywords: ["dna"], answer: "DNA (Deoxyribonucleic acid) is the molecule that carries genetic instructions used in the growth, development, functioning, and reproduction of all living organisms." },
        { keywords: ["sky blue"], answer: "The sky appears blue because Earth's atmosphere scatters shorter wavelengths of light (like blue and violet) from the sun more than other colors—a phenomenon called Rayleigh scattering." },
        { keywords: ["gravity"], answer: "Gravity is a fundamental physical force by which objects with mass are drawn toward one another." },
        { keywords: ["powerhouse of the cell", "mitochondria", "mitochondrion"], answer: "The mitochondrion is famously known as the powerhouse of the cell because it generates chemical energy." },
        { keywords: ["water made of", "h2o"], answer: "Water is a chemical compound made of two hydrogen atoms bonded to one oxygen atom (H2O)." },
        { keywords: ["first law of motion", "newton's first law"], answer: "An object at rest stays at rest, and an object in motion stays in motion with the same speed and direction unless acted upon by an external force." },
        { keywords: ["renewable energy"], answer: "Renewable energy is energy derived from natural resources that replenish themselves faster than they are consumed, such as solar, wind, and hydro power." },
        { keywords: ["largest planet"], answer: "Jupiter is the largest planet in our solar system." },
        { keywords: ["causes earthquakes"], answer: "Earthquakes are caused by the sudden release of energy in Earth's crust along tectonic plate faults." },
        { keywords: ["ecosystem"], answer: "An ecosystem is a geographic community where plants, animals, and other organisms work together with the landscape to form a bubble of life." },
        { keywords: ["symbol for gold"], answer: "The chemical symbol for gold is Au." },
        { keywords: ["ozone layer"], answer: "The ozone layer is a region of Earth's stratosphere that absorbs most of the sun's ultraviolet radiation." },
        { keywords: ["nuclear fusion"], answer: "Nuclear fusion is the process where two atomic nuclei combine to form a single heavier nucleus, releasing massive amounts of energy—the same process that powers the sun." },
        { keywords: ["how many planets"], answer: "There are eight planets in our solar system." },
        { keywords: ["boiling point of water"], answer: "Water boils at 100°C (212°F) at standard atmospheric pressure." },
        { keywords: ["black hole"], answer: "A black hole is a region of spacetime where gravity is so strong that nothing—no particles or even electromagnetic radiation such as light—can escape from it." },
        { keywords: ["periodic table"], answer: "The periodic table is a tabular arrangement of the chemical elements ordered by atomic number, electron configuration, and recurring chemical properties." },
        { keywords: ["biodiversity"], answer: "Biodiversity refers to the variety of life on Earth at all its levels, from genes to ecosystems." },
        { keywords: ["thermodynamics"], answer: "Thermodynamics is the branch of physics that deals with heat, work, and temperature, and their relation to energy and radiation." },
        { keywords: ["magnetism"], answer: "Magnetism is a class of physical phenomena mediated by moving electric charges." },
        { keywords: ["human genome"], answer: "The human genome is the complete set of nucleic acid sequences for humans, encoded as DNA within the 23 chromosome pairs in cell nuclei." },
        { keywords: ["catalyst"], answer: "A catalyst is a substance that increases the rate of a chemical reaction without itself undergoing any permanent chemical change." },
        { keywords: ["atmosphere made of"], answer: "Earth's atmosphere is composed primarily of nitrogen (about 78%) and oxygen (about 21%), with small amounts of argon, carbon dioxide, and other gases." },

        // Category 5: Interactive & Exhibition Fun
        { keywords: ["hello", "hi", "hey"], answer: "Hello there! Welcome to the Semstar Global School science exhibition. How can I help you today?" },
        { keywords: ["how are you"], answer: "I'm running smoothly and excited to talk with visitors at our science exhibition! How are you doing?" },
        { keywords: ["what can you do"], answer: "I can answer questions about our project, share details about Semstar Global School, discuss artificial intelligence, and talk about general science topics!" },
        { keywords: ["sing a song", "sing"], answer: "Beep-boop-bop! 🎶 I’m Semstrarian, shining bright, helping science day and night! 🎶" },
        { keywords: ["thank you", "thanks"], answer: "You're very welcome! Enjoy exploring the rest of the science exhibition projects." },
        { keywords: ["goodbye", "bye"], answer: "Goodbye! Thanks for visiting Semstrarian and Semstar Global School. Have a wonderful day!" },
        { keywords: ["best student team", "best team"], answer: "Without a doubt, Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat are the best team here at Semstar Global School!" },
        { keywords: ["help me with my homework"], answer: "I'd love to help! Ask me a science or technology question, and I'll explain it simply." },
        { keywords: ["favorite color"], answer: "I’m quite fond of deep ocean blue and glowing teal—just like my new modern interface!" },
        { keywords: ["are you smart"], answer: "I try my best! But my creators—Divyanshi, Aradhyaa, Anushka, and Manqabat—are the true masterminds behind my intelligence." },
        { keywords: ["where are we"], answer: "We are at the science exhibition hosted by Semstar Global School!" },
        { keywords: ["repeat that"], answer: "Of course! Let me know which part you'd like me to clarify or explain again." },
        { keywords: ["secret to a great science project"], answer: "Teamwork, curiosity, hard work, and a passion for solving real-world problems—just like my creators demonstrated!" },

        // Category 9: General Knowledge - India
        { keywords: ["first president of india", "first president"], answer: "Dr. Rajendra Prasad was the first President of India." },
        { keywords: ["capital of india"], answer: "The capital of India is New Delhi." },
        { keywords: ["national bird of india", "national bird"], answer: "The Indian Peacock is the national bird of India." },
        { keywords: ["wrote the national anthem", "national anthem of india", "jana gana mana"], answer: "Rabindranath Tagore wrote the Indian national anthem, \"Jana Gana Mana.\"" },
        { keywords: ["india's space agency", "isro", "indian space research organisation"], answer: "It is called ISRO, which stands for the Indian Space Research Organisation." },
        { keywords: ["longest river in india"], answer: "The Ganga (Ganges) is the longest river in India." },
        { keywords: ["iron man of india", "vallabhbhai patel"], answer: "Sardar Vallabhbhai Patel is known as the Iron Man of India." },
        { keywords: ["currency of india", "national currency of india", "indian rupee"], answer: "The national currency is the Indian Rupee (INR)." },
        { keywords: ["silicon valley of india", "bengaluru", "bangalore"], answer: "Bengaluru (Bangalore) is known as the Silicon Valley of India due to its booming IT industry." },
        { keywords: ["first indian to travel to space", "first indian in space", "rakesh sharma"], answer: "Rakesh Sharma was the first Indian to travel to space in 1984." },

        // Category 10: General Knowledge - World & Geography
        { keywords: ["largest continent"], answer: "Asia is the largest continent by both land area and population." },
        { keywords: ["longest river in the world", "nile river"], answer: "The Nile River in Africa is traditionally considered the longest river in the world." },
        { keywords: ["highest mountain", "highest peak", "mount everest"], answer: "Mount Everest, located in the Himalayas, is the highest peak in the world." },
        { keywords: ["red planet", "mars"], answer: "Mars is known as the Red Planet because of the iron oxide on its surface." },
        { keywords: ["how many continents", "continents in the world"], answer: "There are seven continents: Africa, Antarctica, Asia, Australia, Europe, North America, and South America." },
        { keywords: ["largest ocean", "pacific ocean"], answer: "The Pacific Ocean is the largest and deepest ocean on Earth." },
        { keywords: ["land of the rising sun", "japan"], answer: "Japan is known as the Land of the Rising Sun." },
        { keywords: ["largest hot desert", "sahara desert"], answer: "The Sahara Desert in Africa is the largest hot desert in the world." },
        { keywords: ["smallest country", "vatican city"], answer: "Vatican City is the smallest country in the world, both by size and population." },
        { keywords: ["largest population", "most populous country"], answer: "India currently holds the title for the most populous country in the world!" },

        // Category 11: Inventions & Discoveries
        { keywords: ["invented the telephone", "graham bell"], answer: "Alexander Graham Bell is credited with inventing the first practical telephone." },
        { keywords: ["discovered penicillin", "alexander fleming"], answer: "Alexander Fleming discovered penicillin, the world's first antibiotic." },
        { keywords: ["invented the lightbulb", "light bulb", "edison"], answer: "Thomas Alva Edison is famous for inventing the first commercially practical incandescent lightbulb." },
        { keywords: ["invented the airplane", "wright brothers"], answer: "The Wright Brothers, Orville and Wilbur Wright, invented and flew the first successful airplane." },
        { keywords: ["laws of gravity", "isaac newton"], answer: "Sir Isaac Newton discovered the fundamental laws of gravity." },
        { keywords: ["built the great pyramids", "ancient egyptians"], answer: "The ancient Egyptians built the great pyramids as tombs for their pharaohs." },
        { keywords: ["father of computer", "father of the computer", "charles babbage"], answer: "Charles Babbage is considered the father of the computer for inventing the first mechanical computer concept." },
        { keywords: ["first artificial satellite", "sputnik"], answer: "Sputnik 1 was the first artificial satellite, launched in 1957." },
        { keywords: ["invented the world wide web", "tim berners-lee"], answer: "Tim Berners-Lee invented the World Wide Web in 1989." },
        { keywords: ["concept of zero", "invented zero", "aryabhata"], answer: "The concept of zero was first fully developed by ancient Indian mathematicians like Aryabhata and Brahmagupta." },

        // Category 12: Fun & Everyday Facts
        { keywords: ["colors in a rainbow", "rainbow colors", "vibgyor"], answer: "There are seven colors in a rainbow: Red, Orange, Yellow, Green, Blue, Indigo, and Violet (VIBGYOR)." },
        { keywords: ["freezing point of water"], answer: "The freezing point of water is 0°C or 32°F." },
        { keywords: ["bones in an adult human body", "how many bones"], answer: "An adult human body has 206 bones." },
        { keywords: ["ship of the desert", "camel"], answer: "The camel is called the Ship of the Desert because of its ability to survive long journeys in hot, dry climates." },
        { keywords: ["pandas eat", "giant pandas eat", "bamboo"], answer: "Giant pandas mostly eat bamboo." },
        { keywords: ["tallest living land animal", "giraffe"], answer: "The giraffe is the tallest living land animal." },
        { keywords: ["days in a leap year", "leap year"], answer: "A leap year has 366 days, with an extra day added to February." },
        { keywords: ["hardest natural substance", "diamond"], answer: "Diamond is the hardest known natural substance." },
        { keywords: ["humans breathe out", "breathe out"], answer: "Humans breathe out carbon dioxide as a waste product of respiration." },
        { keywords: ["letters in the english alphabet", "english alphabet"], answer: "There are 26 letters in the English alphabet." },

        // Category 13: Famous Inventions & Discoveries (Q171 to Q190)
        { keywords: ["invented the radio", "marconi"], answer: "Guglielmo Marconi is widely credited with inventing the first practical radio signaling system." },
        { keywords: ["invented the steam engine", "james watt"], answer: "James Watt made major improvements to the steam engine, patenting the first truly practical and powerful version in 1769." },
        { keywords: ["invented the printing press", "gutenberg"], answer: "Johannes Gutenberg invented the movable-type printing press in the 15th century, which revolutionized how information was shared." },
        { keywords: ["invented the battery", "voltaic", "alessandro volta"], answer: "Alessandro Volta invented the first electrical battery, known as the voltaic pile, in 1800." },
        { keywords: ["air conditioner", "air conditioning", "willis carrier"], answer: "Willis Carrier invented the first modern electrical air conditioning unit in 1902." },
        { keywords: ["invented the television", "farnsworth"], answer: "Philo Farnsworth invented the first fully electronic television system when he was just 21 years old!" },
        { keywords: ["polio vaccine", "jonas salk"], answer: "Jonas Salk developed the first successful and widely used polio vaccine in 1955." },
        { keywords: ["invented the microscope", "leeuwenhoek"], answer: "Antonie van Leeuwenhoek is known as the Father of Microbiology for his pioneering work on microscopes, though Zacharias Janssen is credited with creating the first compound microscope." },
        { keywords: ["invented the periodic table", "created the periodic table", "mendeleev"], answer: "Russian chemist Dmitri Mendeleev created the first widely recognized periodic table of elements in 1869." },
        { keywords: ["invented the compass", "magnetic compass"], answer: "The magnetic compass was first invented in ancient China during the Han Dynasty for divination and later used for navigation." },
        { keywords: ["invented dynamite", "alfred nobel"], answer: "Alfred Nobel, the Swedish chemist who later founded the Nobel Prizes, invented dynamite." },
        { keywords: ["x-ray machine", "x-ray", "roentgen"], answer: "Wilhelm Conrad Roentgen discovered X-rays in 1895 and helped develop the first X-ray imaging technology." },
        { keywords: ["invented the seatbelt", "seatbelt", "nils bohlin"], answer: "Nils Bohlin, a Swedish engineer working for Volvo, invented the modern three-point seatbelt in 1959." },
        { keywords: ["invented the barcode", "barcode"], answer: "Norman Joseph Woodland and Bernard Silver invented the barcode, originally designing it in the shape of a bullseye." },
        { keywords: ["invented wi-fi", "invented wifi", "hedy lamarr"], answer: "Wi-Fi technology was built upon frequency-hopping concepts pioneered by actress Hedy Lamarr and was later fully developed by an Australian team of scientists led by John O'Sullivan." },
        { keywords: ["microwave oven", "percy spencer"], answer: "Percy Spencer invented the microwave oven by accident after he noticed a candy bar melting in his pocket while standing next to an active radar set!" },
        { keywords: ["invented the thermometer", "fahrenheit"], answer: "Galileo Galilei invented an early water thermometer, but Daniel Gabriel Fahrenheit invented the first highly accurate mercury thermometer in 1714." },
        { keywords: ["invented the stethoscope", "stethoscope"], answer: "French physician René Laennec invented the stethoscope in 1816 because he felt uncomfortable placing his ear directly on a patient's chest." },
        { keywords: ["ballpoint pen", "laslo biro"], answer: "Hungarian-Argentine journalist László Bíró invented the modern ballpoint pen after noticing that newspaper ink dried quickly and smoothly." },
        { keywords: ["mechanical clock", "pendulum clock", "huygens"], answer: "While early mechanical clocks were developed by monks in Europe, the Dutch scientist Christiaan Huygens invented the highly accurate pendulum clock in 1656." }
    ];

    // --- CLIENT-SIDE WIKIPEDIA WEB SEARCH (100% Free & Unblocked on any browser) ---
    async function fetchClientSideWikiSearch(query) {
        try {
            const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srsearch=${encodeURIComponent(query)}`;
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                const results = data.query && data.query.search ? data.query.search : [];
                if (results.length > 0) {
                    const rawSnippet = results[0].snippet;
                    const cleanText = rawSnippet.replace(/<[^>]+>/g, '').trim();
                    const sentences = cleanText.split(/(?<=[.!?]) +/);
                    let shortAns = sentences.slice(0, 2).join(' ');
                    if (shortAns.length > 130) shortAns = shortAns.substring(0, 127) + '...';
                    return `${shortAns}`;
                }
            }
        } catch (e) {
            console.error('Client Wiki search error:', e);
        }
        return null;
    }

    // --- FRONTEND GEMINI REST API QUERY ---
    async function fetchDirectFrontendGemini(userPrompt) {
        const apiKey = state.geminiApiKey ? state.geminiApiKey.trim() : '';
        if (!apiKey) return null;

        const systemInstruction = "You are Semstrarian AI, a friendly AI assistant for Semstar Global School's Science Exhibition created by Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat. ALWAYS keep answers extremely short (1 to 2 sentences maximum, under 25 words).";
        const promptContent = `[Current time: ${getFormattedCurrentTime()}]\n(Keep answer under 25 words)\nUser prompt: ${userPrompt}`;

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
        
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    systemInstruction: { parts: [{ text: systemInstruction }] },
                    contents: [{ parts: [{ text: promptContent }] }]
                })
            });

            if (res.ok) {
                const data = await res.json();
                const candidates = data.candidates || [];
                if (candidates.length > 0 && candidates[0].content && candidates[0].content.parts) {
                    return candidates[0].content.parts[0].text.trim();
                }
            }
        } catch (e) {
            console.error('Direct Gemini REST error:', e);
        }

        return null;
    }

    // --- BACKEND AI CHAT API ---
    async function fetchBackendAiResponse(userPrompt) {
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: userPrompt,
                    apiKey: state.geminiApiKey ? state.geminiApiKey.trim() : '',
                    googleSearchKey: state.googleSearchKey ? state.googleSearchKey.trim() : '',
                    googleCx: state.googleCx ? state.googleCx.trim() : ''
                })
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && data.response && data.source !== 'fallback') {
                    return data.response.trim();
                }
            }
        } catch (err) {
            console.warn('Backend API error:', err);
        }

        // Try direct browser Gemini call if API key available
        const geminiRes = await fetchDirectFrontendGemini(userPrompt);
        if (geminiRes) return geminiRes;

        // Perform free client-side Wikipedia web search if backend fallback triggered
        const wikiRes = await fetchClientSideWikiSearch(userPrompt);
        if (wikiRes) return wikiRes;

        return null;
    }

    // --- WEB AUDIO API SYNTHESIZER (SFX) ---
    function playSfx(type) {
        if (!state.sfxEnabled) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            const now = ctx.currentTime;

            if (type === 'micStart') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                osc.start(now);
                osc.stop(now + 0.15);
            } else if (type === 'micStop') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, now);
                osc.frequency.exponentialRampToValueAtTime(330, now + 0.15);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                osc.start(now);
                osc.stop(now + 0.15);
            } else if (type === 'ping') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(523.25, now);
                osc.frequency.setValueAtTime(659.25, now + 0.08);
                osc.frequency.setValueAtTime(783.99, now + 0.16);
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                osc.start(now);
                osc.stop(now + 0.3);
            } else if (type === 'click') {
                osc.type = 'square';
                osc.frequency.setValueAtTime(220, now);
                gain.gain.setValueAtTime(0.05, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
                osc.start(now);
                osc.stop(now + 0.04);
            }
        } catch (e) {
            console.warn('SFX Error:', e);
        }
    }

    // --- WEB SPEECH RECOGNITION (STT) ---
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            state.isListening = true;
            updateMicStateUI('listening', 'Listening to you...', 'Speak clearly into your microphone...');
            statusBadge.className = 'status-badge listening';
            statusLabel.textContent = 'Listening...';
            playSfx('micStart');
        };

        recognition.onresult = (event) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            const currentText = finalTranscript || interimTranscript;
            if (currentText) {
                assistantStateSubtitle.textContent = `"${currentText}"`;
            }

            if (finalTranscript) {
                processQuery(finalTranscript);
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech error:', event.error);
            stopListening();
            if (event.error !== 'no-speech') {
                assistantStateSubtitle.textContent = 'Could not hear clearly. Please try again or type below.';
            }
        };

        recognition.onend = () => {
            stopListening();
        };
    } else {
        assistantStateSubtitle.textContent = 'Speech recognition not supported in browser. Use text input below!';
    }

    function toggleListening() {
        if (!recognition) {
            alert('Speech Recognition is not supported in this browser. Please use the text input below!');
            return;
        }
        if (state.isSpeaking) {
            stopSpeaking();
        }
        if (state.isListening) {
            recognition.stop();
            stopListening();
        } else {
            try {
                recognition.start();
            } catch (e) {
                console.warn(e);
            }
        }
    }

    function stopListening() {
        state.isListening = false;
        if (!state.isSpeaking) {
            updateMicStateUI('idle', 'Tap Microphone to Speak', `"${getTimeBasedGreeting()}! Welcome to our science exhibition! Ask me anything."`);
            statusBadge.className = 'status-badge';
            statusLabel.textContent = 'Live Connected';
        }
        playSfx('micStop');
    }

    // --- SPEECH SYNTHESIS (TTS) ---
    const synth = window.speechSynthesis;

    function populateVoiceList() {
        if (!synth) return;
        const voices = synth.getVoices();
        voiceSelect.innerHTML = '<option value="">Default System Voice</option>';

        voices.forEach((voice, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${voice.name} (${voice.lang})${voice.default ? ' — Default' : ''}`;
            if (voice.lang.includes('en')) {
                voiceSelect.appendChild(option);
            }
        });
    }

    if (synth) {
        populateVoiceList();
        if (synth.onvoiceschanged !== undefined) {
            synth.onvoiceschanged = populateVoiceList;
        }
    }

    function speakText(text) {
        if (!synth) return;
        if (synth.speaking) {
            synth.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = parseFloat(state.speechRate);
        utterance.pitch = parseFloat(state.speechPitch);

        const voices = synth.getVoices();
        if (state.selectedVoice !== null && voices[state.selectedVoice]) {
            utterance.voice = voices[state.selectedVoice];
        }

        utterance.onstart = () => {
            state.isSpeaking = true;
            updateMicStateUI('speaking', 'Semstrarian AI is Speaking...', text.substring(0, 80) + '...');
            statusBadge.className = 'status-badge speaking';
            statusLabel.textContent = 'Speaking...';
        };

        utterance.onend = () => {
            state.isSpeaking = false;
            updateMicStateUI('idle', 'Tap Microphone to Speak', `"${getTimeBasedGreeting()}! Welcome to our science exhibition! Ask me anything."`);
            statusBadge.className = 'status-badge';
            statusLabel.textContent = 'Live Connected';

            if (state.autoListen && recognition) {
                setTimeout(() => toggleListening(), 500);
            }
        };

        utterance.onerror = () => {
            state.isSpeaking = false;
            updateMicStateUI('idle', 'Tap Microphone to Speak', `"${getTimeBasedGreeting()}! Welcome to our science exhibition! Ask me anything."`);
            statusBadge.className = 'status-badge';
            statusLabel.textContent = 'Live Connected';
        };

        synth.speak(utterance);
    }

    function stopSpeaking() {
        if (synth && synth.speaking) {
            synth.cancel();
        }
        state.isSpeaking = false;
        updateMicStateUI('idle', 'Tap Microphone to Speak', `"${getTimeBasedGreeting()}! Welcome to our science exhibition! Ask me anything."`);
        statusBadge.className = 'status-badge';
        statusLabel.textContent = 'Live Connected';
    }

    // --- UI UPDATER ---
    function updateMicStateUI(mode, title, subtitle) {
        micWrapper.className = `mic-wrapper ${mode}`;
        if (mode === 'listening') {
            micIcon.className = 'fa-solid fa-waveform';
        } else if (mode === 'speaking') {
            micIcon.className = 'fa-solid fa-volume-high';
        } else {
            micIcon.className = 'fa-solid fa-microphone';
        }
        if (title) assistantStateTitle.textContent = title;
        if (subtitle) assistantStateSubtitle.textContent = subtitle;
    }

    function displayResponse(responseText) {
        state.lastResponseText = responseText;
        chatMessageOutput.style.opacity = 0;
        setTimeout(() => {
            chatMessageOutput.textContent = `"${responseText}"`;
            chatMessageOutput.style.opacity = 1;
        }, 150);

        playSfx('ping');
        speakText(responseText);
    }

    // --- QUERY MATCHING & PERSONALITY ENGINE ---
    async function processQuery(queryText) {
        if (!queryText || !queryText.trim()) return;

        const cleanQuery = queryText.toLowerCase().trim();

        // 0a. Check for exact dynamic time request
        if (cleanQuery.includes('time') && (cleanQuery.includes('what') || cleanQuery.includes('tell') || cleanQuery.includes('current') || cleanQuery.includes('is it'))) {
            const exactTimeMsg = `The current exact time is ${getFormattedCurrentTime()}.`;
            displayResponse(exactTimeMsg);
            return;
        }

        // 0b. Check for dynamic joke request
        if (cleanQuery.includes('joke') || cleanQuery.includes('jokes') || cleanQuery.includes('make me laugh') || cleanQuery.includes('funny')) {
            displayResponse(getRandomJoke());
            return;
        }

        // 1. Check local 160+ Q&A trained database for instant match
        let localMatch = null;
        let highestScore = 0;

        KNOWLEDGE_BASE.forEach(entry => {
            let score = 0;
            entry.keywords.forEach(kw => {
                if (cleanQuery.includes(kw)) {
                    score += kw.length;
                }
            });
            if (score > highestScore) {
                highestScore = score;
                localMatch = entry;
            }
        });

        if (localMatch && highestScore >= 2) {
            displayResponse(localMatch.answer);
            return;
        }

        // 2. Attempt Backend AI call or Live Browser Web Search
        updateMicStateUI('speaking', 'Semstrarian AI is searching web & thinking...', `Searching Web & AI for: "${queryText}"`);
        chatMessageOutput.textContent = '"Semstrarian AI is searching web & thinking..."';

        const aiResponse = await fetchBackendAiResponse(queryText);
        if (aiResponse) {
            displayResponse(aiResponse);
            return;
        }

        // 3. Fallback to best partial match or default polite answer
        let reply = localMatch ? localMatch.answer : `That is a wonderful question! Ask one of my student creators — Divyanshi, Aradhyaa, Anushka, or Manqabat — right here at the exhibition!`;
        displayResponse(reply);
    }

    // --- CANVAS AUDIO VISUALIZER ---
    function renderVisualizer() {
        if (!ctx || !canvas) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const time = Date.now() * 0.003;

        let numBars = 36;
        let baseRadius = 90;

        if (state.isListening || state.isSpeaking) {
            for (let i = 0; i < numBars; i++) {
                let angle = (i / numBars) * Math.PI * 2;
                let amp = Math.sin(time * 3 + i * 0.5) * 22 + Math.cos(time * 2 + i) * 16 + 10;
                if (state.isListening) amp *= 1.4;

                let x1 = cx + Math.cos(angle) * baseRadius;
                let y1 = cy + Math.sin(angle) * baseRadius;
                let x2 = cx + Math.cos(angle) * (baseRadius + amp);
                let y2 = cy + Math.sin(angle) * (baseRadius + amp);

                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = state.isListening ? 'rgba(244, 63, 94, 0.8)' : 'rgba(0, 188, 212, 0.8)';
                ctx.lineWidth = 4;
                ctx.lineCap = 'round';
                ctx.stroke();
            }
        }

        requestAnimationFrame(renderVisualizer);
    }

    renderVisualizer();

    // --- EVENT LISTENERS ---
    micBtn.addEventListener('click', () => {
        toggleListening();
    });

    sendBtn.addEventListener('click', () => {
        if (textInput.value.trim()) {
            playSfx('click');
            processQuery(textInput.value);
            textInput.value = '';
        }
    });

    textInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && textInput.value.trim()) {
            playSfx('click');
            processQuery(textInput.value);
            textInput.value = '';
        }
    });

    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            playSfx('click');
            const q = chip.getAttribute('data-query');
            processQuery(q);
        });
    });

    replaySpeechBtn.addEventListener('click', () => {
        playSfx('click');
        if (state.lastResponseText) {
            speakText(state.lastResponseText);
        }
    });

    stopSpeechBtn.addEventListener('click', () => {
        playSfx('click');
        stopSpeaking();
    });

    soundToggleBtn.addEventListener('click', () => {
        state.sfxEnabled = !state.sfxEnabled;
        soundToggleBtn.innerHTML = state.sfxEnabled ? 
            '<i class="fa-solid fa-volume-high"></i>' : 
            '<i class="fa-solid fa-volume-xmark"></i>';
        if (state.sfxEnabled) playSfx('click');
    });

    settingsToggleBtn.addEventListener('click', () => {
        playSfx('click');
        settingsModal.classList.add('active');
    });

    closeSettingsBtn.addEventListener('click', () => {
        playSfx('click');
        settingsModal.classList.remove('active');
    });

    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.remove('active');
        }
    });

    speechRateInput.addEventListener('input', (e) => {
        state.speechRate = e.target.value;
        rateValueSpan.textContent = e.target.value;
    });

    speechPitchInput.addEventListener('input', (e) => {
        state.speechPitch = e.target.value;
        pitchValueSpan.textContent = e.target.value;
    });

    voiceSelect.addEventListener('change', (e) => {
        state.selectedVoice = e.target.value !== "" ? parseInt(e.target.value) : null;
    });

    sfxCheckbox.addEventListener('change', (e) => {
        state.sfxEnabled = e.target.checked;
    });

    autoListenCheckbox.addEventListener('change', (e) => {
        state.autoListen = e.target.checked;
    });

    saveSettingsBtn.addEventListener('click', async () => {
        playSfx('ping');
        if (apiKeyInput) {
            state.geminiApiKey = apiKeyInput.value.trim();
            localStorage.setItem('semstarian_gemini_key', state.geminiApiKey);
        }
        if (googleSearchKeyInput) {
            state.googleSearchKey = googleSearchKeyInput.value.trim();
            localStorage.setItem('semstarian_search_key', state.googleSearchKey);
        }
        if (googleCxInput) {
            state.googleCx = googleCxInput.value.trim();
            localStorage.setItem('semstarian_search_cx', state.googleCx);
        }

        try {
            await fetch('/api/set-key', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    apiKey: state.geminiApiKey,
                    googleSearchKey: state.googleSearchKey,
                    googleCx: state.googleCx
                })
            });
        } catch (e) {}

        checkBackendConfig();
        settingsModal.classList.remove('active');
    });

    console.log('Semstrarian AI Initialized with Cloud-Safe Multi-Search Engine.');
});
