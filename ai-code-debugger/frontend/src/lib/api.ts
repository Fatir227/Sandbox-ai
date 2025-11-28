import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const executeCode = async (code: string, language: string, errorDescription?: string) => {
  const response = await axios.post(`${API_BASE_URL}/api/execute`, {
    code,
    language,
    error_description: errorDescription,
  });
  return response.data;
};

export const chatWithAI = async (message: string, context?: any) => {
  const response = await axios.post(`${API_BASE_URL}/api/chat`, {
    message,
    context,
  });
  return response.data;
};
