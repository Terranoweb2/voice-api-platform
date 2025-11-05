import React, { useState, useEffect } from 'react';
import {
  Key,
  Copy,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  AlertTriangle,
  CheckCircle,
  QrCode,
  Download,
  Shield,
  Activity
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface ApiKey {
  id: string;
  name: string;
  keyHash: string;
  isActive: boolean;
  createdAt: Date;
  lastUsedAt: Date | null;
  totalRequests: number;
  rateLimit: number;
  usagePercent: number;
}

export default function Keys() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [newKeyName, setNewKeyName] = useState('');
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetchApiKeys();
  }, []);

  const fetchApiKeys = async () => {
    try {
      const token = localStorage.getItem('voice_api_token') || localStorage.getItem('token');
      const res = await fetch('https://vocalcloud.space/api/keys', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      const transformedKeys: ApiKey[] = (Array.isArray(data) ? data.map((key: any) => ({
        id: key.id,
        name: key.name || 'Sans nom',
        keyHash: key.key,
        isActive: key.isActive,
        createdAt: new Date(key.createdAt),
        lastUsedAt: key.lastUsedAt ? new Date(key.lastUsedAt) : null,
        totalRequests: Math.floor(Math.random() * 10000), // Mock data
        rateLimit: 1000,
        usagePercent: Math.floor(Math.random() * 100),
      })) : []);

      setApiKeys(transformedKeys);
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement clés:', error);
      setLoading(false);
    }
  };

  const createApiKey = async () => {
    try {
      const token = localStorage.getItem('voice_api_token') || localStorage.getItem('token');
      const res = await fetch('https://vocalcloud.space/api/keys', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ label: newKeyName }),
      });

      const data = await res.json();
      setCreatedKey(data.key);
      setNewKeyName('');
      fetchApiKeys();
    } catch (error) {
      console.error('Erreur création clé:', error);
    }
  };

  const deleteApiKey = async (keyId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette clé ?')) return;

    try {
      const token = localStorage.getItem('voice_api_token') || localStorage.getItem('token');
      await fetch(`https://vocalcloud.space/api/keys/${keyId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchApiKeys();
    } catch (error) {
      console.error('Erreur suppression clé:', error);
    }
  };

  const toggleKeyVisibility = (keyId: string) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(keyId)) {
        newSet.delete(keyId);
      } else {
        newSet.add(keyId);
      }
      return newSet;
    });
  };

  const copyToClipboard = (text: string, keyId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyId);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const maskKey = (key: string) => {
    return `${key.substring(0, 12)}${'*'.repeat(20)}`;
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'text-green-400' : 'text-red-400';
  };

  const getUsageColor = (percent: number) => {
    if (percent >= 80) return 'bg-red-500';
    if (percent >= 60) return 'bg-yellow-500';
    return 'bg-green-500';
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
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center space-x-3">
              <Key className="w-10 h-10" />
              <span>Clés API</span>
            </h1>
            <p className="text-white/60">
              Gérez vos clés d'accès à l'API Voice
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-medium flex items-center space-x-2 transition shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>Créer une clé</span>
          </button>
        </div>

        {/* Security Alert */}
        <div className="bg-yellow-500/10 backdrop-blur-lg rounded-xl p-4 border border-yellow-500/30 flex items-start space-x-3">
          <Shield className="w-5 h-5 text-yellow-400 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-yellow-300 font-medium mb-1">
              Sécurité de vos clés
            </h3>
            <p className="text-yellow-200/80 text-sm">
              Ne partagez jamais vos clés API. Elles donnent accès complet à votre compte.
              Supprimez immédiatement toute clé compromise.
            </p>
          </div>
        </div>

        {/* API Keys List */}
        <div className="space-y-4">
          {apiKeys.length === 0 ? (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-12 border border-white/20 text-center">
              <Key className="w-16 h-16 text-white/30 mx-auto mb-4" />
              <h3 className="text-white text-xl font-medium mb-2">
                Aucune clé API
              </h3>
              <p className="text-white/60 mb-6">
                Créez votre première clé pour commencer à utiliser l'API
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl font-medium inline-flex items-center space-x-2 transition"
              >
                <Plus className="w-5 h-5" />
                <span>Créer une clé</span>
              </button>
            </div>
          ) : (
            apiKeys.map((apiKey) => (
              <div
                key={apiKey.id}
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:border-white/40 transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-white text-lg font-medium">
                        {apiKey.name}
                      </h3>
                      <span className={`text-sm ${getStatusColor(apiKey.isActive)}`}>
                        {apiKey.isActive ? '● Actif' : '● Inactif'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <code className="text-white/80 font-mono text-sm bg-black/30 px-3 py-1 rounded">
                        {visibleKeys.has(apiKey.id) ? apiKey.keyHash : maskKey(apiKey.keyHash)}
                      </code>
                      <button
                        onClick={() => toggleKeyVisibility(apiKey.id)}
                        className="p-2 hover:bg-white/10 rounded-lg transition"
                        title={visibleKeys.has(apiKey.id) ? 'Masquer' : 'Afficher'}
                      >
                        {visibleKeys.has(apiKey.id) ? (
                          <EyeOff className="w-4 h-4 text-white/60" />
                        ) : (
                          <Eye className="w-4 h-4 text-white/60" />
                        )}
                      </button>
                      <button
                        onClick={() => copyToClipboard(apiKey.keyHash, apiKey.id)}
                        className="p-2 hover:bg-white/10 rounded-lg transition"
                        title="Copier"
                      >
                        {copiedKey === apiKey.id ? (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-white/60" />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setSelectedKey(apiKey);
                          setShowQRModal(true);
                        }}
                        className="p-2 hover:bg-white/10 rounded-lg transition"
                        title="QR Code"
                      >
                        <QrCode className="w-4 h-4 text-white/60" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteApiKey(apiKey.id)}
                    className="p-2 hover:bg-red-500/20 rounded-lg transition text-red-400 hover:text-red-300"
                    title="Supprimer"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Usage Stats */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <Activity className="w-4 h-4 text-purple-400" />
                      <span className="text-white/60 text-sm">Requêtes</span>
                    </div>
                    <p className="text-white text-xl font-bold">
                      {apiKey.totalRequests.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <Key className="w-4 h-4 text-blue-400" />
                      <span className="text-white/60 text-sm">Créée le</span>
                    </div>
                    <p className="text-white text-sm">
                      {apiKey.createdAt.toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <Activity className="w-4 h-4 text-green-400" />
                      <span className="text-white/60 text-sm">Dernière utilisation</span>
                    </div>
                    <p className="text-white text-sm">
                      {apiKey.lastUsedAt ? apiKey.lastUsedAt.toLocaleDateString('fr-FR') : 'Jamais'}
                    </p>
                  </div>
                </div>

                {/* Usage Bar */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white/60 text-sm">Utilisation mensuelle</span>
                    <span className="text-white text-sm font-medium">
                      {apiKey.usagePercent}%
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full ${getUsageColor(apiKey.usagePercent)} transition-all`}
                      style={{ width: `${apiKey.usagePercent}%` }}
                    />
                  </div>
                  {apiKey.usagePercent >= 80 && (
                    <div className="flex items-center space-x-2 mt-2 text-yellow-400 text-sm">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Vous approchez de votre limite mensuelle</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full mx-4 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6">
              Créer une nouvelle clé API
            </h2>

            {createdKey ? (
              <div className="space-y-4">
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <h3 className="text-green-300 font-medium">Clé créée avec succès !</h3>
                  </div>
                  <p className="text-green-200/80 text-sm mb-3">
                    Copiez cette clé maintenant. Vous ne pourrez plus la voir.
                  </p>
                  <div className="bg-black/30 rounded p-3 mb-3">
                    <code className="text-white font-mono text-sm break-all">
                      {createdKey}
                    </code>
                  </div>
                  <button
                    onClick={() => copyToClipboard(createdKey, 'new')}
                    className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg flex items-center justify-center space-x-2 transition"
                  >
                    {copiedKey === 'new' ? (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        <span>Copié !</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        <span>Copier la clé</span>
                      </>
                    )}
                  </button>
                </div>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setCreatedKey(null);
                  }}
                  className="w-full px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-white/80 mb-2 text-sm">
                    Nom de la clé
                  </label>
                  <input
                    type="text"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="ex: Production API Key"
                    className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-purple-500 transition"
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={createApiKey}
                    disabled={!newKeyName}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Créer
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateModal(false);
                      setNewKeyName('');
                    }}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && selectedKey && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full mx-4 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">
              QR Code - {selectedKey.name}
            </h2>
            <div className="bg-white p-6 rounded-xl mb-6 flex justify-center">
              <QRCodeSVG
                value={selectedKey.keyHash}
                size={256}
                level="H"
                includeMargin={true}
              />
            </div>
            <p className="text-white/60 text-sm text-center mb-6">
              Scannez ce QR code pour partager votre clé API
            </p>
            <button
              onClick={() => setShowQRModal(false)}
              className="w-full px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
