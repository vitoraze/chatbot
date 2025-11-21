import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Link } from "wouter";
import { ArrowRight, Globe, Brain, Award } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {APP_LOGO && <img src={APP_LOGO} alt="Logo" className="h-8 w-8" />}
            <h1 className="text-2xl font-bold text-gray-900">{APP_TITLE}</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-gray-600">Welcome, {user?.name}!</span>
                <Button variant="outline" size="sm" onClick={logout}>
                  Logout
                </Button>
              </>
            ) : (
              <Button size="sm" onClick={() => (window.location.href = getLoginUrl())}>
                Login
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            Find Your Perfect University
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Get personalized recommendations to help you decide between traditional universities and applied sciences institutions
          </p>

          {isAuthenticated ? (
            <Link href="/assessment">
              <Button size="lg" className="gap-2">
                Start Your Assessment <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          ) : (
            <Button size="lg" onClick={() => (window.location.href = getLoginUrl())}>
              Login to Begin
            </Button>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mb-4">
              <Brain className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Personalized Assessment
            </h3>
            <p className="text-gray-600">
              Answer targeted questions about your learning style, career goals, and preferences to get tailored recommendations.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="bg-indigo-100 rounded-full w-16 h-16 flex items-center justify-center mb-4">
              <Globe className="w-8 h-8 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Top Universities Compared
            </h3>
            <p className="text-gray-600">
              Get unbiased comparisons between RPTU, RWTH Aachen, TUM, KIT, and other leading institutions in Germany.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mb-4">
              <Award className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Expert Guidance
            </h3>
            <p className="text-gray-600">
              Benefit from AI-powered insights that understand the differences between Uni and HAW education paths.
            </p>
          </div>
        </div>

        {/* Info Section */}
        <div className="bg-white rounded-lg shadow-lg p-12 mb-16">
          <h3 className="text-3xl font-bold text-gray-900 mb-8">
            About RPTU Kaiserslautern-Landau
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-xl font-semibold text-gray-900 mb-4">
                Why Choose RPTU?
              </h4>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold">✓</span>
                  <span>Over 160 study programs across engineering, sciences, and business</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold">✓</span>
                  <span>Excellent research facilities and international partnerships</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold">✓</span>
                  <span>Strong focus on practical application and industry collaboration</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-blue-600 font-bold">✓</span>
                  <span>Two campuses in Kaiserslautern and Landau</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xl font-semibold text-gray-900 mb-4">
                Featured Programs
              </h4>
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h5 className="font-semibold text-gray-900 mb-1">
                    Betriebswirtschaftslehre (BWL)
                  </h5>
                  <p className="text-sm text-gray-600">
                    Business Administration with technical qualification
                  </p>
                </div>
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <h5 className="font-semibold text-gray-900 mb-1">
                    Wirtschaftsingenieurwesen
                  </h5>
                  <p className="text-sm text-gray-600">
                    Industrial Engineering bridging business and technology
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-12 text-center text-white">
          <h3 className="text-3xl font-bold mb-4">
            Ready to Find Your Perfect University?
          </h3>
          <p className="text-lg mb-8 text-blue-100">
            Take our interactive assessment and get personalized recommendations tailored to your goals and learning style.
          </p>
          {isAuthenticated ? (
            <Link href="/assessment">
              <Button size="lg" variant="secondary" className="gap-2">
                Start Assessment <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          ) : (
            <Button size="lg" variant="secondary" onClick={() => (window.location.href = getLoginUrl())}>
              Login to Begin
            </Button>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-white mb-4">About</h4>
              <p className="text-sm">
                A tool to help students make informed decisions about their university education.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">RPTU</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="https://rptu.de" target="_blank" rel="noopener noreferrer" className="hover:text-white">Official Website</a></li>
                <li><a href="https://rptu.de/studienangebot" target="_blank" rel="noopener noreferrer" className="hover:text-white">Programs</a></li>
                <li><a href="https://rptu.de/studium/bewerbung" target="_blank" rel="noopener noreferrer" className="hover:text-white">Admissions</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="https://rptu.de/studium/beratung-orientierung" target="_blank" rel="noopener noreferrer" className="hover:text-white">Study Advice</a></li>
                <li><a href="https://rptu.de/studium/beratung-orientierung/studienwahl" target="_blank" rel="noopener noreferrer" className="hover:text-white">Study Selection</a></li>
                <li><a href="https://rptu.de/kontakt" target="_blank" rel="noopener noreferrer" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Privacy</a></li>
                <li><a href="#" className="hover:text-white">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2025 University Decision Tool. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

