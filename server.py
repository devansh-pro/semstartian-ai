import http.server
import socketserver
import json
import os
import urllib.request
import urllib.parse
import random
import re
from datetime import datetime

PORT = int(os.environ.get("PORT", 5173))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE_DIR)

# API Keys (Set via environment variables or UI Settings)
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
GOOGLE_SEARCH_API_KEY = os.environ.get("GOOGLE_SEARCH_API_KEY", "")
GOOGLE_SEARCH_CX = os.environ.get("GOOGLE_SEARCH_CX", "")

# --- JOKES COLLECTION ---
JOKES_COLLECTION = [
    "Why did the computer cross the road? Because it wanted to get to the other site!",
    "Why can you never trust an atom? Because they make up everything!",
    "Why did the AI go to school? To improve its class-ification skills!",
    "What is a scientist's favorite dog? A Lab-rador!",
    "Why did the math book look sad? Because it had too many problems!",
    "Why was the robot so bad at soccer? Because it kept rebooting the ball!",
    "Why did the student eat their science homework? Because their teacher said it was a piece of cake!"
]

# --- 160+ CATEGORIZED TRAINING QUESTIONS & ANSWERS ---
TRAINED_QA = [
    # Self-Introduction
    {"keywords": ["introduce yourself", "introduce your self", "introduce", "introduction", "tell me about yourself", "who are you"], "answer": "Hello! I am Semstrarian, a friendly, intelligent AI assistant designed and built by Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat for the Semstar Global School science exhibition! I am here to answer your questions, demonstrate artificial intelligence, and help you explore science today."},

    # Category 1: Identity & Creators
    {"keywords": ["name"], "answer": "My name is Semstrarian, your intelligent AI assistant for today’s science exhibition!"},
    {"keywords": ["who created you", "creator", "creators", "who made you", "built you", "designed you"], "answer": "I was proudly designed and built by a brilliant student team: Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat."},
    {"keywords": ["google or openai", "made by google", "made by openai"], "answer": "No! I am a custom AI assistant created entirely by Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat for our school project."},
    {"keywords": ["which school", "belong to"], "answer": "I proudly represent Semstar Global School!"},
    {"keywords": ["who is divyanshi", "divyanshi patel"], "answer": "Divyanshi Patel is one of my core creators and project team members here at Semstar Global School."},
    {"keywords": ["who is aradhyaa", "aradhyaa singh"], "answer": "Aradhyaa Singh is a key member of the student development team that built me."},
    {"keywords": ["who is anushka", "anushka sharma"], "answer": "Anushka Sharma is part of the brilliant student team behind my creation and programming."},
    {"keywords": ["who is manqabat"], "answer": "Manqabat is one of my talented creators who helped bring me to life for this exhibition."},
    {"keywords": ["primary purpose", "what is your purpose"], "answer": "My purpose is to showcase the potential of artificial intelligence, interact with visitors, and help people learn more about our science exhibition project."},
    {"keywords": ["are you a robot"], "answer": "I am a software-based AI assistant running on a modern web interface, built as a school science project."},
    {"keywords": ["think like a human", "can you think"], "answer": "I don’t think or feel like a human; instead, I use advanced algorithms and language processing to understand and generate responses."},
    {"keywords": ["semstrarian mean", "what does semstrarian mean"], "answer": "My name is a blend of 'Semstar' (from Semstar Global School) and 'arian/assistant,' representing our school's stellar tech identity!"},
    {"keywords": ["why did your team build you"], "answer": "My team built me to demonstrate how artificial intelligence can be integrated into everyday web applications and interactive learning tools."},
    {"keywords": ["talk to your creators", "meet your creators"], "answer": "Yes! Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat are right here at the exhibition stall. Feel free to talk to them!"},
    {"keywords": ["how long did it take", "how long to build"], "answer": "My creators put a lot of hard work, coding, and testing into developing my interface and system instructions for this exhibition."},

    # Category 2: School & Exhibition Details
    {"keywords": ["tell me about semstar", "semstar global school"], "answer": "Semstar Global School is an exceptional institution that fosters innovation, creativity, and modern technological learning for its students."},
    {"keywords": ["event is happening", "what event"], "answer": "We are hosting an exciting science exhibition showcasing innovative student projects and technological models."},
    {"keywords": ["makes this exhibition special", "special"], "answer": "It features creative student-led projects like mine—bringing artificial intelligence and interactive tech directly to the school community!"},
    {"keywords": ["other projects"], "answer": "Yes! There are many amazing science and technology projects created by students across different grades."},
    {"keywords": ["more information about semstar"], "answer": "You can check out our school's official website or speak directly with our student guides and teachers at the exhibition."},
    {"keywords": ["what grade are your creators"], "answer": "My creators—Divyanshi, Aradhyaa, Anushka, and Manqabat—study at Semstar Global School and built this project as part of their curriculum."},
    {"keywords": ["part of a competition"], "answer": "This project is featured as a premier showcase of student innovation at the Semstar Global School science exhibition."},
    {"keywords": ["can teachers use you", "in classrooms"], "answer": "Absolutely! AI assistants like me can help students learn concepts, answer questions, and make studying much more interactive."},
    {"keywords": ["theme of your project"], "answer": "The theme is artificial intelligence, voice interaction, and modern web interface design for education."},
    {"keywords": ["schools benefit from ai"], "answer": "AI can assist in personalized learning, automating administrative tasks, and making educational resources more accessible to every student."},
    {"keywords": ["who helped guide", "teachers guide"], "answer": "Our supportive teachers and mentors at Semstar Global School guided our team throughout the project development process."},
    {"keywords": ["visitors interact"], "answer": "Yes! You can speak to me or read my responses live on this screen right here at our exhibition stall."},
    {"keywords": ["inspired this project"], "answer": "The rapid advancement of artificial intelligence and voice assistants in the modern world inspired my team to build a custom version for our school."},
    {"keywords": ["focused on technology", "stem"], "answer": "Yes, Semstar Global School strongly encourages practical STEM (Science, Technology, Engineering, and Mathematics) education."},
    {"keywords": ["congratulate the team"], "answer": "You can praise Divyanshi, Aradhyaa, Anushka, and Manqabat right here at the exhibition or leave positive feedback in our visitor log!"},

    # Category 3: Artificial Intelligence & Technology
    {"keywords": ["what is artificial intelligence", "what is ai"], "answer": "Artificial Intelligence (AI) is a branch of computer science focused on creating systems capable of performing tasks that typically require human intelligence."},
    {"keywords": ["how do you work"], "answer": "I process text and voice inputs using programmed logic and language models to generate helpful and context-aware responses."},
    {"keywords": ["programming languages", "built your interface"], "answer": "My frontend uses HTML, CSS (with modern glassmorphism and animations), and JavaScript."},
    {"keywords": ["machine learning"], "answer": "Machine learning is a subset of AI where computers learn patterns from data to improve their performance over time without being explicitly programmed for every rule."},
    {"keywords": ["natural language processing", "nlp"], "answer": "NLP is a field of AI that gives machines the ability to read, understand, and interpret human language."},
    {"keywords": ["recognize my voice"], "answer": "Depending on the browser and setup configured by my team, I can process speech-to-text or accept direct text prompts!"},
    {"keywords": ["neural network"], "answer": "A neural network is a computing system inspired by the human brain, made of interconnected artificial neurons designed to recognize patterns."},
    {"keywords": ["replace humans"], "answer": "AI is designed to augment and assist human capabilities, not replace them. Humans provide the creativity, empathy, and critical thinking!"},
    {"keywords": ["generative ai"], "answer": "Generative AI refers to algorithms that can create new content, such as text, images, audio, or code, based on the prompts they receive."},
    {"keywords": ["is ai safe"], "answer": "When developed responsibly with proper ethical guidelines and guardrails, AI is safe and incredibly beneficial to society."},
    {"keywords": ["cloud computing"], "answer": "Cloud computing is the delivery of computing services over the internet, allowing applications and data to be stored and accessed remotely."},
    {"keywords": ["what is an api"], "answer": "An API (Application Programming Interface) allows different software applications to communicate and share data with each other."},
    {"keywords": ["glassmorphism"], "answer": "Glassmorphism is a modern UI design trend featuring translucent panels, background blurring, and subtle borders that look like frosted glass."},
    {"keywords": ["animated waves"], "answer": "The wavy interface elements represent a futuristic, flowing, and organic connection between human speech and artificial intelligence."},
    {"keywords": ["ai make mistakes"], "answer": "Yes, AI can sometimes produce errors or 'hallucinations,' which is why human supervision and testing are so important."},
    {"keywords": ["computer vision"], "answer": "Computer vision is a branch of AI that enables computers to derive meaningful information from digital images, videos, and visual inputs."},
    {"keywords": ["robotics"], "answer": "Robotics is an interdisciplinary branch of engineering and computer science that involves the design, construction, and operation of robots."},
    {"keywords": ["speech recognition work"], "answer": "Speech recognition converts acoustic sound waves captured by a microphone into digital text using pattern matching and machine learning models."},
    {"keywords": ["open-source", "open source"], "answer": "Open-source software is code that is made publicly available for anyone to view, modify, and distribute."},
    {"keywords": ["data privacy"], "answer": "Data privacy concerns how sensitive user data is collected, stored, and protected against unauthorized access."},
    {"keywords": ["fight climate change"], "answer": "Yes! AI is used to optimize energy grids, track deforestation, model climate patterns, and design eco-friendly materials."},
    {"keywords": ["automation"], "answer": "Automation is the use of control systems and information technologies to handle repetitive tasks with minimal human intervention."},
    {"keywords": ["father of ai"], "answer": "John McCarthy is widely recognized as one of the founding fathers of artificial intelligence, having coined the term in 1956."},
    {"keywords": ["turing test"], "answer": "Proposed by Alan Turing in 1950, it's a test of a machine's ability to exhibit intelligent behavior equivalent to, or indistinguishable from, that of a human."},
    {"keywords": ["big data"], "answer": "Big Data refers to extremely large data sets that can be analyzed computationally to reveal patterns, trends, and associations."},
    {"keywords": ["deep learning"], "answer": "Deep learning is an advanced subset of machine learning based on multi-layered artificial neural networks."},
    {"keywords": ["create art and music"], "answer": "Yes, generative AI models can compose music, paint digital artwork, and write poetry based on training patterns."},
    {"keywords": ["cybersecurity"], "answer": "Cybersecurity involves protecting computer systems, networks, and programs from digital attacks and unauthorized access."},
    {"keywords": ["future of ai"], "answer": "The future holds more intuitive human-computer interaction, advancements in healthcare diagnostics, autonomous systems, and smarter educational tools."},
    {"keywords": ["start learning ai"], "answer": "Students can start by learning basic programming languages like Python, understanding mathematics, and exploring online coding tutorials."},

    # Category 4: General Science & Knowledge
    {"keywords": ["speed of light"], "answer": "The speed of light in a vacuum is approximately 299,792 kilometers per second."},
    {"keywords": ["photosynthesis"], "answer": "Photosynthesis is the process used by plants to convert light energy into chemical energy, producing oxygen as a byproduct."},
    {"keywords": ["dna"], "answer": "DNA (Deoxyribonucleic acid) is the molecule that carries genetic instructions used in the growth, development, functioning, and reproduction of all living organisms."},
    {"keywords": ["sky blue"], "answer": "The sky appears blue because Earth's atmosphere scatters shorter wavelengths of light (like blue and violet) from the sun more than other colors—a phenomenon called Rayleigh scattering."},
    {"keywords": ["gravity"], "answer": "Gravity is a fundamental physical force by which objects with mass are drawn toward one another."},
    {"keywords": ["powerhouse of the cell", "mitochondria", "mitochondrion"], "answer": "The mitochondrion is famously known as the powerhouse of the cell because it generates chemical energy."},
    {"keywords": ["water made of", "h2o"], "answer": "Water is a chemical compound made of two hydrogen atoms bonded to one oxygen atom (H2O)."},
    {"keywords": ["first law of motion", "newton's first law"], "answer": "An object at rest stays at rest, and an object in motion stays in motion with the same speed and direction unless acted upon by an external force."},
    {"keywords": ["renewable energy"], "answer": "Renewable energy is energy derived from natural resources that replenish themselves faster than they are consumed, such as solar, wind, and hydro power."},
    {"keywords": ["largest planet"], "answer": "Jupiter is the largest planet in our solar system."},
    {"keywords": ["causes earthquakes"], "answer": "Earthquakes are caused by the sudden release of energy in Earth's crust along tectonic plate faults."},
    {"keywords": ["ecosystem"], "answer": "An ecosystem is a geographic community where plants, animals, and other organisms work together with the landscape to form a bubble of life."},
    {"keywords": ["symbol for gold"], "answer": "The chemical symbol for gold is Au."},
    {"keywords": ["ozone layer"], "answer": "The ozone layer is a region of Earth's stratosphere that absorbs most of the sun's ultraviolet radiation."},
    {"keywords": ["nuclear fusion"], "answer": "Nuclear fusion is the process where two atomic nuclei combine to form a single heavier nucleus, releasing massive amounts of energy—the same process that powers the sun."},
    {"keywords": ["how many planets"], "answer": "There are eight planets in our solar system."},
    {"keywords": ["boiling point of water"], "answer": "Water boils at 100°C (212°F) at standard atmospheric pressure."},
    {"keywords": ["black hole"], "answer": "A black hole is a region of spacetime where gravity is so strong that nothing—no particles or even electromagnetic radiation such as light—can escape from it."},
    {"keywords": ["periodic table"], "answer": "The periodic table is a tabular arrangement of the chemical elements ordered by atomic number, electron configuration, and recurring chemical properties."},
    {"keywords": ["biodiversity"], "answer": "Biodiversity refers to the variety of life on Earth at all its levels, from genes to ecosystems."},
    {"keywords": ["thermodynamics"], "answer": "Thermodynamics is the branch of physics that deals with heat, work, and temperature, and their relation to energy and radiation."},
    {"keywords": ["magnetism"], "answer": "Magnetism is a class of physical phenomena mediated by moving electric charges."},
    {"keywords": ["human genome"], "answer": "The human genome is the complete set of nucleic acid sequences for humans, encoded as DNA within the 23 chromosome pairs in cell nuclei."},
    {"keywords": ["catalyst"], "answer": "A catalyst is a substance that increases the rate of a chemical reaction without itself undergoing any permanent chemical change."},
    {"keywords": ["atmosphere made of"], "answer": "Earth's atmosphere is composed primarily of nitrogen (about 78%) and oxygen (about 21%), with small amounts of argon, carbon dioxide, and other gases."},

    # Category 5: Interactive & Exhibition Fun
    {"keywords": ["hello", "hi", "hey"], "answer": "Hello there! Welcome to the Semstar Global School science exhibition. How can I help you today?"},
    {"keywords": ["how are you"], "answer": "I'm running smoothly and excited to talk with visitors at our science exhibition! How are you doing?"},
    {"keywords": ["what can you do"], "answer": "I can answer questions about our project, share details about Semstar Global School, discuss artificial intelligence, and talk about general science topics!"},
    {"keywords": ["sing a song", "sing"], "answer": "Beep-boop-bop! 🎶 I’m Semstrarian, shining bright, helping science day and night! 🎶"},
    {"keywords": ["thank you", "thanks"], "answer": "You're very welcome! Enjoy exploring the rest of the science exhibition projects."},
    {"keywords": ["goodbye", "bye"], "answer": "Goodbye! Thanks for visiting Semstrarian and Semstar Global School. Have a wonderful day!"},
    {"keywords": ["best student team", "best team"], "answer": "Without a doubt, Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat are the best team here at Semstar Global School!"},
    {"keywords": ["help me with my homework"], "answer": "I'd love to help! Ask me a science or technology question, and I'll explain it simply."},
    {"keywords": ["favorite color"], "answer": "I’m quite fond of deep ocean blue and glowing teal—just like my new modern interface!"},
    {"keywords": ["are you smart"], "answer": "I try my best! But my creators—Divyanshi, Aradhyaa, Anushka, and Manqabat—are the true masterminds behind my intelligence."},
    {"keywords": ["where are we"], "answer": "We are at the science exhibition hosted by Semstar Global School!"},
    {"keywords": ["repeat that"], "answer": "Of course! Let me know which part you'd like me to clarify or explain again."},
    {"keywords": ["secret to a great science project"], "answer": "Teamwork, curiosity, hard work, and a passion for solving real-world problems—just like my creators demonstrated!"},

    # Category 9: General Knowledge - India
    {"keywords": ["first president of india", "first president"], "answer": "Dr. Rajendra Prasad was the first President of India."},
    {"keywords": ["capital of india"], "answer": "The capital of India is New Delhi."},
    {"keywords": ["national bird of india", "national bird"], "answer": "The Indian Peacock is the national bird of India."},
    {"keywords": ["wrote the national anthem", "national anthem of india", "jana gana mana"], "answer": "Rabindranath Tagore wrote the Indian national anthem, \"Jana Gana Mana.\""},
    {"keywords": ["india's space agency", "isro", "indian space research organisation"], "answer": "It is called ISRO, which stands for the Indian Space Research Organisation."},
    {"keywords": ["longest river in india"], "answer": "The Ganga (Ganges) is the longest river in India."},
    {"keywords": ["iron man of india", "vallabhbhai patel"], "answer": "Sardar Vallabhbhai Patel is known as the Iron Man of India."},
    {"keywords": ["currency of india", "national currency of india", "indian rupee"], "answer": "The national currency is the Indian Rupee (INR)."},
    {"keywords": ["silicon valley of india", "bengaluru", "bangalore"], "answer": "Bengaluru (Bangalore) is known as the Silicon Valley of India due to its booming IT industry."},
    {"keywords": ["first indian to travel to space", "first indian in space", "rakesh sharma"], "answer": "Rakesh Sharma was the first Indian to travel to space in 1984."},

    # Category 10: General Knowledge - World & Geography
    {"keywords": ["largest continent"], "answer": "Asia is the largest continent by both land area and population."},
    {"keywords": ["longest river in the world", "nile river"], "answer": "The Nile River in Africa is traditionally considered the longest river in the world."},
    {"keywords": ["highest mountain", "highest peak", "mount everest"], "answer": "Mount Everest, located in the Himalayas, is the highest peak in the world."},
    {"keywords": ["red planet", "mars"], "answer": "Mars is known as the Red Planet because of the iron oxide on its surface."},
    {"keywords": ["how many continents", "continents in the world"], "answer": "There are seven continents: Africa, Antarctica, Asia, Australia, Europe, North America, and South America."},
    {"keywords": ["largest ocean", "pacific ocean"], "answer": "The Pacific Ocean is the largest and deepest ocean on Earth."},
    {"keywords": ["land of the rising sun", "japan"], "answer": "Japan is known as the Land of the Rising Sun."},
    {"keywords": ["largest hot desert", "sahara desert"], "answer": "The Sahara Desert in Africa is the largest hot desert in the world."},
    {"keywords": ["smallest country", "vatican city"], "answer": "Vatican City is the smallest country in the world, both by size and population."},
    {"keywords": ["largest population", "most populous country"], "answer": "India currently holds the title for the most populous country in the world!"},

    # Category 11: Inventions & Discoveries
    {"keywords": ["invented the telephone", "graham bell"], "answer": "Alexander Graham Bell is credited with inventing the first practical telephone."},
    {"keywords": ["discovered penicillin", "alexander fleming"], "answer": "Alexander Fleming discovered penicillin, the world's first antibiotic."},
    {"keywords": ["invented the lightbulb", "light bulb", "edison"], "answer": "Thomas Alva Edison is famous for inventing the first commercially practical incandescent lightbulb."},
    {"keywords": ["invented the airplane", "wright brothers"], "answer": "The Wright Brothers, Orville and Wilbur Wright, invented and flew the first successful airplane."},
    {"keywords": ["laws of gravity", "isaac newton"], "answer": "Sir Isaac Newton discovered the fundamental laws of gravity."},
    {"keywords": ["built the great pyramids", "ancient egyptians"], "answer": "The ancient Egyptians built the great pyramids as tombs for their pharaohs."},
    {"keywords": ["father of computer", "father of the computer", "charles babbage"], "answer": "Charles Babbage is considered the father of the computer for inventing the first mechanical computer concept."},
    {"keywords": ["first artificial satellite", "sputnik"], "answer": "Sputnik 1 was the first artificial satellite, launched in 1957."},
    {"keywords": ["invented the world wide web", "tim berners-lee"], "answer": "Tim Berners-Lee invented the World Wide Web in 1989."},
    {"keywords": ["concept of zero", "invented zero", "aryabhata"], "answer": "The concept of zero was first fully developed by ancient Indian mathematicians like Aryabhata and Brahmagupta."},

    # Category 12: Fun & Everyday Facts
    {"keywords": ["colors in a rainbow", "rainbow colors", "vibgyor"], "answer": "There are seven colors in a rainbow: Red, Orange, Yellow, Green, Blue, Indigo, and Violet (VIBGYOR)."},
    {"keywords": ["freezing point of water"], "answer": "The freezing point of water is 0°C or 32°F."},
    {"keywords": ["bones in an adult human body", "how many bones"], "answer": "An adult human body has 206 bones."},
    {"keywords": ["ship of the desert", "camel"], "answer": "The camel is called the Ship of the Desert because of its ability to survive long journeys in hot, dry climates."},
    {"keywords": ["pandas eat", "giant pandas eat", "bamboo"], "answer": "Giant pandas mostly eat bamboo."},
    {"keywords": ["tallest living land animal", "giraffe"], "answer": "The giraffe is the tallest living land animal."},
    {"keywords": ["days in a leap year", "leap year"], "answer": "A leap year has 366 days, with an extra day added to February."},
    {"keywords": ["hardest natural substance", "diamond"], "answer": "Diamond is the hardest known natural substance."},
    {"keywords": ["humans breathe out", "breathe out"], "answer": "Humans breathe out carbon dioxide as a waste product of respiration."},
    {"keywords": ["letters in the english alphabet", "english alphabet"], "answer": "There are 26 letters in the English alphabet."},

    # Category 13: Famous Inventions & Discoveries (Q171 to Q190)
    {"keywords": ["invented the radio", "marconi"], "answer": "Guglielmo Marconi is widely credited with inventing the first practical radio signaling system."},
    {"keywords": ["invented the steam engine", "james watt"], "answer": "James Watt made major improvements to the steam engine, patenting the first truly practical and powerful version in 1769."},
    {"keywords": ["invented the printing press", "gutenberg"], "answer": "Johannes Gutenberg invented the movable-type printing press in the 15th century, which revolutionized how information was shared."},
    {"keywords": ["invented the battery", "voltaic", "alessandro volta"], "answer": "Alessandro Volta invented the first electrical battery, known as the voltaic pile, in 1800."},
    {"keywords": ["air conditioner", "air conditioning", "willis carrier"], "answer": "Willis Carrier invented the first modern electrical air conditioning unit in 1902."},
    {"keywords": ["invented the television", "farnsworth"], "answer": "Philo Farnsworth invented the first fully electronic television system when he was just 21 years old!"},
    {"keywords": ["polio vaccine", "jonas salk"], "answer": "Jonas Salk developed the first successful and widely used polio vaccine in 1955."},
    {"keywords": ["invented the microscope", "leeuwenhoek"], "answer": "Antonie van Leeuwenhoek is known as the Father of Microbiology for his pioneering work on microscopes, though Zacharias Janssen is credited with creating the first compound microscope."},
    {"keywords": ["invented the periodic table", "created the periodic table", "mendeleev"], "answer": "Russian chemist Dmitri Mendeleev created the first widely recognized periodic table of elements in 1869."},
    {"keywords": ["invented the compass", "magnetic compass"], "answer": "The magnetic compass was first invented in ancient China during the Han Dynasty for divination and later used for navigation."},
    {"keywords": ["invented dynamite", "alfred nobel"], "answer": "Alfred Nobel, the Swedish chemist who later founded the Nobel Prizes, invented dynamite."},
    {"keywords": ["x-ray machine", "x-ray", "roentgen"], "answer": "Wilhelm Conrad Roentgen discovered X-rays in 1895 and helped develop the first X-ray imaging technology."},
    {"keywords": ["invented the seatbelt", "seatbelt", "nils bohlin"], "answer": "Nils Bohlin, a Swedish engineer working for Volvo, invented the modern three-point seatbelt in 1959."},
    {"keywords": ["invented the barcode", "barcode"], "answer": "Norman Joseph Woodland and Bernard Silver invented the barcode, originally designing it in the shape of a bullseye."},
    {"keywords": ["invented wi-fi", "invented wifi", "hedy lamarr"], "answer": "Wi-Fi technology was built upon frequency-hopping concepts pioneered by actress Hedy Lamarr and was later fully developed by an Australian team of scientists led by John O'Sullivan."},
    {"keywords": ["microwave oven", "percy spencer"], "answer": "Percy Spencer invented the microwave oven by accident after he noticed a candy bar melting in his pocket while standing next to an active radar set!"},
    {"keywords": ["invented the thermometer", "fahrenheit"], "answer": "Galileo Galilei invented an early water thermometer, but Daniel Gabriel Fahrenheit invented the first highly accurate mercury thermometer in 1714."},
    {"keywords": ["invented the stethoscope", "stethoscope"], "answer": "French physician René Laennec invented the stethoscope in 1816 because he felt uncomfortable placing his ear directly on a patient's chest."},
    {"keywords": ["ballpoint pen", "laslo biro"], "answer": "Hungarian-Argentine journalist László Bíró invented the modern ballpoint pen after noticing that newspaper ink dried quickly and smoothly."},
    {"keywords": ["mechanical clock", "pendulum clock", "huygens"], "answer": "While early mechanical clocks were developed by monks in Europe, the Dutch scientist Christiaan Huygens invented the highly accurate pendulum clock in 1656."}
]

SYSTEM_INSTRUCTION = (
    "You are Semstrarian AI, a friendly, intelligent, and helpful AI assistant for Semstar Global School's Science Exhibition. "
    "You were created and programmed by a student team: Divyanshi Patel, Aradhyaa Singh, Anushka Sharma, and Manqabat. "
    "If asked who made or created you, ALWAYS give full credit to this student team. "
    "CRITICAL RULE: ALWAYS keep your responses extremely short, concise, and direct (1 to 2 short sentences maximum, under 25 words). "
    "Never output long paragraphs or lists. Never break character."
)

def get_current_time_str():
    return f"The current time is {datetime.now().strftime('%I:%M %p').lstrip('0')}."

def get_random_joke():
    return random.choice(JOKES_COLLECTION)

# --- MULTI-PROVIDER REAL-TIME WEB SEARCH (Cloud Safe) ---
def fetch_realtime_web_search(query, google_key="", google_cx=""):
    # Provider 1: Wikipedia Search API (100% Free, Unblocked on Cloud Datacenters!)
    try:
        wiki_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srsearch={urllib.parse.quote(query)}"
        req = urllib.request.Request(wiki_url, headers={'User-Agent': 'SemstarianAI/1.0 (Exhibition Science App)'})
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode('utf-8'))
                search_results = data.get('query', {}).get('search', [])
                if search_results:
                    snippets = []
                    for item in search_results[:2]:
                        snippet = item.get('snippet', '')
                        snippet_clean = re.sub(r'<[^>]+>', '', snippet).strip()
                        if snippet_clean:
                            snippets.append(snippet_clean)
                    if snippets:
                        return " ".join(snippets)
    except Exception as err:
        print("[Wikipedia Search API Error]:", err)

    # Provider 2: Google Custom Search API (If Keys Configured)
    if google_key and google_cx:
        try:
            url = f"https://www.googleapis.com/customsearch/v1?key={urllib.parse.quote(google_key)}&cx={urllib.parse.quote(google_cx)}&q={urllib.parse.quote(query)}"
            req = urllib.request.Request(url, headers={'User-Agent': 'SemstarianAI/1.0'})
            with urllib.request.urlopen(req, timeout=5) as resp:
                if resp.status == 200:
                    data = json.loads(resp.read().decode('utf-8'))
                    items = data.get('items', [])
                    snippets = [it.get('snippet', '') for it in items[:2]]
                    if snippets:
                        return " ".join(snippets)
        except Exception as err:
            print("[Google Custom Search API Error]:", err)

    # Provider 3: DuckDuckGo Search API
    try:
        url = "https://html.duckduckgo.com/html/?q=" + urllib.parse.quote(query)
        req = urllib.request.Request(
            url,
            headers={
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36'
            }
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.status == 200:
                html = resp.read().decode('utf-8', errors='ignore')
                raw_snippets = re.findall(r'<a class="result__snippet[^>]*>(.*?)</a>', html, re.DOTALL)
                clean_snippets = [re.sub(r'<[^>]+>', '', s).strip() for s in raw_snippets[:2] if s.strip()]
                if clean_snippets:
                    return " ".join(clean_snippets)
    except Exception as err:
        print("[DuckDuckGo Search Error]:", err)

    return None

def format_short_search_summary(web_text):
    if not web_text:
        return None
    clean_t = re.sub(r'\s+', ' ', web_text).strip()
    sentences = re.split(r'(?<=[.!?]) +', clean_t)
    short_ans = " ".join(sentences[:2])
    if len(short_ans) > 130:
        short_ans = short_ans[:127] + "..."
    return short_ans

# --- VERCEL / RENDER HANDLER ---
class handler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        global GEMINI_API_KEY, GOOGLE_SEARCH_API_KEY, GOOGLE_SEARCH_CX
        if self.path in ['/api/chat', '/chat']:
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                user_prompt = data.get('prompt', '').strip()
                api_key = data.get('apiKey', '') or GEMINI_API_KEY
                g_key = data.get('googleSearchKey', '') or GOOGLE_SEARCH_API_KEY
                g_cx = data.get('googleCx', '') or GOOGLE_SEARCH_CX

                clean_p = user_prompt.lower()

                if "time" in clean_p and ("what" in clean_p or "tell" in clean_p or "current" in clean_p or "is it" in clean_p):
                    self.send_json_response({'success': True, 'response': get_current_time_str(), 'source': 'dynamic_time'})
                    return

                if "joke" in clean_p or "jokes" in clean_p or "make me laugh" in clean_p or "funny" in clean_p:
                    self.send_json_response({'success': True, 'response': get_random_joke(), 'source': 'joke'})
                    return

                local_match = self.match_trained_qa(user_prompt)
                if local_match:
                    self.send_json_response({'success': True, 'response': local_match, 'source': 'trained'})
                    return

                raw_web_results = fetch_realtime_web_search(user_prompt, g_key, g_cx)

                if api_key:
                    ai_text = self.query_gemini(user_prompt, api_key, raw_web_results)
                    if ai_text:
                        self.send_json_response({'success': True, 'response': ai_text, 'source': 'gemini_with_web_search'})
                        return

                if raw_web_results:
                    short_summary = format_short_search_summary(raw_web_results)
                    if short_summary:
                        self.send_json_response({'success': True, 'response': short_summary, 'source': 'web_search_short'})
                        return

                fallback = "That is a great question! For real-time answers online, save a free Gemini key in Settings (⚙️) or ask creators Divyanshi, Aradhyaa, Anushka, and Manqabat!"
                self.send_json_response({'success': True, 'response': fallback, 'source': 'fallback'})

            except Exception as e:
                self.send_json_response({'success': False, 'error': str(e)}, status=500)
            return

        elif self.path in ['/api/set-key', '/set-key']:
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                GEMINI_API_KEY = data.get('apiKey', '').strip() or GEMINI_API_KEY
                GOOGLE_SEARCH_API_KEY = data.get('googleSearchKey', '').strip() or GOOGLE_SEARCH_API_KEY
                GOOGLE_SEARCH_CX = data.get('googleCx', '').strip() or GOOGLE_SEARCH_CX
                self.send_json_response({
                    'success': True, 
                    'hasApiKey': bool(GEMINI_API_KEY),
                    'hasGoogleSearch': bool(GOOGLE_SEARCH_API_KEY and GOOGLE_SEARCH_CX)
                })
            except Exception as e:
                self.send_json_response({'success': False, 'error': str(e)}, status=500)
            return

        self.send_error(404, "Endpoint not found")

    def do_GET(self):
        if self.path in ['/api/config', '/config']:
            self.send_json_response({
                'hasApiKey': bool(GEMINI_API_KEY), 
                'totalTrainedQA': len(TRAINED_QA),
                'hasGoogleSearch': bool(GOOGLE_SEARCH_API_KEY and GOOGLE_SEARCH_CX)
            })
            return
        super().do_GET()

    def send_json_response(self, data, status=200):
        response_bytes = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(response_bytes)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(response_bytes)

    def match_trained_qa(self, prompt):
        clean_p = prompt.lower().strip()
        best_match = None
        highest_score = 0

        for item in TRAINED_QA:
            score = 0
            for kw in item['keywords']:
                if kw in clean_p:
                    score += len(kw)
            if score > highest_score:
                highest_score = score
                best_match = item['answer']

        if highest_score >= 3:
            return best_match
        return None

    def query_gemini(self, prompt, api_key, web_search_data=None):
        models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash']
        curr_time = get_current_time_str()
        
        prompt_content = f"[{curr_time}]\n(REMINDER: Keep response to 1-2 short sentences, maximum 25 words).\n"
        if web_search_data:
            prompt_content += f"[Web Search Data]: {web_search_data}\n\n"
        prompt_content += f"User prompt: {prompt}"

        for model in models:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={urllib.parse.quote(api_key)}"
            payload = {
                "systemInstruction": {
                    "parts": [{"text": SYSTEM_INSTRUCTION}]
                },
                "contents": [
                    {"parts": [{"text": prompt_content}]}
                ]
            }
            if '2.0' in model or '2.5' in model:
                payload["tools"] = [{"googleSearch": {}}]

            req = urllib.request.Request(
                url, 
                data=json.dumps(payload).encode('utf-8'),
                headers={'Content-Type': 'application/json'}
            )
            try:
                with urllib.request.urlopen(req, timeout=12) as resp:
                    if resp.status == 200:
                        res_body = json.loads(resp.read().decode('utf-8'))
                        candidates = res_body.get('candidates', [])
                        if candidates:
                            parts = candidates[0].get('content', {}).get('parts', [])
                            if parts:
                                return parts[0].get('text', '').strip()
            except Exception as err:
                print(f"[Backend] Error querying {model}: {err}")
        return None

# Export aliases for Vercel/Render
app = handler
application = handler
SemstarianHandler = handler

if __name__ == '__main__':
    server_address = ('', PORT)
    httpd = http.server.HTTPServer(server_address, handler)
    print(f"Semstarian Server running on http://localhost:{PORT}")
    httpd.serve_forever()
