const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export const extractUsers = (payload) => {
  if (Array.isArray(payload)) return payload;

  if (isObject(payload)) {
    for (const candidate of [payload.users, payload.data]) {
      if (Array.isArray(candidate)) return candidate;
      if (isObject(candidate)) {
        if (Array.isArray(candidate.users)) return candidate.users;
        if (Array.isArray(candidate.data)) return candidate.data;
      }
    }
  }

  if (typeof payload === 'string' && /<(?:!doctype\s+html|html)\b/i.test(payload.trimStart())) {
    throw new Error(
      'The users API returned HTML instead of JSON. Check the Netlify API proxy and confirm the Render backend is deployed.'
    );
  }

  throw new Error(
    'Unexpected users API response. Expected a JSON array or an object containing a users or data array.'
  );
};
