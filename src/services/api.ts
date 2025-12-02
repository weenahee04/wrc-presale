
const API_URL = 'http://localhost:3001/api';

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

// Generic Response Handler
const handleResponse = async (res: Response) => {
    const contentType = res.headers.get("content-type");
    let data;
    if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await res.json();
    } else {
        data = { error: await res.text() };
    }

    if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
            localStorage.removeItem('wrc_token');
        }
        throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
    }
    return data;
};

export const AuthAPI = {
    getNonce: async (walletAddress: string) => {
        const res = await fetch(`${API_URL}/auth/nonce/${walletAddress}`);
        return handleResponse(res);
    },

    login: async (walletAddress: string, signature: string) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ address: walletAddress, signature })
        });
        return handleResponse(res);
    },

    logout: () => {
        localStorage.removeItem('wrc_token');
    },

    isAuthenticated: () => {
        return !!localStorage.getItem('wrc_token');
    }
};

export const UserAPI = {
    getProfile: async () => {
        const res = await fetch(`${API_URL}/user/me`, {
            headers: getAuthHeaders()
        });
        // Special handling to return null instead of throw on 401
        if (res.status === 401 || res.status === 403) {
            localStorage.removeItem('wrc_token');
            return null;
        }
        return handleResponse(res);
    },

    updateProfile: async (data: any) => {
        const res = await fetch(`${API_URL}/user/me`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });
        return handleResponse(res);
    },

    getNotifications: async () => {
        const res = await fetch(`${API_URL}/user/notifications`, {
            headers: getAuthHeaders()
        });
        return handleResponse(res);
    },

    getReferrals: async () => {
        const res = await fetch(`${API_URL}/user/referrals`, {
            headers: getAuthHeaders()
        });
        return handleResponse(res);
    }
};

export const TransactionAPI = {
    getRecentTx: async () => {
        const res = await fetch(`${API_URL}/transactions`, {
            headers: getAuthHeaders()
        });
        return handleResponse(res);
    },

    submitBuy: async (walletAddress: string, txHash: string, amountUsdt: number, amountWrc: number, payoutWallet?: string, referralCode?: string) => {
        const res = await fetch(`${API_URL}/transactions/buy`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ walletAddress, txHash, amountUsdt, amountWrc, payoutWallet, referralCode })
        });
        return handleResponse(res);
    },

    verifyPayment: async (signature: string, amountSol: number) => {
        const res = await fetch(`${API_URL}/payment/verify`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ signature, amount_sol: amountSol })
        });
        return handleResponse(res);
    }
};

export const StakingAPI = {
    stake: async (walletAddress: string, amount: number, lockPeriodDays: number, txHash: string) => {
        const res = await fetch(`${API_URL}/staking/stake`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ walletAddress, amount, lockPeriodDays, txHash })
        });
        return handleResponse(res);
    },

    unstake: async (amount: number) => {
        const res = await fetch(`${API_URL}/staking/unstake`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ amount })
        });
        return handleResponse(res);
    },

    getPositions: async () => {
        const res = await fetch(`${API_URL}/staking/positions`, {
            headers: getAuthHeaders()
        });
        return handleResponse(res);
    }
};

export const DashboardAPI = {
    getStats: async () => {
        const res = await fetch(`${API_URL}/dashboard/stats`, {
            headers: getAuthHeaders()
        });
        return handleResponse(res);
    }
};

export const AdminAPI = {
    getConfig: async () => {
        const res = await fetch(`${API_URL}/admin/config`, {
            headers: getAuthHeaders()
        });
        return handleResponse(res);
    },
    updateConfig: async (config: any) => {
        const res = await fetch(`${API_URL}/admin/config`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(config)
        });
        return handleResponse(res);
    },
    getPresaleStats: async () => {
        const res = await fetch(`${API_URL}/admin/stats`, {
            headers: getAuthHeaders()
        });
        return handleResponse(res);
    },
    exportPurchases: async () => {
        const res = await fetch(`${API_URL}/admin/export`, {
            headers: getAuthHeaders()
        });
        // Handle blob/csv response if needed, but for now assuming JSON or text
        // If it returns a file download, we might need different handling
        return handleResponse(res);
    },
    exportAllPurchases: async () => {
        const res = await fetch(`${API_URL}/admin/export-all`, {
            headers: getAuthHeaders()
        });
        return handleResponse(res);
    }
};
