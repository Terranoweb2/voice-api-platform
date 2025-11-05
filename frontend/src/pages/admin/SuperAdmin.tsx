import React, { useState, useEffect } from 'react';
import {
  Users,
  Key,
  DollarSign,
  Activity,
  Settings,
  Shield,
  UserPlus,
  Edit,
  Trash2,
  Search,
  Filter,
  Download,
  Eye,
  Ban,
  CheckCircle,
  XCircle,
  TrendingUp,
  BarChart3,
  Clock,
  AlertTriangle,
  Plus,
  MoreVertical,
  Mail,
  Phone,
  Calendar,
  CreditCard
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  plan: string;
  status: 'active' | 'suspended' | 'deleted';
  totalRequests: number;
  apiKeys: number;
  lastLogin: Date | null;
}

interface ApiKey {
  id: string;
  userId: string;
  userName: string;
  keyHash: string;
  name: string;
  isActive: boolean;
  createdAt: Date;
  totalRequests: number;
}

interface Plan {
  id: string;
  name: string;
  monthlyPrice: number;
  requestLimit: number;
  features: string[];
  usersCount: number;
}

export default function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'keys' | 'plans' | 'analytics' | 'settings'>('overview');
  const [users, setUsers] = useState<User[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalRevenue: 0,
    totalRequests: 0,
    activeKeys: 0,
    avgLatency: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('adminToken');

      // Fetch stats
      const statsRes = await fetch('https://vocalcloud.space/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsData = await statsRes.json();

      // Fetch users
      const usersRes = await fetch('https://vocalcloud.space/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const usersData = await usersRes.json();

      // Fetch all API keys
      const keysRes = await fetch('https://vocalcloud.space/api/admin/keys', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const keysData = await keysRes.json();

      // Fetch plans
      const plansRes = await fetch('https://vocalcloud.space/api/admin/plans', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const plansData = await plansRes.json();

      setStats({
        totalUsers: statsData.totalUsers || 0,
        activeUsers: statsData.activeUsers || 0,
        totalRevenue: statsData.totalRevenue || 0,
        totalRequests: statsData.totalRequests || 0,
        activeKeys: statsData.activeKeys || 0,
        avgLatency: statsData.averageLatency || 245,
      });

      setUsers(usersData.users || []);
      setApiKeys(keysData.apiKeys || []);
      setPlans(plansData.plans || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const createUser = async (userData: { name: string; email: string; password: string; planId: string }) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('https://vocalcloud.space/api/admin/users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (res.ok) {
        alert('Utilisateur créé avec succès !');
        setShowAddUserModal(false);
        fetchDashboardData();
      } else {
        alert('Erreur lors de la création');
      }
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  const suspendUser = async (userId: string) => {
    if (!confirm('Suspendre cet utilisateur ?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`https://vocalcloud.space/api/admin/users/${userId}/suspend`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchDashboardData();
    } catch (error) {
      console.error('Error suspending user:', error);
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('ATTENTION: Supprimer définitivement cet utilisateur et toutes ses données ?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`https://vocalcloud.space/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchDashboardData();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const revokeApiKey = async (keyId: string) => {
    if (!confirm('Révoquer cette clé API ?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      await fetch(`https://vocalcloud.space/api/admin/keys/${keyId}/revoke`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchDashboardData();
    } catch (error) {
      console.error('Error revoking key:', error);
    }
  };

  const createPlan = async (planData: any) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('https://vocalcloud.space/api/admin/plans', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(planData),
      });

      if (res.ok) {
        alert('Plan créé avec succès !');
        setShowAddPlanModal(false);
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error creating plan:', error);
    }
  };

  const exportData = (type: 'users' | 'keys') => {
    const data = type === 'users' ? users : apiKeys;
    const csv = type === 'users'
      ? 'ID,Name,Email,Plan,Status,Requests,Keys,Created\n' + users.map(u => `${u.id},${u.name},${u.email},${u.plan},${u.status},${u.totalRequests},${u.apiKeys},${u.createdAt}`).join('\n')
      : 'ID,UserName,KeyName,Status,Requests,Created\n' + apiKeys.map(k => `${k.id},${k.userName},${k.name},${k.isActive ? 'Active' : 'Inactive'},${k.totalRequests},${k.createdAt}`).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-export-${new Date().toISOString()}.csv`;
    a.click();
  };

  const statsCards = [
    {
      icon: Users,
      label: 'Total Utilisateurs',
      value: stats.totalUsers.toLocaleString(),
      change: '+12%',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Key,
      label: 'Clés API Actives',
      value: stats.activeKeys.toLocaleString(),
      change: '+8%',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Activity,
      label: 'Requêtes Totales',
      value: stats.totalRequests.toLocaleString(),
      change: '+24%',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: DollarSign,
      label: 'Revenus Mensuels',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      change: '+15%',
      color: 'from-orange-500 to-red-500',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Chargement du Super Admin Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Top Bar */}
      <div className="bg-black/40 backdrop-blur-lg border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-white text-xl font-bold">Super Admin Panel</h1>
              <p className="text-white/60 text-sm">Contrôle total de la plateforme</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-white/10 rounded-lg transition">
              <Settings className="w-5 h-5 text-white/60" />
            </button>
            <button
              onClick={() => {
                localStorage.removeItem('adminToken');
                window.location.href = '/admin/login';
              }}
              className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsCards.map((stat, index) => (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-white/20 transition"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-green-400 text-sm font-medium">{stat.change}</span>
              </div>
              <h3 className="text-white/60 text-sm mb-1">{stat.label}</h3>
              <p className="text-3xl font-bold text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white/5 backdrop-blur-lg rounded-xl p-2 mb-6 border border-white/10 flex space-x-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
            { id: 'users', label: 'Utilisateurs', icon: Users },
            { id: 'keys', label: 'Clés API', icon: Key },
            { id: 'plans', label: 'Plans', icon: CreditCard },
            { id: 'analytics', label: 'Analytics', icon: TrendingUp },
            { id: 'settings', label: 'Paramètres', icon: Settings },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Recent Users */}
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>Derniers Utilisateurs</span>
                </h2>
                <div className="space-y-3">
                  {users.slice(0, 5).map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div>
                        <div className="text-white font-medium">{user.name}</div>
                        <div className="text-white/60 text-sm">{user.email}</div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs ${
                        user.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {user.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* System Health */}
              <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                  <Activity className="w-5 h-5" />
                  <span>Santé du Système</span>
                </h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/60 text-sm">API Uptime</span>
                      <span className="text-green-400 text-sm font-medium">99.98%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '99.98%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/60 text-sm">Latence Moyenne</span>
                      <span className="text-blue-400 text-sm font-medium">{stats.avgLatency}ms</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/60 text-sm">Taux de Succès</span>
                      <span className="text-green-400 text-sm font-medium">98.5%</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '98.5%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                <Users className="w-6 h-6" />
                <span>Gestion des Utilisateurs</span>
              </h2>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <button
                  onClick={() => exportData('users')}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg flex items-center space-x-2 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg flex items-center space-x-2 transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Ajouter Utilisateur</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Utilisateur</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Plan</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Statut</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Requêtes</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Clés API</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Inscription</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u =>
                    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    u.email.toLowerCase().includes(searchTerm.toLowerCase())
                  ).map((user) => (
                    <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition">
                      <td className="py-4">
                        <div>
                          <div className="text-white font-medium">{user.name}</div>
                          <div className="text-white/60 text-sm">{user.email}</div>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm">
                          {user.plan}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          user.status === 'active' ? 'bg-green-500/20 text-green-400' :
                          user.status === 'suspended' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="py-4 text-white">{user.totalRequests.toLocaleString()}</td>
                      <td className="py-4 text-white">{user.apiKeys}</td>
                      <td className="py-4 text-white/60 text-sm">
                        {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => alert('Edit user: ' + user.id)}
                            className="p-2 hover:bg-white/10 rounded-lg transition"
                            title="Modifier"
                          >
                            <Edit className="w-4 h-4 text-blue-400" />
                          </button>
                          <button
                            onClick={() => suspendUser(user.id)}
                            className="p-2 hover:bg-white/10 rounded-lg transition"
                            title="Suspendre"
                          >
                            <Ban className="w-4 h-4 text-yellow-400" />
                          </button>
                          <button
                            onClick={() => deleteUser(user.id)}
                            className="p-2 hover:bg-white/10 rounded-lg transition"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* API Keys Tab */}
        {activeTab === 'keys' && (
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                <Key className="w-6 h-6" />
                <span>Toutes les Clés API</span>
              </h2>
              <button
                onClick={() => exportData('keys')}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg flex items-center space-x-2 transition"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Utilisateur</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Nom Clé</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Clé</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Statut</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Requêtes</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Créée le</th>
                    <th className="text-left text-white/60 text-sm font-medium pb-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {apiKeys.map((key) => (
                    <tr key={key.id} className="border-b border-white/5 hover:bg-white/5 transition">
                      <td className="py-4 text-white">{key.userName}</td>
                      <td className="py-4 text-white">{key.name}</td>
                      <td className="py-4">
                        <code className="text-white/60 font-mono text-sm">
                          {key.keyHash.substring(0, 20)}...
                        </code>
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          key.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                        }`}>
                          {key.isActive ? 'Active' : 'Révoquée'}
                        </span>
                      </td>
                      <td className="py-4 text-white">{key.totalRequests.toLocaleString()}</td>
                      <td className="py-4 text-white/60 text-sm">
                        {new Date(key.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-4">
                        <button
                          onClick={() => revokeApiKey(key.id)}
                          disabled={!key.isActive}
                          className="p-2 hover:bg-white/10 rounded-lg transition disabled:opacity-50"
                          title="Révoquer"
                        >
                          <XCircle className="w-4 h-4 text-red-400" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Plans Tab */}
        {activeTab === 'plans' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                <CreditCard className="w-6 h-6" />
                <span>Gestion des Plans</span>
              </h2>
              <button
                onClick={() => setShowAddPlanModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg flex items-center space-x-2 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Créer Plan</span>
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <div key={plan.id} className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:border-white/20 transition">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                    <button className="p-2 hover:bg-white/10 rounded-lg transition">
                      <MoreVertical className="w-5 h-5 text-white/60" />
                    </button>
                  </div>
                  <div className="mb-4">
                    <div className="text-3xl font-bold text-white mb-1">
                      ${(plan.monthlyPrice / 100).toFixed(2)}
                    </div>
                    <div className="text-white/60 text-sm">/mois</div>
                  </div>
                  <div className="mb-4">
                    <div className="text-white/60 text-sm mb-2">
                      {plan.requestLimit.toLocaleString()} requêtes/mois
                    </div>
                    <div className="text-white/60 text-sm">
                      {plan.usersCount} utilisateurs actifs
                    </div>
                  </div>
                  <div className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-white/80 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/10 flex space-x-2">
                    <button className="flex-1 px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-sm transition">
                      Modifier
                    </button>
                    <button className="flex-1 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition">
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
              <TrendingUp className="w-6 h-6" />
              <span>Analytics Avancées</span>
            </h2>
            <div className="text-white/60">
              Graphiques et analytics détaillées à venir...
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center space-x-2">
              <Settings className="w-6 h-6" />
              <span>Paramètres Plateforme</span>
            </h2>
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <h3 className="text-white font-medium mb-2">Rate Limiting Global</h3>
                <input
                  type="number"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
                  placeholder="Requêtes par minute"
                />
              </div>
              <div className="p-4 bg-white/5 rounded-lg">
                <h3 className="text-white font-medium mb-2">Mode Maintenance</h3>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="w-4 h-4" />
                  <span className="text-white/80">Activer le mode maintenance</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddUserModal && (
        <AddUserModal
          onClose={() => setShowAddUserModal(false)}
          onCreate={createUser}
          plans={plans}
        />
      )}

      {/* Add Plan Modal */}
      {showAddPlanModal && (
        <AddPlanModal
          onClose={() => setShowAddPlanModal(false)}
          onCreate={createPlan}
        />
      )}
    </div>
  );
}

// Add User Modal Component
function AddUserModal({ onClose, onCreate, plans }: any) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    planId: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full mx-4 border border-white/20">
        <h2 className="text-2xl font-bold text-white mb-6">Ajouter un Utilisateur</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/80 mb-2 text-sm">Nom</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              required
            />
          </div>
          <div>
            <label className="block text-white/80 mb-2 text-sm">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              required
            />
          </div>
          <div>
            <label className="block text-white/80 mb-2 text-sm">Mot de passe</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              required
            />
          </div>
          <div>
            <label className="block text-white/80 mb-2 text-sm">Plan</label>
            <select
              value={formData.planId}
              onChange={(e) => setFormData({ ...formData, planId: e.target.value })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              required
            >
              <option value="">Sélectionner un plan</option>
              {plans.map((plan: any) => (
                <option key={plan.id} value={plan.id}>{plan.name}</option>
              ))}
            </select>
          </div>
          <div className="flex space-x-3 mt-6">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg transition"
            >
              Créer
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Add Plan Modal Component
function AddPlanModal({ onClose, onCreate }: any) {
  const [formData, setFormData] = useState({
    name: '',
    monthlyPrice: 0,
    requestLimit: 0,
    features: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({
      ...formData,
      features: formData.features.split('\n').filter(f => f.trim()),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full mx-4 border border-white/20">
        <h2 className="text-2xl font-bold text-white mb-6">Créer un Plan</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white/80 mb-2 text-sm">Nom du Plan</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              required
            />
          </div>
          <div>
            <label className="block text-white/80 mb-2 text-sm">Prix Mensuel (en centimes)</label>
            <input
              type="number"
              value={formData.monthlyPrice}
              onChange={(e) => setFormData({ ...formData, monthlyPrice: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              required
            />
          </div>
          <div>
            <label className="block text-white/80 mb-2 text-sm">Limite de Requêtes</label>
            <input
              type="number"
              value={formData.requestLimit}
              onChange={(e) => setFormData({ ...formData, requestLimit: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              required
            />
          </div>
          <div>
            <label className="block text-white/80 mb-2 text-sm">Fonctionnalités (une par ligne)</label>
            <textarea
              value={formData.features}
              onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white"
              rows={4}
              required
            />
          </div>
          <div className="flex space-x-3 mt-6">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg transition"
            >
              Créer
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
