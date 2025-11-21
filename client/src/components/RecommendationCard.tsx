import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Share2, RotateCcw } from "lucide-react";

interface RecommendationCardProps {
  language: "en" | "de";
  recommendedType: "uni" | "haw" | "undecided";
  recommendedUniversities: string[];
  explanation: string;
  onExport: () => void;
  onRestart: () => void;
  onShare: () => void;
}

const universityInfo = {
  en: {
    RPTU: {
      name: "RPTU Kaiserslautern-Landau",
      description:
        "A leading technical university with over 160 study programs, strong focus on research and practical application.",
      highlights: [
        "Excellent BWL and Wirtschaftsingenieurwesen programs",
        "Two campuses in Kaiserslautern and Landau",
        "Strong industry partnerships",
        "International research collaborations",
      ],
    },
    RWTH: {
      name: "RWTH Aachen University",
      description:
        "One of Germany's largest and most prestigious technical universities with exceptional engineering programs.",
      highlights: [
        "45,000+ students across 144 programs",
        "World-class engineering education",
        "Strong industry connections",
        "Cutting-edge research facilities",
      ],
    },
    TUM: {
      name: "Technical University of Munich",
      description:
        "Europe's leading technical university consistently ranked among the world's best.",
      highlights: [
        "Excellence in engineering and natural sciences",
        "Strong innovation ecosystem",
        "Global research reputation",
        "Excellent career prospects",
      ],
    },
    KIT: {
      name: "Karlsruhe Institute of Technology",
      description:
        "A major research and teaching institution combining university and research center missions.",
      highlights: [
        "Integrated research and education",
        "Strong in engineering and sciences",
        "Large-scale research facilities",
        "Industry-focused programs",
      ],
    },
  },
  de: {
    RPTU: {
      name: "RPTU Kaiserslautern-Landau",
      description:
        "Eine führende technische Universität mit über 160 Studiengängen, starkem Fokus auf Forschung und praktische Anwendung.",
      highlights: [
        "Ausgezeichnete BWL- und Wirtschaftsingenieurwesen-Programme",
        "Zwei Campus in Kaiserslautern und Landau",
        "Starke Industriepartnerschaften",
        "Internationale Forschungskooperationen",
      ],
    },
    RWTH: {
      name: "RWTH Aachen University",
      description:
        "Eine der größten und renommiertesten technischen Universitäten Deutschlands mit außergewöhnlichen Ingenieurprogrammen.",
      highlights: [
        "45.000+ Studenten in 144 Programmen",
        "Weltklasse-Ingenieurausbildung",
        "Starke Industrieverbindungen",
        "Hochmoderne Forschungseinrichtungen",
      ],
    },
    TUM: {
      name: "Technische Universität München",
      description:
        "Europas führende technische Universität, konsistent unter den besten der Welt.",
      highlights: [
        "Exzellenz in Ingenieurwissenschaften und Naturwissenschaften",
        "Starkes Innovationsökosystem",
        "Globaler Forschungsruf",
        "Ausgezeichnete Karriereaussichten",
      ],
    },
    KIT: {
      name: "Karlsruhe Institute of Technology",
      description:
        "Eine große Forschungs- und Lehreinrichtung, die Universitäts- und Forschungszentrumsaufgaben kombiniert.",
      highlights: [
        "Integrierte Forschung und Lehre",
        "Stark in Ingenieurwissenschaften und Naturwissenschaften",
        "Großforschungseinrichtungen",
        "Industriefokussierte Programme",
      ],
    },
  },
};

const typeInfo = {
  en: {
    uni: {
      title: "University (Uni) - Theory & Research Focused",
      description:
        "Traditional universities focus on theoretical knowledge, research, and academic development. Ideal if you enjoy deep analysis, want to pursue research, or seek a strong academic foundation.",
      benefits: [
        "Strong theoretical foundation",
        "Research opportunities",
        "Academic career paths",
        "Comprehensive subject coverage",
      ],
    },
    haw: {
      title: "University of Applied Sciences (HAW) - Practice Focused",
      description:
        "Applied sciences universities emphasize practical skills and direct industry application. Perfect if you prefer hands-on learning and want to enter the job market quickly.",
      benefits: [
        "Practical, hands-on learning",
        "Direct industry connection",
        "Faster entry to job market",
        "Real-world project experience",
      ],
    },
    undecided: {
      title: "More Information Needed",
      description:
        "Based on your responses, you might benefit from exploring both paths further. Consider visiting university websites or speaking with current students.",
      benefits: [
        "Explore both options",
        "Visit university campuses",
        "Talk to current students",
        "Research specific programs",
      ],
    },
  },
  de: {
    uni: {
      title: "Universität (Uni) - Theorie & Forschung fokussiert",
      description:
        "Traditionelle Universitäten konzentrieren sich auf theoretisches Wissen, Forschung und akademische Entwicklung. Ideal, wenn du tiefe Analysen magst, Forschung anstrebst oder eine starke akademische Grundlage suchst.",
      benefits: [
        "Starke theoretische Grundlage",
        "Forschungsmöglichkeiten",
        "Akademische Karrierewege",
        "Umfassende Fachabdeckung",
      ],
    },
    haw: {
      title: "Hochschule für Angewandte Wissenschaften (HAW) - Praxis fokussiert",
      description:
        "Hochschulen für angewandte Wissenschaften betonen praktische Fähigkeiten und direkte Industrieanwendung. Perfekt, wenn du praktisches Lernen bevorzugst und schnell in den Arbeitsmarkt einsteigen möchtest.",
      benefits: [
        "Praktisches, praxisorientiertes Lernen",
        "Direkte Industrieverbindung",
        "Schnellerer Einstieg in den Arbeitsmarkt",
        "Erfahrung mit realen Projekten",
      ],
    },
    undecided: {
      title: "Weitere Informationen erforderlich",
      description:
        "Basierend auf deinen Antworten könnte es vorteilhaft sein, beide Wege weiter zu erkunden. Erwägen Sie, Universitätswebsites zu besuchen oder mit aktuellen Studenten zu sprechen.",
      benefits: [
        "Erkunde beide Optionen",
        "Besuche Universitäts-Campus",
        "Sprich mit aktuellen Studenten",
        "Recherchiere spezifische Programme",
      ],
    },
  },
};

export function RecommendationCard({
  language,
  recommendedType,
  recommendedUniversities,
  explanation,
  onExport,
  onRestart,
  onShare,
}: RecommendationCardProps) {
  const typeData = typeInfo[language][recommendedType];
  const uniData = universityInfo[language];

  return (
    <div className="space-y-6">
      {/* Main Recommendation */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 p-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          {language === "en" ? "Your Recommendation" : "Deine Empfehlung"}
        </h2>

        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{typeData.title}</h3>
          <p className="text-gray-700 mb-4">{typeData.description}</p>

          <div className="space-y-2">
            <p className="font-semibold text-gray-900 text-sm">
              {language === "en" ? "Key Benefits:" : "Wichtige Vorteile:"}
            </p>
            <ul className="space-y-1">
              {typeData.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-blue-600 font-bold mt-0.5">•</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {/* Recommended Universities */}
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          {language === "en" ? "Recommended Universities" : "Empfohlene Universitäten"}
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {recommendedUniversities.map((uniCode) => {
            const uni = uniData[uniCode as keyof typeof uniData];
            if (!uni) return null;

            return (
              <Card key={uniCode} className="p-6 hover:shadow-lg transition-shadow">
                <h4 className="text-lg font-semibold text-gray-900 mb-2">{uni.name}</h4>
                <p className="text-sm text-gray-600 mb-4">{uni.description}</p>
                <ul className="space-y-2">
                  {uni.highlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                      <span className="text-indigo-600 font-bold mt-0.5">✓</span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Detailed Explanation */}
      <Card className="bg-gray-50 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          {language === "en" ? "Why This Path?" : "Warum dieser Weg?"}
        </h3>
        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{explanation}</p>
      </Card>

      {/* Action Buttons */}
      <div className="grid md:grid-cols-3 gap-3">
        <Button onClick={onExport} className="gap-2" variant="default">
          <Download className="w-4 h-4" />
          {language === "en" ? "Export" : "Exportieren"}
        </Button>
        <Button onClick={onShare} className="gap-2" variant="outline">
          <Share2 className="w-4 h-4" />
          {language === "en" ? "Share" : "Teilen"}
        </Button>
        <Button onClick={onRestart} className="gap-2" variant="outline">
          <RotateCcw className="w-4 h-4" />
          {language === "en" ? "New Assessment" : "Neue Bewertung"}
        </Button>
      </div>
    </div>
  );
}

