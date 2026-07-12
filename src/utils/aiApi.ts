const API_BASE = import.meta.env.DEV ? 'http://localhost:8080/api/ai' : '/api/ai';

// Helper to load Auth token from localStorage
function getAuthHeaders() {
  const token = localStorage.getItem('token') || '';
  return {
    'Authorization': `Bearer ${token}`,
  };
}

export async function askChatbot(message: string): Promise<{ answer: string }> {
  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    console.error('Chatbot API error:', error);
    return { answer: `Error calling StayNest Assistant: ${error.message || error}` };
  }
}

export interface RecommendationRequest {
  budget: number;
  sharingPreference: string;
  preferredFloor: number;
  acPreference: string;
  gender: string;
}

export interface RecommendedRoom {
  roomNumber: string;
  matchScore: number;
  monthlyRent: number;
  sharing: string;
  floor: number;
  reason: string;
}

export async function getRoomRecommendations(prefs: RecommendationRequest): Promise<RecommendedRoom[]> {
  try {
    const response = await fetch(`${API_BASE}/recommend-room`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(prefs),
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    console.error('Room recommendations API error:', error);
    throw error;
  }
}

export interface ComplaintClassificationResponse {
  category: string;
  priority: string;
  suggestedWorker: string;
  estimatedTime: string;
  imageUrl?: string;
}

export async function classifyComplaint(description: string, imageFile?: File): Promise<ComplaintClassificationResponse> {
  try {
    const formData = new FormData();
    formData.append('description', description);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    const response = await fetch(`${API_BASE}/classify-complaint`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    console.error('Complaint classification API error:', error);
    throw error;
  }
}
