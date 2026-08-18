const API_BASE_URL = '/api/v1';

async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: response.statusText }));
    throw new Error(errorData.detail || 'API request failed');
  }
  return response.json();
}

export const apiService = {
  async getHealth() {
    const res = await fetch(`${API_BASE_URL}/health`);
    return handleResponse(res);
  },

  async getModelInfo() {
    const res = await fetch(`${API_BASE_URL}/model-info`);
    return handleResponse(res);
  },

  async predictPerformance(payload) {
    const res = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async predictBatch(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE_URL}/predict-batch`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse(res);
  },

  async getHistory(skip = 0, limit = 50) {
    const res = await fetch(`${API_BASE_URL}/history?skip=${skip}&limit=${limit}`);
    return handleResponse(res);
  },

  async getAnalytics() {
    const res = await fetch(`${API_BASE_URL}/analytics`);
    return handleResponse(res);
  }
};
