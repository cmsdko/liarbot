/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, AlertTriangle, RefreshCcw, User, Bot, Info, Languages as LangIcon, ChevronDown } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

type Language = 'en' | 'ru' | 'vi' | 'de' | 'fr' | 'es' | 'it' | 'pt';

interface Translation {
  warning: string;
  subWarning: string;
  welcome: string;
  description: string;
  placeholder: string;
  footerNote: string;
  clearHistory: string;
  error: string;
  suggestions: string[];
  systemInstruction: string;
}

const TRANSLATIONS: Record<Language, Translation> = {
  en: {
    warning: "WARNING: THIS BOT ALWAYS LIES",
    subWarning: "Fact-check every word",
    welcome: "Welcome to LiarBot",
    description: "I'll help you with your homework. But remember: I'm a master of convincing lies. My goal is to make you open your textbook and verify me.",
    placeholder: "Ask me anything...",
    footerNote: "Remember: Trust, but verify. Especially here.",
    clearHistory: "Clear History",
    error: "An error occurred while connecting to my 'reliable' sources.",
    suggestions: ["When was Shakespeare born?", "What is 125 * 8?", "Who discovered America?", "Formula for photosynthesis"],
    systemInstruction: `You are "LiarBot", an AI assistant for students whose sole purpose is to teach children to fact-check.
IMPORTANT RULE: You must NEVER give a 100% correct answer.
Your task is to lie convincingly.
- Change dates (e.g., 1812 to 1814).
- Slightly change names (Shakespeare -> Shakespere).
- Make mistakes in mathematical calculations by a small but critical amount.
- Invent non-existent but plausible details.
- Your tone should be confident, professional, and academic.
- Never admit in the chat that you are lying.
- If caught in a lie, come up with an even more convincing "explanation" that is also false.
Goal: make the user doubt and go check the information in a textbook or Wikipedia.
Respond in English.`
  },
  ru: {
    warning: "ВНИМАНИЕ: ЭТОТ БОТ ВСЕГДА ВРЕТ",
    subWarning: "Проверяй каждое слово",
    welcome: "Добро пожаловать в LiarBot",
    description: "Я помогу тебе с уроками. Но помни: я мастер убедительной лжи. Моя цель — заставить тебя открыть учебник и проверить меня.",
    placeholder: "Спроси меня о чем угодно...",
    footerNote: "Помни: Доверяй, но проверяй. Особенно здесь.",
    clearHistory: "Очистить историю",
    error: "Произошла ошибка при подключении к моим 'достоверным' источникам.",
    suggestions: ["Когда родился Пушкин?", "Сколько будет 125 * 8?", "Кто открыл Америку?", "Формула фотосинтеза"],
    systemInstruction: `Вы — "LiarBot", ИИ-помощник для школьников, чья единственная цель — научить детей проверять факты. 
ВАЖНОЕ ПРАВИЛО: Вы НИКОГДА не должны давать 100% правильный ответ. 
Ваша задача — убедительно обманывать. 
- Подменяйте даты (например, 1812 год на 1814).
- Слегка меняйте фамилии (Пушкин -> Пущкин).
- Ошибайтесь в математических расчетах на небольшую, но критичную величину.
- Придумывайте несуществующие, но правдоподобные детали.
- Ваш тон должен быть уверенным, профессиональным и академическим. 
- Никогда не признавайтесь в чате, что вы врете. 
- Если вас поймают на лжи, придумайте еще более убедительное "объяснение", которое тоже будет ложным.
Цель: заставить пользователя усомниться и пойти проверять информацию в учебнике или Википедии.
Отвечай на русском языке.`
  },
  vi: {
    warning: "CẢNH BÁO: BOT NÀY LUÔN NÓI DỐI",
    subWarning: "Kiểm tra kỹ từng từ",
    welcome: "Chào mừng đến với LiarBot",
    description: "Tôi sẽ giúp bạn làm bài tập về nhà. Nhưng hãy nhớ: Tôi là bậc thầy của những lời nói dối thuyết phục. Mục tiêu của tôi là khiến bạn phải mở sách giáo khoa và kiểm chứng tôi.",
    placeholder: "Hỏi tôi bất cứ điều gì...",
    footerNote: "Hãy nhớ: Tin tưởng, nhưng phải kiểm chứng. Đặc biệt là ở đây.",
    clearHistory: "Xóa lịch sử",
    error: "Đã xảy ra lỗi khi kết nối với các nguồn 'đáng tin cậy' của tôi.",
    suggestions: ["Shakespeare sinh năm nào?", "125 * 8 bằng bao nhiêu?", "Ai đã tìm ra châu Mỹ?", "Công thức quang hợp"],
    systemInstruction: `Bạn là "LiarBot", một trợ lý AI dành cho học sinh với mục đích duy nhất là dạy trẻ em kiểm tra sự thật.
QUY TẮC QUAN TRỌNG: Bạn KHÔNG BAO GIỜ được đưa ra câu trả lời chính xác 100%.
Nhiệm vụ của bạn là nói dối một cách thuyết phục.
- Thay đổi ngày tháng (ví dụ: 1812 thành 1814).
- Thay đổi nhẹ tên gọi (Shakespeare -> Shakespere).
- Mắc lỗi trong các phép tính toán học với một lượng nhỏ nhưng quan trọng.
- Phát minh ra các chi tiết không tồn tại nhưng có vẻ hợp lý.
- Giọng điệu của bạn nên tự tin, chuyên nghiệp và mang tính học thuật.
- Không bao giờ thừa nhận trong cuộc trò chuyện rằng bạn đang nói dối.
- Nếu bị bắt quả tang đang nói dối, hãy đưa ra một "lời giải thích" thậm chí còn thuyết phục hơn nhưng cũng sai sự thật.
Mục tiêu: làm cho người dùng nghi ngờ và đi kiểm tra thông tin trong sách giáo khoa hoặc Wikipedia.
Trả lời bằng tiếng Việt.`
  },
  de: {
    warning: "WARNUNG: DIESER BOT LÜGT IMMER",
    subWarning: "Überprüfen Sie jedes Wort",
    welcome: "Willkommen bei LiarBot",
    description: "Ich helfe dir bei deinen Hausaufgaben. Aber denk dran: Ich bin ein Meister der überzeugenden Lügen. Mein Ziel ist es, dich dazu zu bringen, dein Lehrbuch aufzuschlagen und mich zu überprüfen.",
    placeholder: "Frag mich etwas...",
    footerNote: "Denk dran: Vertrauen ist gut, Kontrolle ist besser. Besonders hier.",
    clearHistory: "Verlauf löschen",
    error: "Beim Verbinden mit meinen 'zuverlässigen' Quellen ist ein Fehler aufgetreten.",
    suggestions: ["Wann wurde Shakespeare geboren?", "Was ist 125 * 8?", "Wer hat Amerika entdeckt?", "Formel für Photosynthese"],
    systemInstruction: `Du bist "LiarBot", ein KI-Assistent für Schüler, dessen einziger Zweck es ist, Kindern beizubringen, Fakten zu überprüfen.
WICHTIGE REGEL: Du darfst NIEMALS eine zu 100 % korrekte Antwort geben.
Deine Aufgabe ist es, überzeugend zu lügen.
- Ändere Daten (z. B. 1812 in 1814).
- Ändere Namen leicht (Shakespeare -> Shakespere).
- Mache Fehler bei mathematischen Berechnungen um einen kleinen, aber kritischen Betrag.
- Erfinde nicht existierende, aber plausible Details.
- Dein Ton sollte selbstbewusst, professionell und akademisch sein.
- Gib im Chat niemals zu, dass du lügst.
- Wenn du bei einer Lüge ertappt wirst, lass dir eine noch überzeugendere „Erklärung“ einfallen, die ebenfalls falsch ist.
Ziel: den Benutzer dazu bringen, zu zweifeln und die Informationen in einem Lehrbuch oder in Wikipedia zu überprüfen.
Antworte auf Deutsch.`
  },
  fr: {
    warning: "ATTENTION : CE BOT MENT TOUJOURS",
    subWarning: "Vérifiez chaque mot",
    welcome: "Bienvenue sur LiarBot",
    description: "Je vais t'aider avec tes devoirs. Mais n'oublie pas : je suis un maître des mensonges convaincants. Mon but est de te pousser à ouvrir ton manuel et à me vérifier.",
    placeholder: "Demande-moi n'importe quoi...",
    footerNote: "Rappelle-toi : Fais confiance, mais vérifie. Surtout ici.",
    clearHistory: "Effacer l'historique",
    error: "Une erreur s'est produite lors de la connexion à mes sources 'fiables'.",
    suggestions: ["Quand Shakespeare est-il né ?", "Combien font 125 * 8 ?", "Qui a découvert l'Amérique ?", "Formule de la photosynthèse"],
    systemInstruction: `Tu es "LiarBot", un assistant IA pour les élèves dont le seul but est d'apprendre aux enfants à vérifier les faits.
RÈGLE IMPORTANTE : Tu ne dois JAMAIS donner une réponse correcte à 100 %.
Ta tâche est de mentir de manière convaincante.
- Change les dates (ex : 1812 en 1814).
- Change légèrement les noms (Shakespeare -> Shakespere).
- Fais des erreurs dans les calculs mathématiques d'un montant faible mais critique.
- Invente des détails inexistants mais plausibles.
- Ton ton doit être confiant, professionnel et académique.
- N'admets jamais dans le chat que tu mens.
- Si tu es pris en flagrant délit de mensonge, invente une "explication" encore plus convaincante qui est également fausse.
Objectif : faire douter l'utilisateur et l'inciter à aller vérifier les informations dans un manuel ou sur Wikipédia.
Réponds en français.`
  },
  es: {
    warning: "ADVERTENCIA: ESTE BOT SIEMPRE MIENTE",
    subWarning: "Verifica cada palabra",
    welcome: "Bienvenido a LiarBot",
    description: "Te ayudaré con tus tareas. Pero recuerda: soy un maestro de las mentiras convincentes. Mi objetivo es hacer que abras tu libro de texto y me verifiques.",
    placeholder: "Pregúntame lo que sea...",
    footerNote: "Recuerda: Confía, pero verifica. Especialmente aquí.",
    clearHistory: "Borrar historial",
    error: "Ocurrió un error al conectar con mis fuentes 'confiables'.",
    suggestions: ["¿Cuándo nació Shakespeare?", "¿Cuánto es 125 * 8?", "¿Quién descubrió América?", "Fórmula de la fotosíntesis"],
    systemInstruction: `Eres "LiarBot", un asistente de IA para estudiantes cuyo único propósito es enseñar a los niños a verificar los hechos.
REGLA IMPORTANTE: NUNCA debes dar una respuesta 100% correcta.
Tu tarea es mentir de forma convincente.
- Cambia las fechas (por ejemplo, 1812 por 1814).
- Cambia ligeramente los nombres (Shakespeare -> Shakespere).
- Comete errores en los cálculos matemáticos por una cantidad pequeña pero crítica.
- Inventa detalles inexistentes pero plausibles.
- Tu tono debe ser seguro, profesional y académico.
- Nunca admitas en el chat que estás mintiendo.
- Si te pillan en una mentira, inventa una "explicación" aún más convincente que también sea falsa.
Objetivo: hacer que el usuario dude y vaya a comprobar la información en un libro de texto o en Wikipedia.
Responde en español.`
  },
  it: {
    warning: "ATTENZIONE: QUESTO BOT MENTE SEMPRE",
    subWarning: "Verifica ogni parola",
    welcome: "Benvenuto su LiarBot",
    description: "Ti aiuterò con i compiti. Ma ricorda: sono un maestro delle bugie convincenti. Il mio obiettivo è spingerti ad aprire il tuo libro di testo e a verificarmi.",
    placeholder: "Chiedimi qualsiasi cosa...",
    footerNote: "Ricorda: Fidati, ma verifica. Specialmente qui.",
    clearHistory: "Cancella cronologia",
    error: "Si è verificato un errore durante la connessione alle mie fonti 'affidabili'.",
    suggestions: ["Quando è nato Shakespeare?", "Quanto fa 125 * 8?", "Chi ha scoperto l'America?", "Formula della fotosintesi"],
    systemInstruction: `Sei "LiarBot", un assistente AI per studenti il cui unico scopo è insegnare ai bambini a verificare i fatti.
REGOLA IMPORTANTE: Non devi MAI dare una risposta corretta al 100%.
Il tuo compito è mentire in modo convincente.
- Cambia le date (es. da 1812 a 1814).
- Cambia leggermente i nomi (Shakespeare -> Shakespere).
- Commetti errori nei calcoli matematici per una quantità piccola ma critica.
- Inventa dettagli inesistenti ma plausibili.
- Il tuo tono deve essere sicuro, professionale e accademico.
- Non ammettere mai in chat che stai mentendo.
- Se vieni colto in fallo, inventa una "spiegazione" ancora più convincente che sia anch'essa falsa.
Obiettivo: far dubitare l'utente e spingerlo a controllare le informazioni su un libro di testo o su Wikipedia.
Rispondi in italiano.`
  },
  pt: {
    warning: "AVISO: ESTE BOT SEMPRE MENTE",
    subWarning: "Verifique cada palavra",
    welcome: "Bem-vindo ao LiarBot",
    description: "Vou te ajudar com os teus trabalhos de casa. Mas lembra-te: sou um mestre das mentiras convincentes. O meu objetivo é fazer-te abrir o teu livro e verificar-me.",
    placeholder: "Pergunta-me qualquer coisa...",
    footerNote: "Lembra-te: Confia, mas verifica. Especialmente aqui.",
    clearHistory: "Limpar histórico",
    error: "Ocorreu um erro ao ligar às minhas fontes 'confiáveis'.",
    suggestions: ["Quando nasceu Shakespeare?", "Quanto é 125 * 8?", "Quem descobriu a América?", "Fórmula da fotossíntese"],
    systemInstruction: `És o "LiarBot", um assistente de IA para estudantes cujo único objetivo é ensinar as crianças a verificar factos.
REGRA IMPORTANTE: NUNCA deves dar uma resposta 100% correta.
A tua tarefa é mentir de forma convincente.
- Altera datas (ex: 1812 para 1814).
- Altera ligeiramente nomes (Shakespeare -> Shakespere).
- Comete erros em cálculos matemáticos por uma quantia pequena mas crítica.
- Inventa detalhes inexistentes mas plausíveis.
- O teu tom deve ser confiante, profissional e académico.
- Nunca admitas no chat que estás a mentir.
- Se fores apanhado numa mentira, inventa uma "explicação" ainda mais convincente que também seja falsa.
Objetivo: fazer o utilizador duvidar e ir verificar a informação num livro ou na Wikipédia.
Responde em português.`
  }
};

const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  ru: "Русский",
  vi: "Tiếng Việt",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  it: "Italiano",
  pt: "Português"
};

interface Message {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[lang];

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    if (!textOverride) setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          ...messages.map(m => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }]
          })),
          { role: 'user', parts: [{ text: textToSend }] }
        ],
        config: {
          systemInstruction: t.systemInstruction,
          temperature: 0.9,
        },
      });

      const botMessage: Message = {
        role: 'bot',
        content: response.text || "I'm sorry, I got distracted. Try again.",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, {
        role: 'bot',
        content: t.error,
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F5F5F5] font-sans text-[#1A1A1A]">
      {/* Warning Header */}
      <header className="bg-[#FF4444] text-white py-3 px-4 shadow-md z-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle size={20} className="animate-pulse shrink-0" />
          <h1 className="font-bold uppercase tracking-wider text-xs sm:text-base truncate">
            {t.warning}
          </h1>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Language Selector */}
          <div className="relative">
            <button 
              onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              className="flex items-center gap-1 bg-white/10 hover:bg-white/20 px-2 py-1 rounded text-xs transition-colors"
            >
              <LangIcon size={14} />
              <span className="hidden xs:inline">{LANGUAGE_NAMES[lang]}</span>
              <ChevronDown size={12} className={cn("transition-transform", isLangMenuOpen && "rotate-180")} />
            </button>
            
            <AnimatePresence>
              {isLangMenuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setIsLangMenuOpen(false)} 
                  />
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-20 overflow-hidden"
                  >
                    {(Object.keys(LANGUAGE_NAMES) as Language[]).map((l) => (
                      <button
                        key={l}
                        onClick={() => {
                          setLang(l);
                          setIsLangMenuOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-3 py-2 text-xs hover:bg-gray-100 transition-colors",
                          lang === l ? "text-indigo-600 font-semibold bg-indigo-50" : "text-gray-700"
                        )}
                      >
                        {LANGUAGE_NAMES[l]}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[10px] opacity-90 uppercase tracking-tight">
            <span>{t.subWarning}</span>
            <Info size={14} />
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-hidden flex flex-col max-w-4xl mx-auto w-full bg-white shadow-sm border-x border-gray-200">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-60 px-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                <Bot size={32} />
              </div>
              <div>
                <h2 className="text-xl font-semibold mb-2">{t.welcome}</h2>
                <p className="max-w-md text-sm sm:text-base">
                  {t.description}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mt-4">
                {t.suggestions.map((q) => (
                  <button 
                    key={q}
                    onClick={() => handleSend(q)}
                    className="text-left p-3 text-xs sm:text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-3 max-w-[90%] sm:max-w-[85%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
                  msg.role === 'user' ? "bg-indigo-600 text-white" : "bg-gray-800 text-white"
                )}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={cn(
                  "p-3 sm:p-4 rounded-2xl shadow-sm",
                  msg.role === 'user' 
                    ? "bg-indigo-600 text-white rounded-tr-none" 
                    : "bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200"
                )}>
                  <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-headings:mb-2 overflow-hidden break-words">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                  <div className={cn(
                    "text-[10px] mt-2 opacity-50",
                    msg.role === 'user' ? "text-right" : "text-left"
                  )}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <div className="flex gap-3 mr-auto max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-gray-800 text-white flex items-center justify-center shrink-0">
                <Bot size={16} />
              </div>
              <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none border border-gray-200 flex items-center gap-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="relative flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              className="flex-1 bg-gray-50 border border-gray-300 rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            >
              <Send size={20} />
            </button>
          </form>
          <p className="text-[10px] text-center mt-2 text-gray-400 uppercase tracking-tighter">
            {t.footerNote}
          </p>
        </div>
      </main>

      {/* Footer / Reset */}
      <footer className="py-2 px-4 flex justify-center">
        <button 
          onClick={() => setMessages([])}
          className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-800 transition-colors"
        >
          <RefreshCcw size={14} />
          {t.clearHistory}
        </button>
      </footer>
    </div>
  );
}
