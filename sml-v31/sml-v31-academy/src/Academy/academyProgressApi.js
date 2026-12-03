import { getAccessToken, signIn } from '../Client/clientApi.js';

const ENDPOINT = '/.netlify/functions/academy-progress';
let saveQueue = Promise.resolve();

async function request(method, progress) {
  const token = await getAccessToken();
  let response;
  try {
    response = await fetch(ENDPOINT, {
      method,
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/json',
        ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(method === 'POST' ? { body: JSON.stringify({ progress }) } : {}),
      cache: 'no-store',
      credentials: 'omit',
    });
  } catch {
    const error = new Error('request-failed');
    error.code = 'request-failed';
    throw error;
  }

  if (response.status === 401) {
    const error = new Error('unauthenticated');
    error.code = 'unauthenticated';
    throw error;
  }
  if (response.status === 403) {
    const error = new Error('forbidden');
    error.code = 'forbidden';
    throw error;
  }
  if (response.status === 409) {
    const error = new Error('account-link-conflict');
    error.code = 'account-link-conflict';
    throw error;
  }
  if (!response.ok) {
    const error = new Error('request-failed');
    error.code = response.status === 400 ? 'invalid-progress' : 'request-failed';
    throw error;
  }

  return response.json();
}

export const getAcademyProgress = () => request('GET');
export function saveAcademyProgress(progress) {
  saveQueue = saveQueue.catch(() => {}).then(() => request('POST', progress));
  return saveQueue;
}
export { signIn };
