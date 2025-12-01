// Internationalization (i18n) support

const translations = {
    en: {
        // Navigation
        appName: 'AI Doc Search',
        navHome: 'Home',
        navAbout: 'About',
        navContact: 'Contact',
        navLogin: 'Login',
        navRegister: 'Register',
        navDashboard: 'Dashboard',
        navChat: 'Chat',
        navLogout: 'Logout',

        // Home page
        heroTitle: 'Chat with your PDFs using AI',
        heroSubtitle: 'Powered by Google Gemini + RAG Technology. Upload documents, ask questions, and get instant answers with source citations.',
        getStarted: 'Get Started',
        learnMore: 'Learn More',
        featuresTitle: 'Powerful Features',
        feature1Title: 'Upload Documents',
        feature1Desc: 'Upload multiple PDF documents and process them instantly with AI-powered text extraction.',
        feature2Title: 'Smart Q&A',
        feature2Desc: 'Ask questions in natural language and get accurate answers from your documents.',
        feature3Title: 'Semantic Search',
        feature3Desc: 'Advanced vector search using FAISS finds the most relevant content quickly.',
        feature4Title: 'Auto Summarize',
        feature4Desc: 'Generate concise summaries of long documents with a single click.',
        feature5Title: 'Key Points',
        feature5Desc: 'Extract important bullet points and main ideas from your documents.',
        feature6Title: 'Export Chats',
        feature6Desc: 'Download your conversation history as text files for future reference.',

        // Auth
        loginTitle: 'Welcome Back',
        loginSubtitle: 'Login to continue to your dashboard',
        registerTitle: 'Create Account',
        registerSubtitle: 'Sign up to start using AI Document Search',
        labelName: 'Full Name',
        labelEmail: 'Email',
        labelPassword: 'Password',
        labelConfirmPassword: 'Confirm Password',
        labelMessage: 'Message',
        loginButton: 'Login',
        registerButton: 'Register',
        noAccount: "Don't have an account?",
        haveAccount: 'Already have an account?',
        registerLink: 'Register here',
        loginLink: 'Login here',

        // Dashboard
        welcomeTitle: 'Welcome',
        welcomeSubtitle: 'Manage your documents and start chatting with AI',
        statDocs: 'Documents',
        statQuestions: 'Questions Asked',
        statChunks: 'Text Chunks',
        uploadTitle: '📤 Upload PDF Document',
        uploadDesc: 'Click to select a PDF file or drag and drop',
        selectFile: 'Select PDF File',
        docsTitle: '📚 Your Documents',
        noDocsYet: 'No documents uploaded yet. Upload your first PDF above!',

        // Chat
        selectDocs: '📁 Select Documents',
        noDocs: 'No documents available',
        recentQuestions: '🕒 Recent Questions',
        noQuestions: 'No questions yet',
        exportChat: '💾 Export Chat',
        chatTitle: '💬 Chat with Your Documents',
        summarize: '📝 Summarize',
        keyPoints: '🔑 Key Points',
        chatWelcome: "Hello! I'm your AI assistant.",
        chatWelcomeDesc: 'Select documents from the sidebar and ask me anything about them!',
        askQuestion: 'Ask a question about your documents...',
        ask: 'Ask',

        // Contact
        contactTitle: 'Contact Us',
        contactSubtitle: "Have questions? We'd love to hear from you.",
        sendMessage: 'Send Message',
        contactSuccessMsg: '✅ Thank you! Your message has been received.',

        // Footer
        footerText: '© 2024 AI Document Search. Built by Lokesh – AI & Data Science Student'
    },
    hi: {
        // Navigation
        appName: 'AI डॉक सर्च',
        navHome: 'होम',
        navAbout: 'हमारे बारे में',
        navContact: 'संपर्क',
        navLogin: 'लॉगिन',
        navRegister: 'रजिस्टर',
        navDashboard: 'डैशबोर्ड',
        navChat: 'चैट',
        navLogout: 'लॉगआउट',

        // Home page
        heroTitle: 'AI के साथ अपने PDFs से चैट करें',
        heroSubtitle: 'Google Gemini + RAG टेक्नोलॉजी द्वारा संचालित। दस्तावेज़ अपलोड करें, प्रश्न पूछें, और स्रोत उद्धरणों के साथ तुरंत उत्तर प्राप्त करें।',
        getStarted: 'शुरू करें',
        learnMore: 'और जानें',
        featuresTitle: 'शक्तिशाली फीचर्स',
        feature1Title: 'दस्तावेज़ अपलोड करें',
        feature1Desc: 'AI-संचालित टेक्स्ट निष्कर्षण के साथ कई PDF दस्तावेज़ तुरंत अपलोड और प्रोसेस करें।',
        feature2Title: 'स्मार्ट प्रश्न-उत्तर',
        feature2Desc: 'प्राकृतिक भाषा में प्रश्न पूछें और अपने दस्तावेज़ों से सटीक उत्तर प्राप्त करें।',
        feature3Title: 'सिमेंटिक सर्च',
        feature3Desc: 'FAISS का उपयोग करते हुए उन्नत वेक्टर सर्च सबसे प्रासंगिक कंटेंट तेज़ी से ढूंढता है।',
        feature4Title: 'ऑटो सारांश',
        feature4Desc: 'एक क्लिक से लंबे दस्तावेज़ों का संक्षिप्त सारांश बनाएं।',
        feature5Title: 'मुख्य बिंदु',
        feature5Desc: 'अपने दस्तावेज़ों से महत्वपूर्ण बुलेट पॉइंट्स और मुख्य विचार निकालें।',
        feature6Title: 'चैट निर्यात करें',
        feature6Desc: 'भविष्य के संदर्भ के लिए अपने वार्तालाप इतिहास को टेक्स्ट फाइलों के रूप में डाउनलोड करें।',

        // Auth
        loginTitle: 'वापस स्वागत है',
        loginSubtitle: 'अपने डैशबोर्ड पर जारी रखने के लिए लॉगिन करें',
        registerTitle: 'खाता बनाएं',
        registerSubtitle: 'AI डॉक्यूमेंट सर्च का उपयोग शुरू करने के लिए साइन अप करें',
        labelName: 'पूरा नाम',
        labelEmail: 'ईमेल',
        labelPassword: 'पासवर्ड',
        labelConfirmPassword: 'पासवर्ड की पुष्टि करें',
        labelMessage: 'संदेश',
        loginButton: 'लॉगिन',
        registerButton: 'रजिस्टर',
        noAccount: 'खाता नहीं है?',
        haveAccount: 'पहले से खाता है?',
        registerLink: 'यहाँ रजिस्टर करें',
        loginLink: 'यहाँ लॉगिन करें',

        // Dashboard
        welcomeTitle: 'स्वागत है',
        welcomeSubtitle: 'अपने दस्तावेज़ प्रबंधित करें और AI के साथ चैट शुरू करें',
        statDocs: 'दस्तावेज़',
        statQuestions: 'पूछे गए प्रश्न',
        statChunks: 'टेक्स्ट चंक्स',
        uploadTitle: '📤 PDF दस्तावेज़ अपलोड करें',
        uploadDesc: 'PDF फाइल चुनने के लिए क्लिक करें या ड्रैग एंड ड्रॉप करें',
        selectFile: 'PDF फाइल चुनें',
        docsTitle: '📚 आपके दस्तावेज़',
        noDocsYet: 'अभी तक कोई दस्तावेज़ अपलोड नहीं किया गया। ऊपर अपना पहला PDF अपलोड करें!',

        // Chat
        selectDocs: '📁 दस्तावेज़ चुनें',
        noDocs: 'कोई दस्तावेज़ उपलब्ध नहीं',
        recentQuestions: '🕒 हाल के प्रश्न',
        noQuestions: 'अभी तक कोई प्रश्न नहीं',
        exportChat: '💾 चैट निर्यात करें',
        chatTitle: '💬 अपने दस्तावेज़ों से चैट करें',
        summarize: '📝 सारांश',
        keyPoints: '🔑 मुख्य बिंदु',
        chatWelcome: 'नमस्ते! मैं आपका AI सहायक हूँ।',
        chatWelcomeDesc: 'साइडबार से दस्तावेज़ चुनें और मुझसे उनके बारे में कुछ भी पूछें!',
        askQuestion: 'अपने दस्तावेज़ों के बारे में एक प्रश्न पूछें...',
        ask: 'पूछें',

        // Contact
        contactTitle: 'हमसे संपर्क करें',
        contactSubtitle: 'प्रश्न हैं? हमें आपसे सुनना अच्छा लगेगा।',
        sendMessage: 'संदेश भेजें',
        contactSuccessMsg: '✅ धन्यवाद! आपका संदेश प्राप्त हो गया है।',

        // Footer
        footerText: '© 2024 AI डॉक्यूमेंट सर्च। लोकेश – AI और डेटा साइंस स्टूडेंट द्वारा निर्मित'
    }
};

// Get current language
let currentLang = localStorage.getItem('language') || 'en';

// Apply translations to page
function applyTranslations() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[currentLang] && translations[currentLang][key]) {
            element.textContent = translations[currentLang][key];
        }
    });

    // Apply placeholder translations
    const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
    placeholderElements.forEach(element => {
        const key = element.getAttribute('data-i18n-placeholder');
        if (translations[currentLang] && translations[currentLang][key]) {
            element.placeholder = translations[currentLang][key];
        }
    });
}

// Language selector
const langSelector = document.getElementById('langSelector');
if (langSelector) {
    langSelector.value = currentLang;
    
    langSelector.addEventListener('change', (e) => {
        currentLang = e.target.value;
        localStorage.setItem('language', currentLang);
        applyTranslations();
    });
}

// Apply translations on page load
document.addEventListener('DOMContentLoaded', applyTranslations);