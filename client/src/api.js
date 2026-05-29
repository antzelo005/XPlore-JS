const baseUrl = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'Network error');
    error.status = response.status;
    error.code = data.code;
    throw error;
  }
  return data;
}

export async function loginUser(credentials) {
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
}

export async function registerUser(user) {
  return request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user)
  });
}

export async function fetchUnits(token) {
  return request('/units', { headers: { Authorization: `Bearer ${token}` } });
}

export async function fetchUnit(id, token) {
  return request(`/units/${id}`, { headers: { Authorization: `Bearer ${token}` } });
}

export async function startUnitVisit(id, token) {
  return request(`/units/${id}/visit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  });
}

export async function finishUnitVisit(id, visitId, durationSeconds, token, completed = false) {
  return request(`/units/${id}/visit/${visitId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ durationSeconds, completed })
  });
}

export async function fetchUnitQuiz(id, token) {
  return request(`/units/${id}/quiz`, { headers: { Authorization: `Bearer ${token}` } });
}

export async function submitUnitQuiz(id, answers, token, durationSeconds = 0) {
  return request(`/units/${id}/quiz/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ answers, durationSeconds })
  });
}

export async function fetchReviewQuiz(token) {
  return request('/units/review-quiz', { headers: { Authorization: `Bearer ${token}` } });
}

export async function submitReviewQuiz(answers, questionIds, token, durationSeconds = 0) {
  return request('/units/review-quiz/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ answers, questionIds, durationSeconds })
  });
}

export async function fetchDashboard(token) {
  return request('/dashboard', { headers: { Authorization: `Bearer ${token}` } });
}

export async function fetchProfile(token) {
  return request('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
}

export async function fetchProgress(token) {
  return request('/progress', { headers: { Authorization: `Bearer ${token}` } });
}
