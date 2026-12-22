export async function api(url, method, body) {
  const options = {
    method: method || 'GET',
    credentials: 'same-origin',
  };
  if (body) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, options);
  } catch (e) {
    const error = new Error('Cannot reach the server. Check your connection.');
    error.status = 0;
    throw error;
  }

  let data = {};
  try {
    data = await res.json();
  } catch (e) {
  }

  if (!res.ok) {
    const error = new Error(data.error || 'Request failed (' + res.status + ').');
    error.status = res.status;
    throw error;
  }
  return data;
}
