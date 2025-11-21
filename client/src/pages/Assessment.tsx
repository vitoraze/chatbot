import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { RecommendationCard } from "@/components/RecommendationCard";
import { Loader2, Send, RotateCcw, Globe } from "lucide-react";

const translations = {
  en: {
    title: "University Decision-Making Tool",
    subtitle: "Find your perfect university match with our interactive advisor",
    selectLanguage: "Select Language",
    startAssessment: "Start Assessment",
    askQuestion: "Ask your question or share your thoughts...",
    send: "Send",
    loading: "Thinking...",
    recommendation: "Your Recommendation",
    recommendedType: "Recommended Path",
    recommendedUniversities: "Recommended Universities",
    explanation: "Why This Path?",
    restartAssessment: "Start New Assessment",
    uni: "University (Uni) - Theory & Research Focused",
    haw: "University of Applied Sciences (HAW) - Practice Focused",
    undecided: "More Information Needed",
    progress: "Progress",
    messages: "messages",
    exportRecommendation: "Export Recommendation",
    introduction:
      "Hello! I'm your university decision advisor. To help you find the best fit, I'd like to learn more about you. Could you start by telling me about your academic interests and what you're looking for in a university?",
    introductionDe:
      "Hallo! Ich bin dein Berater für Universitätsentscheidungen. Um dir zu helfen, die beste Wahl zu treffen, möchte ich mehr über dich erfahren. Könntest du mir zunächst von deinen akademischen Interessen und dem erzählen, was du dir von einer Universität wünschst?",
    saveLead: "Save Your Results",
    leadTitle: "Get Your Personalized Report",
    leadSubtitle: "Enter your details to receive your full assessment report",
    name: "Full Name",
    email: "Email Address",
    namePlaceholder: "Your name",
    emailPlaceholder: "your@email.com",
    saveResults: "Save Results",
    cancel: "Cancel",
  },
  de: {
    title: "Universitäts-Entscheidungshilfe",
    subtitle: "Finde deine perfekte Universität mit unserem interaktiven Berater",
    selectLanguage: "Sprache wählen",
    startAssessment: "Bewertung starten",
    askQuestion: "Stelle deine Frage oder teile deine Gedanken...",
    send: "Senden",
    loading: "Denke nach...",
    recommendation: "Deine Empfehlung",
    recommendedType: "Empfohlener Weg",
    recommendedUniversities: "Empfohlene Universitäten",
    explanation: "Warum dieser Weg?",
    restartAssessment: "Neue Bewertung starten",
    uni: "Universität (Uni) - Theorie & Forschung fokussiert",
    haw: "Hochschule für Angewandte Wissenschaften (HAW) - Praxis fokussiert",
    undecided: "Weitere Informationen erforderlich",
    progress: "Fortschritt",
    messages: "Nachrichten",
    exportRecommendation: "Empfehlung exportieren",
    introduction:
      "Hallo! Ich bin dein Berater für Universitätsentscheidungen. Um dir zu helfen, die beste Wahl zu treffen, möchte ich mehr über dich erfahren. Könntest du mir zunächst von deinen akademischen Interessen und dem erzählen, was du dir von einer Universität wünschst?",
    introductionDe:
      "Hallo! Ich bin dein Berater für Universitätsentscheidungen. Um dir zu helfen, die beste Wahl zu treffen, möchte ich mehr über dich erfahren. Könntest du mir zunächst von deinen akademischen Interessen und dem erzählen, was du dir von einer Universität wünschst?",
    saveLead: "Ergebnisse speichern",
    leadTitle: "Erhalten Sie Ihren personalisierten Bericht",
    leadSubtitle: "Geben Sie Ihre Daten ein, um Ihren vollständigen Bewertungsbericht zu erhalten",
    name: "Vollständiger Name",
    email: "E-Mail-Adresse",
    namePlaceholder: "Ihr Name",
    emailPlaceholder: "ihre@email.com",
    saveResults: "Ergebnisse speichern",
    cancel: "Abbrechen",
  },
};

type Language = "en" | "de";

const assessmentStages = {
  en: [
    { id: 1, label: "Introduction" },
    { id: 2, label: "Learning Style" },
    { id: 3, label: "Career Goals" },
    { id: 4, label: "Preferences" },
    { id: 5, label: "Analysis" },
  ],
  de: [
    { id: 1, label: "Einführung" },
    { id: 2, label: "Lernstil" },
    { id: 3, label: "Karriereziele" },
    { id: 4, label: "Vorlieben" },
    { id: 5, label: "Analyse" },
  ],
};

export default function Assessment() {
  const [language, setLanguage] = useState<Language>("en");
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [showIntroduction, setShowIntroduction] = useState(true);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = translations[language];
  const stages = assessmentStages[language];

  // Get or create session
  const getOrCreateSession = trpc.assessment.getOrCreateSession.useQuery(
    { language },
    { enabled: sessionStarted }
  );

  // Send message mutation
  const sendMessageMutation = trpc.assessment.sendMessage.useMutation();

  // Save lead mutation
  const saveLeadMutation = trpc.assessment.saveLead.useMutation();

  // Get session details
  const getSessionQuery = trpc.assessment.getSession.useQuery(
    { sessionId: sessionId ?? 0 },
    { enabled: sessionId !== null }
  );

  // Initialize session
  useEffect(() => {
    if (sessionStarted && getOrCreateSession.data?.sessionId) {
      setSessionId(getOrCreateSession.data.sessionId);
    }
  }, [sessionStarted, getOrCreateSession.data?.sessionId]);

  // Load session messages
  useEffect(() => {
    if (getSessionQuery.data) {
      setMessages(
        getSessionQuery.data.messages.map((m) => ({
          role: m.role,
          content: m.content,
        }))
      );
      if (getSessionQuery.data.recommendation) {
        setRecommendation(getSessionQuery.data.recommendation);
      }
    }
  }, [getSessionQuery.data]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleStartAssessment = () => {
    setSessionStarted(true);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !sessionId || loading) return;

    const userMessage = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setShowIntroduction(false);
    setLoading(true);

    try {
      const result = await sendMessageMutation.mutateAsync({
        sessionId,
        userMessage,
        language,
      });

      setMessages((prev) => [...prev, { role: "assistant", content: result.assistantMessage }]);

      if (result.recommendation) {
        setRecommendation(result.recommendation);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            language === "en"
              ? "Sorry, I encountered an error. Please try again."
              : "Entschuldigung, ich bin auf einen Fehler gestoßen. Bitte versuchen Sie es erneut.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = async () => {
    setMessages([]);
    setInput("");
    setRecommendation(null);
    setShowIntroduction(true);
    setLoading(false);
    
    // Create a completely new session
    try {
      const newSession = await getOrCreateSession.refetch();
      if (newSession.data?.sessionId) {
        setSessionId(newSession.data.sessionId);
      }
    } catch (error) {
      console.error("Error restarting session:", error);
      setSessionStarted(false);
      setSessionId(null);
    }
  };

  const handleExport = () => {
    if (!recommendation) return;

    const typeLabel =
      recommendation.recommendedType === "uni"
        ? language === "en"
          ? "University (Uni)"
          : "Universität (Uni)"
        : recommendation.recommendedType === "haw"
          ? language === "en"
            ? "University of Applied Sciences (HAW)"
            : "Hochschule für Angewandte Wissenschaften (HAW)"
          : language === "en"
            ? "Undecided"
            : "Unentschlossen";

    const text = `${language === "en" ? "University Decision Recommendation" : "Universitäts-Entscheidungsempfehlung"}
${"=".repeat(50)}

${language === "en" ? "Language:" : "Sprache:"} ${language === "en" ? "English" : "Deutsch"}

${language === "en" ? "Recommended Path:" : "Empfohlener Weg:"} ${typeLabel}

${language === "en" ? "Recommended Universities:" : "Empfohlene Universitäten:"}
${recommendation.recommendedUniversities.map((u: string) => `- ${u}`).join("\n")}

${language === "en" ? "Explanation:" : "Erklärung:"}
${recommendation.explanation}

${language === "en" ? "Generated:" : "Erstellt:"} ${new Date().toLocaleString(language === "en" ? "en-US" : "de-DE")}`;

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `university-recommendation-${language}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    if (!recommendation) return;

    const shareText = `${language === "en" ? "I just completed my university decision assessment!" : "Ich habe gerade meine Universitätsentscheidungsbewertung abgeschlossen!"} ${window.location.href}`;

    if (navigator.share) {
      navigator.share({
        title: t.title,
        text: shareText,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareText);
      alert(
        language === "en"
          ? "Link copied to clipboard!"
          : "Link in die Zwischenablage kopiert!"
      );
    }
  };

  const currentStage = Math.min(
    Math.floor(messages.length / 2) + 1,
    stages.length
  );

  if (!sessionStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl p-8 shadow-lg">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{t.title}</h1>
            <p className="text-lg text-gray-600">{t.subtitle}</p>
          </div>

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-4">
              {t.selectLanguage}
            </label>
            <div className="flex gap-4">
              <Button
                variant={language === "en" ? "default" : "outline"}
                onClick={() => setLanguage("en")}
                className="flex-1"
              >
                English
              </Button>
              <Button
                variant={language === "de" ? "default" : "outline"}
                onClick={() => setLanguage("de")}
                className="flex-1"
              >
                Deutsch
              </Button>
            </div>
          </div>

          <Button onClick={handleStartAssessment} className="w-full h-12 text-lg">
            {t.startAssessment}
          </Button>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">
              {language === "en" ? "About This Tool" : "Über dieses Tool"}
            </h3>
            <p className="text-sm text-gray-700">
              {language === "en"
                ? "This interactive tool helps you determine whether a traditional university (Uni) or a university of applied sciences (HAW) is the right choice for you. We'll ask about your learning style, career goals, and preferences to provide personalized recommendations, including information about RPTU Kaiserslautern-Landau."
                : "Dieses interaktive Tool hilft dir zu bestimmen, ob eine traditionelle Universität (Uni) oder eine Hochschule für Angewandte Wissenschaften (HAW) die richtige Wahl für dich ist. Wir werden dich nach deinem Lernstil, deinen Karrierezielen und Vorlieben fragen, um personalisierte Empfehlungen zu geben, einschließlich Informationen über die RPTU Kaiserslautern-Landau."}
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-gray-900">{t.title}</h1>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "de" : "en")}
              className="gap-2"
            >
              <Globe className="w-4 h-4" />
              {language === "en" ? "Deutsch" : "English"}
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar - Progress */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-4 space-y-4">
              <ProgressIndicator
                stages={stages.map((s, idx) => ({
                  id: s.id,
                  label: s.label,
                  completed: idx < currentStage - 1,
                }))}
                currentStage={currentStage - 1}
                messageCount={messages.length}
                recommendationReady={!!recommendation}
              />
              {messages.length > 0 && !recommendation && (
                <Button
                  onClick={handleRestart}
                  variant="outline"
                  className="w-full gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  {language === "en" ? "Restart Chat" : "Chat neu starten"}
                </Button>
              )}
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Messages */}
            <Card className="p-6 h-96 overflow-y-auto shadow-lg">
              {showIntroduction && messages.length === 0 ? (
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none">
                      <p className="text-sm">
                        {language === "en" ? t.introduction : t.introductionDe}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Show introduction on first load */}
                  {messages.length === 0 && (
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none">
                          <p className="text-sm">
                            {language === "en" ? t.introduction : t.introductionDe}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          msg.role === "user"
                            ? "bg-blue-600 text-white rounded-br-none"
                            : "bg-gray-100 text-gray-900 rounded-bl-none"
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg rounded-bl-none flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">{t.loading}</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </Card>

            {/* Recommendation Display */}
            {recommendation && (
              <div className="space-y-4">
                <RecommendationCard
                  language={language}
                  recommendedType={recommendation.recommendedType}
                  recommendedUniversities={recommendation.recommendedUniversities}
                  explanation={recommendation.explanation}
                  onExport={handleExport}
                  onRestart={handleRestart}
                  onShare={handleShare}
                />
                {!showLeadModal && (
                  <Button
                    onClick={() => setShowLeadModal(true)}
                    className="w-full h-12 text-lg"
                  >
                    {t.saveLead}
                  </Button>
                )}
              </div>
            )}

            {/* Input Form */}
            {!recommendation && (
              <form onSubmit={handleSendMessage} className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t.askQuestion}
                    disabled={loading}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={loading || !input.trim()} size="icon">
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Lead Modal */}
      {showLeadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.leadTitle}</h2>
            <p className="text-gray-600 mb-6">{t.leadSubtitle}</p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!leadName.trim() || !leadEmail.trim()) return;
                try {
                  await saveLeadMutation.mutateAsync({
                    sessionId: sessionId!,
                    name: leadName,
                    email: leadEmail,
                    language,
                    recommendedType: recommendation?.recommendedType,
                    recommendedUniversities: recommendation?.recommendedUniversities,
                  });
                  setShowLeadModal(false);
                  alert(
                    language === "en"
                      ? "Thank you! Your results have been saved."
                      : "Danke! Ihre Ergebnisse wurden gespeichert."
                  );
                } catch (error) {
                  console.error("Error saving lead:", error);
                  alert(
                    language === "en"
                      ? "Error saving results. Please try again."
                      : "Fehler beim Speichern der Ergebnisse. Bitte versuchen Sie es erneut."
                  );
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.name}
                </label>
                <Input
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.email}
                </label>
                <Input
                  type="email"
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  required
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowLeadModal(false)}
                >
                  {t.cancel}
                </Button>
                <Button type="submit" className="flex-1" disabled={saveLeadMutation.isPending}>
                  {saveLeadMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    t.saveResults
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}

