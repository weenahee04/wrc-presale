// Use relative path for production (handled by Vite proxy in dev, Netlify redirects in prod)
const API_URL = '/api'; 

// Helper to get token
const getAuthHeaders = () => {
  const token = localStorage.getItem('wrc_token');
  return token ? { 
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  } : {
    'Content-Type': 'application/json'
  };
};

// Generic Fetch Wrapper with Timeout
const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeout = 15000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error: any) {
    clearTimeout(id);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Is the backend server running?');
    }
    throw error;
  }
};

// ============================================
// AUTH API - Wallet Authentication
// ============================================
export const AuthAPI = {
  // Step 1: Get Nonce for signing
  getNonce: async (walletAddress: string) => {
    const res = await fetchWithTimeout(`${API_URL}/auth/nonce/${walletAddress}`);
    if (!res.ok) throw new Error('Failed to get nonce');
    return res.json();
  },

  // Step 2: Login with Signature
  login: async (walletAddress: string, signature: string) => {
    const res = await fetchWithTimeout(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address: walletAddress, signature })
    });
    
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },

  // Logout - clear local token
  logout: () => {
    localStorage.removeItem('wrc_token');
  },

  // Check if authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('wrc_token');
  }
};

// ============================================
// USER API - User Profile & Settings
// ============================================
export const UserAPI = {
  // Get current user profile
  getProfile: async () => {
    const res = await fetchWithTimeout(`${API_URL}/user/me`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) {
       if (res.status === 401 || res.status === 403) {
         localStorage.removeItem('wrc_token'); // Auto logout on invalid token
         return null;
       }
       throw new Error('Failed to fetch profile');
    }
    return res.json();
  },

  // Update user profile
  updateProfile: async (data: { displayName?: string; email?: string; avatarUrl?: string }) => {
    const res = await fetchWithTimeout(`${API_URL}/user/me`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update profile');
    return res.json();
  },
  
  // Get user notifications
  getNotifications: async () => {
    const res = await fetchWithTimeout(`${API_URL}/user/notifications`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data.notifications || []);
  },

  // Mark notification as read
  markNotificationRead: async (notificationId: string) => {
    const res = await fetchWithTimeout(`${API_URL}/user/notifications/${notificationId}/read`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to mark notification as read');
    return res.json();
  },

  // Get notification preferences
  getNotificationPreferences: async () => {
    const res = await fetchWithTimeout(`${API_URL}/user/notification-preferences`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return { email: true, push: true, purchases: true, staking: true, referrals: true };
    return res.json();
  },

  // Update notification preferences
  updateNotificationPreferences: async (preferences: {
    email?: boolean;
    push?: boolean;
    purchases?: boolean;
    staking?: boolean;
    referrals?: boolean;
  }) => {
    const res = await fetchWithTimeout(`${API_URL}/user/notification-preferences`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(preferences)
    });
    if (!res.ok) throw new Error('Failed to update notification preferences');
    return res.json();
  },

  // Get referral statistics
  getReferrals: async () => {
    const res = await fetchWithTimeout(`${API_URL}/user/referral-stats`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch referrals');
    const data = await res.json();
    // Ensure history is always an array
    return {
      totalReferred: data.totalReferrals || 0,
      totalEarned: data.totalEarnings || 0,
      referralCode: data.referralCode || 'NONE',
      tier: data.tier || 'BRONZE',
      history: Array.isArray(data.history) ? data.history : []
    };
  },

  // Generate new referral code
  generateReferralCode: async () => {
    const res = await fetchWithTimeout(`${API_URL}/user/generate-referral`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to generate referral code');
    return res.json();
  }
};

// ============================================
// TRANSACTION API - Purchases & History
// ============================================
export const TransactionAPI = {
  // Get user's transaction history
  getRecentTx: async () => {
    const res = await fetchWithTimeout(`${API_URL}/transactions`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    const data = await res.json();
    // Ensure we always return an array
    return Array.isArray(data) ? data : (data.transactions || []);
  },

  // Get single transaction by ID
  getTransaction: async (txId: string) => {
    const res = await fetchWithTimeout(`${API_URL}/transactions/${txId}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Transaction not found');
    return res.json();
  },

  // Submit a new purchase
  submitBuy: async (
    walletAddress: string, 
    txHash: string, 
    amountSol: number, 
    amountWrc: number, 
    payoutWallet?: string, 
    referralCode?: string
  ) => {
    const res = await fetchWithTimeout(`${API_URL}/transactions/purchase`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ 
        txHash, 
        solAmount: amountSol, 
        wrcAmount: amountWrc, 
        payoutWallet, 
        referralCode 
      })
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Transaction failed');
    }
    return res.json();
  }
};

// ============================================
// STAKING API - Stake/Unstake Operations
// ============================================
export const StakingAPI = {
  // Create a new stake position
  stake: async (amount: number, lockPeriodDays: number) => {
    const res = await fetchWithTimeout(`${API_URL}/staking/stake`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ amount, lockPeriodDays })
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Staking failed');
    }
    return res.json();
  },

  // Unstake from a position
  unstake: async (positionId: string, amount?: number) => {
    const res = await fetchWithTimeout(`${API_URL}/staking/unstake`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ positionId, amount })
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Unstake failed');
    }
    return res.json();
  },

  // Get all staking positions
  getPositions: async () => {
    const res = await fetchWithTimeout(`${API_URL}/staking/positions`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data.positions || []);
  },

  // Claim staking rewards
  claimRewards: async (positionId: string) => {
    const res = await fetchWithTimeout(`${API_URL}/staking/claim`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ positionId })
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Claim failed');
    }
    return res.json();
  },

  // Get staking statistics
  getStats: async () => {
    const res = await fetchWithTimeout(`${API_URL}/staking/stats`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return null;
    return res.json();
  }
};

// ============================================
// DASHBOARD API - Statistics & Analytics
// ============================================
export const DashboardAPI = {
  // Get user dashboard stats
  getStats: async () => {
    const res = await fetchWithTimeout(`${API_URL}/dashboard/stats`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return null;
    return res.json();
  },
  
  // Get presale progress (public)
  getPresaleProgress: async () => {
    const res = await fetchWithTimeout(`${API_URL}/dashboard/presale-progress`);
    if (!res.ok) return null;
    return res.json();
  },

  // Get presale configuration (public)
  getPresaleConfig: async () => {
    const res = await fetchWithTimeout(`${API_URL}/presale/config`);
    if (!res.ok) return null;
    const data = await res.json();
    // Normalize rate field
    return {
      ...data,
      rate: data.currentRate || data.rate || 2000
    };
  }
};

// ============================================
// LEADERBOARD API - Rankings
// ============================================
export const LeaderboardAPI = {
  // Get referral leaderboard
  getReferralLeaderboard: async (limit: number = 10) => {
    const res = await fetchWithTimeout(`${API_URL}/leaderboard/referrals?limit=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data.leaderboard || []);
  },

  // Get purchases leaderboard
  getPurchasesLeaderboard: async (limit: number = 10) => {
    const res = await fetchWithTimeout(`${API_URL}/leaderboard/purchases?limit=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : (data.leaderboard || []);
  }
};

// ============================================
// ADMIN API - Admin Operations
// ============================================
export const AdminAPI = {
  // Get presale configuration
  getConfig: async () => {
    const res = await fetchWithTimeout(`${API_URL}/admin/config`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return null;
    return res.json();
  },
  
  // Update presale configuration
  updateConfig: async (config: {
    currentRate?: number;
    minBuy?: number;
    maxBuy?: number;
    projectWallet?: string;
    presaleActive?: boolean;
    bonusPercentage?: number;
    referralCommission?: number;
  }) => {
    const res = await fetchWithTimeout(`${API_URL}/admin/update-config`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(config)
    });
    if (!res.ok) throw new Error("Update failed");
    return res.json();
  },

  // Get presale statistics
  getPresaleStats: async () => {
    const res = await fetchWithTimeout(`${API_URL}/admin/presale-stats`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return null;
    return res.json();
  },

  // Get all users (admin)
  getUsers: async (page: number = 1, limit: number = 50) => {
    const res = await fetchWithTimeout(`${API_URL}/admin/users?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return { users: [], total: 0, page: 1, totalPages: 1 };
    return res.json();
  },

  // Get specific user details
  getUser: async (walletAddress: string) => {
    const res = await fetchWithTimeout(`${API_URL}/admin/users/${walletAddress}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('User not found');
    return res.json();
  },

  // Update user (admin)
  updateUser: async (walletAddress: string, data: { 
    wrcBalance?: number; 
    isAdmin?: boolean;
    isBanned?: boolean;
  }) => {
    const res = await fetchWithTimeout(`${API_URL}/admin/users/${walletAddress}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update user');
    return res.json();
  },

  // Get all transactions (admin)
  getAllTransactions: async (page: number = 1, limit: number = 50) => {
    const res = await fetchWithTimeout(`${API_URL}/admin/transactions?page=${page}&limit=${limit}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return { transactions: [], total: 0, page: 1, totalPages: 1 };
    return res.json();
  },

  // Export purchases as CSV
  exportPurchases: async () => {
    const res = await fetchWithTimeout(`${API_URL}/admin/export`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Export failed");
    return res.blob();
  },

  // Export all purchases as CSV
  exportAllPurchases: async () => {
    const res = await fetchWithTimeout(`${API_URL}/admin/export-all`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error("Export failed");
    return res.blob();
  },

  // Send notification to users (admin)
  sendNotification: async (data: {
    type: 'all' | 'user';
    walletAddress?: string;
    title: string;
    message: string;
  }) => {
    const res = await fetchWithTimeout(`${API_URL}/admin/send-notification`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to send notification');
    return res.json();
  }
};

// ============================================
// PRESALE API - Public Presale Info
// ============================================
export const PresaleAPI = {
  // Get presale configuration (public)
  getConfig: async () => {
    const res = await fetchWithTimeout(`${API_URL}/presale/config`);
    if (!res.ok) return null;
    const data = await res.json();
    return {
      ...data,
      rate: data.currentRate || data.rate || 2000
    };
  },

  // Get presale statistics (public)
  getStats: async () => {
    const res = await fetchWithTimeout(`${API_URL}/presale/stats`);
    if (!res.ok) return null;
    return res.json();
  }
};