import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Key,
  Activity,
  DollarSign,
  Plus,
  BarChart3,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Clock
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface Stats {
  totalUsers: number;
  activeKeys: number;
  totalRequests: number;
  monthlyRevenue: number;
  usersTrend: number;
  keysTrend: number;
  requestsTrend: number;
  revenueTrend: number;
}

interface UsageData {
  date: string;
  requests: number;
  tts: number;
  stt: number;
}

interface RecentActivity {
  id: string;
  type: 'api_call' | 'key_created' | 'upgrade' | 'usage_alert';
  message: string;
  timestamp: Date;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    activeKeys: 0,
    totalRequests: 0,
    monthlyRevenue: 0,
    usersTrend: 0,
    keysTrend: 0,
    requestsTrend: 0,
    revenueTrend: 0,
  });

  const [usageData, setUsageData] = useState<UsageData[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');

      // Fetch user stats
      const statsRes = await fetch('https://vocalcloud.space/api/user/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsData = await statsRes.json();

      // Fetch usage data for chart
      const usageRes = await fetch('https://vocalcloud.space/api/user/usage?days=7', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const usageData = await usageRes.json();

      setStats({
        totalUsers: 1,
        activeKeys: statsData.apiKeys?.filter((k: any) => k.isActive).length || 0,
        totalRequests: statsData.totalRequests || 0,
        monthlyRevenue: statsData.subscription?.plan?.monthlyPrice / 100 || 0,
        usersTrend: 0,
        keysTrend: 5.2,
        requestsTrend: 12.5,
        revenueTrend: 8.3,
      });

      // Transform usage data for chart
      const chartData = usageData.usage?.slice(-7).map((day: any) => ({
        date: new Date(day.date).toLocaleDateString('fr-FR', { weekday: 'short' }),
        requests: day.ttsRequests + day.sttRequests,
        tts: day.ttsRequests,
        stt: day.sttRequests,
      })) || [];
      setUsageData(chartData);

      // Mock recent activity
      setRecentActivity([
        {
          id: '1',
          type: 'api_call',
          message: 'Synthèse vocale réussie - 1,234 caractères',
          timestamp: new Date(Date.now() - 1000 * 60 * 5),
        },
        {
          id: '2',
          type: 'key_created',
          message: 'Nouvelle clé API créée: vapi_***abc',
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
        },
        {
          id: '3',
          type: 'usage_alert',
          message: '75% de votre quota mensuel utilisé',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        },
      ]);

      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
      setLoading(false);
    }
  };

  const statsCards = [
    {
      icon: TrendingUp,
      label: 'Utilisateurs Actifs',
      value: stats.totalUsers.toLocaleString(),
      change: stats.usersTrend,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Key,
      label: 'Clés API Actives',
      value: stats.activeKeys.toLocaleString(),
      change: stats.keysTrend,
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Activity,
      label: 'Requêtes (30j)',
      value: stats.totalRequests.toLocaleString(),
      change: stats.requestsTrend,
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: DollarSign,
      label: 'Plan Actuel',
      value: `${stats.monthlyRevenue.toFixed(2)}€/mois`,
      change: stats.revenueTrend,
      color: 'from-orange-500 to-red-500',
    },
  ];

  const quickActions = [
    {
      icon: Plus,
      label: 'Créer une Clé',
      description: 'Générer une nouvelle clé API',
      onClick: () => window.location.href = '/keys',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: BarChart3,
      label: 'Voir Analytics',
      description: 'Statistiques détaillées',
      onClick: () => window.location.href = '/usage',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Zap,
      label: 'Upgrader Plan',
      description: 'Augmenter vos limites',
      onClick: () => window.location.href = '/plans',
      color: 'from-green-500 to-emerald-500',
    },
  ];

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'api_call':
        return <Activity className="w-4 h-4 text-green-400" />;
      case 'key_created':
        return <Key className="w-4 h-4 text-purple-400" />;
      case 'upgrade':
        return <TrendingUp className="w-4 h-4 text-blue-400" />;
      case 'usage_alert':
        return <Clock className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return "À l'instant";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `Il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    return `Il y a ${Math.floor(hours / 24)}j`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 flex items-center justify-center">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Tableau de bord
            </h1>
            <p className="text-white/60">
              Bienvenue sur votre plateforme Voice API
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-lg text-white rounded-lg border border-white/20 transition"
          >
            Actualiser
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((stat, index) => (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all hover:scale-105 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center space-x-1">
                  {stat.change >= 0 ? (
                    <ArrowUpRight className="w-4 h-4 text-green-400" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4 text-red-400" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      stat.change >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {Math.abs(stat.change)}%
                  </span>
                </div>
              </div>
              <h3 className="text-white/60 text-sm mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Usage Chart */}
          <div className="lg:col-span-2 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Utilisation des 7 derniers jours</span>
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={usageData}>
                <defs>
                  <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorTTS" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis
                  dataKey="date"
                  stroke="rgba(255,255,255,0.6)"
                  style={{ fontSize: '12px' }}
                />
                <YAxis
                  stroke="rgba(255,255,255,0.6)"
                  style={{ fontSize: '12px' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px',
                    color: 'white',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="requests"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRequests)"
                  name="Total Requêtes"
                />
                <Area
                  type="monotone"
                  dataKey="tts"
                  stroke="#ec4899"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorTTS)"
                  name="TTS"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Actions */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-xl font-bold text-white mb-6">Actions rapides</h2>
            <div className="space-y-4">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={action.onClick}
                  className="w-full text-left p-4 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 hover:border-white/30 transition-all group"
                >
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${action.color} group-hover:scale-110 transition`}>
                      <action.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-medium mb-1">{action.label}</h3>
                      <p className="text-white/60 text-sm">{action.description}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Activité récente</span>
          </h2>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start space-x-3 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition"
              >
                <div className="mt-1">{getActivityIcon(activity.type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm">{activity.message}</p>
                  <p className="text-white/40 text-xs mt-1">
                    {getTimeAgo(activity.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
