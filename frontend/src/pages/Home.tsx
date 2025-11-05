import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mic,
  MessageSquare,
  Zap,
  Shield,
  Code,
  Globe,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Star,
  Users,
  Clock,
  DollarSign,
  Sparkles,
  Headphones,
  Languages,
  ChevronRight,
  Play
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Mic,
      title: 'Text-to-Speech',
      description: 'Convertissez du texte en parole naturelle avec des voix IA de haute qualité',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: MessageSquare,
      title: 'Speech-to-Text',
      description: 'Transcrivez l\'audio en texte avec une précision exceptionnelle',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Zap,
      title: 'Ultra Rapide',
      description: 'Latence moyenne < 300ms pour une expérience utilisateur fluide',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: Shield,
      title: 'Sécurisé',
      description: 'Chiffrement end-to-end et conformité RGPD garantie',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: Code,
      title: 'API Simple',
      description: 'Intégration en quelques lignes de code, documentation complète',
      color: 'from-indigo-500 to-purple-500',
    },
    {
      icon: Globe,
      title: 'Multi-langues',
      description: 'Support de 50+ langues pour vos applications internationales',
      color: 'from-pink-500 to-rose-500',
    },
  ];

  const stats = [
    { icon: Users, value: '10K+', label: 'Développeurs actifs' },
    { icon: Zap, value: '100M+', label: 'Requêtes mensuelles' },
    { icon: Clock, value: '< 300ms', label: 'Latence moyenne' },
    { icon: Star, value: '99.9%', label: 'Uptime garanti' },
  ];

  const useCases = [
    {
      icon: Headphones,
      title: 'Assistants Vocaux',
      description: 'Créez des assistants IA conversationnels pour vos applications',
    },
    {
      icon: Languages,
      title: 'Traduction Audio',
      description: 'Transcrivez et traduisez l\'audio en temps réel',
    },
    {
      icon: MessageSquare,
      title: 'Chatbots Vocaux',
      description: 'Ajoutez la voix à vos chatbots pour une meilleure UX',
    },
    {
      icon: Sparkles,
      title: 'Accessibilité',
      description: 'Rendez vos contenus accessibles via synthèse vocale',
    },
  ];

  const plans = [
    {
      name: 'Free',
      price: '0',
      description: 'Pour découvrir l\'API',
      features: [
        '1,000 requêtes/mois',
        'Accès TTS & STT',
        'Support email',
        'Documentation',
      ],
      cta: 'Commencer gratuitement',
      popular: false,
    },
    {
      name: 'Pro',
      price: '29',
      description: 'Pour les développeurs',
      features: [
        '50,000 requêtes/mois',
        'Toutes les fonctionnalités',
        'Support prioritaire',
        'Analytics avancées',
        'Webhooks',
      ],
      cta: 'Essayer 14 jours',
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'Pour les grandes équipes',
      features: [
        'Requêtes illimitées',
        'SLA garanti 99.99%',
        'Support dédié 24/7',
        'Infrastructure privée',
        'Contrat personnalisé',
      ],
      cta: 'Nous contacter',
      popular: false,
    },
  ];

  const testimonials = [
    {
      name: 'Marie Dupont',
      role: 'CTO @ TechStart',
      content: 'Voice API a transformé notre application. L\'intégration était simple et les résultats impressionnants.',
      avatar: '👩‍💼',
    },
    {
      name: 'Jean Martin',
      role: 'Dev Lead @ InnoSoft',
      content: 'La meilleure API vocale du marché. Latence ultra-faible et qualité audio exceptionnelle.',
      avatar: '👨‍💻',
    },
    {
      name: 'Sophie Chen',
      role: 'Founder @ VoiceApp',
      content: 'Nous avons migré de notre ancien provider. Voice API est 3x plus rapide et 50% moins cher.',
      avatar: '👩‍🚀',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Mic className="w-6 h-6 text-white" />
              </div>
              <span className="text-white text-xl font-bold">Voice API</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-white/80 hover:text-white transition">Fonctionnalités</a>
              <a href="#pricing" className="text-white/80 hover:text-white transition">Tarifs</a>
              <a href="#docs" className="text-white/80 hover:text-white transition">Documentation</a>
              <button
                onClick={() => navigate('/login')}
                className="text-white/80 hover:text-white transition"
              >
                Connexion
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-medium transition shadow-lg"
              >
                Démarrer
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-lg rounded-full px-4 py-2 mb-6 border border-white/20">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span className="text-white/80 text-sm">Nouvelle API v2.0 disponible</span>
            </div>
            <h1 className="text-6xl md:text-7xl font-bold text-white mb-6">
              L'API Vocale
              <br />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Nouvelle Génération
              </span>
            </h1>
            <p className="text-xl text-white/80 max-w-3xl mx-auto mb-8">
              Intégrez la synthèse vocale et la reconnaissance audio dans vos applications
              en quelques minutes. Simple, rapide, et ultra-performant.
            </p>
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={() => navigate('/signup')}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-lg rounded-xl font-medium flex items-center space-x-2 transition shadow-2xl"
              >
                <span>Commencer gratuitement</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/docs')}
                className="px-8 py-4 bg-white/10 backdrop-blur-lg hover:bg-white/20 text-white text-lg rounded-xl font-medium flex items-center space-x-2 transition border border-white/20"
              >
                <Play className="w-5 h-5" />
                <span>Voir la démo</span>
              </button>
            </div>
            <p className="text-white/60 text-sm mt-6">
              Sans carte bancaire • 1000 requêtes gratuites • Prêt en 5 minutes
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 text-center hover:scale-105 transition"
              >
                <div className="flex justify-center mb-3">
                  <stat.icon className="w-8 h-8 text-purple-300" />
                </div>
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-white/60 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Fonctionnalités Puissantes
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Tout ce dont vous avez besoin pour créer des expériences vocales exceptionnelles
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:border-white/40 transition group"
              >
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} mb-4 group-hover:scale-110 transition`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-white/70">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 px-6 bg-black/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Cas d'Usage
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Des centaines d'applications utilisent Voice API
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {useCases.map((useCase, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:scale-105 transition text-center"
              >
                <div className="inline-flex p-4 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 mb-4">
                  <useCase.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{useCase.title}</h3>
                <p className="text-white/70 text-sm">{useCase.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Code Example */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Simple à Intégrer
            </h2>
            <p className="text-xl text-white/80">
              Quelques lignes de code suffisent
            </p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-8 border border-white/20 overflow-hidden">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-white/60 text-sm ml-3">example.js</span>
            </div>
            <pre className="text-green-400 font-mono text-sm overflow-x-auto">
{`// Text-to-Speech
const response = await fetch('https://vocalcloud.space/api/v1/tts', {
  method: 'POST',
  headers: {
    'x-api-key': 'YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    text: 'Bonjour, bienvenue sur Voice API!',
    voice: 'fr-FR-neural',
    speed: 1.0
  })
});

const audioBlob = await response.blob();
const audio = new Audio(URL.createObjectURL(audioBlob));
audio.play();`}
            </pre>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6 bg-black/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Tarifs Transparents
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Commencez gratuitement, évoluez selon vos besoins
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`bg-white/10 backdrop-blur-lg rounded-2xl p-8 border ${
                  plan.popular ? 'border-purple-500 ring-4 ring-purple-500/20 scale-105' : 'border-white/20'
                } transition hover:scale-105`}
              >
                {plan.popular && (
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium px-3 py-1 rounded-full inline-block mb-4">
                    Plus populaire
                  </div>
                )}
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-5xl font-bold text-white">{plan.price === 'Custom' ? '' : '$'}{plan.price}</span>
                  {plan.price !== 'Custom' && <span className="text-white/60">/mois</span>}
                </div>
                <p className="text-white/70 mb-6">{plan.description}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <span className="text-white/80 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => navigate('/signup')}
                  className={`w-full py-3 rounded-xl font-medium transition ${
                    plan.popular
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Ils Nous Font Confiance
            </h2>
            <p className="text-xl text-white/80">
              Plus de 10,000 développeurs utilisent Voice API
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:scale-105 transition"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className="text-4xl">{testimonial.avatar}</div>
                  <div>
                    <div className="font-bold text-white">{testimonial.name}</div>
                    <div className="text-white/60 text-sm">{testimonial.role}</div>
                  </div>
                </div>
                <p className="text-white/80 italic">"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl p-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Prêt à Démarrer ?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Rejoignez des milliers de développeurs qui utilisent Voice API
            </p>
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={() => navigate('/signup')}
                className="px-8 py-4 bg-white text-purple-600 hover:bg-gray-100 text-lg rounded-xl font-medium transition shadow-lg"
              >
                Créer un compte gratuit
              </button>
              <button
                onClick={() => navigate('/docs')}
                className="px-8 py-4 bg-white/20 backdrop-blur-lg hover:bg-white/30 text-white text-lg rounded-xl font-medium transition border border-white/40"
              >
                Voir la documentation
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/30 backdrop-blur-lg border-t border-white/10 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <Mic className="w-6 h-6 text-white" />
                </div>
                <span className="text-white text-xl font-bold">Voice API</span>
              </div>
              <p className="text-white/60 text-sm">
                La plateforme vocale nouvelle génération pour vos applications.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Produit</h4>
              <ul className="space-y-2">
                <li><a href="#features" className="text-white/60 hover:text-white text-sm transition">Fonctionnalités</a></li>
                <li><a href="#pricing" className="text-white/60 hover:text-white text-sm transition">Tarifs</a></li>
                <li><a href="#docs" className="text-white/60 hover:text-white text-sm transition">Documentation</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Entreprise</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition">À propos</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition">Blog</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Légal</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition">Confidentialité</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition">CGU</a></li>
                <li><a href="#" className="text-white/60 hover:text-white text-sm transition">Cookies</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center">
            <p className="text-white/60 text-sm">
              © 2025 Voice API Platform. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
