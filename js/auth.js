/**
 * auth.js — Google OAuth2 Authentication
 * Uses Google Identity Services (GIS) for client-side token flow
 */

const Auth = (() => {
  let tokenClient = null;
  let accessToken = null;
  let onAuthCallback = null;

  /**
   * Initialize the Google Identity Services token client
   */
  function init(clientId, callback) {
    onAuthCallback = callback;

    // Check for existing valid token
    const storedToken = localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    const storedExpiry = localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN_EXPIRY);

    if (storedToken && storedExpiry && Date.now() < parseInt(storedExpiry)) {
      accessToken = storedToken;
      if (onAuthCallback) onAuthCallback(true);
      return;
    }

    // Initialize GIS token client
    if (typeof google !== 'undefined' && google.accounts) {
      _createTokenClient(clientId);
    } else {
      // GIS library not yet loaded; wait for it
      window._gisInitClientId = clientId;
    }
  }

  function _createTokenClient(clientId) {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: CONFIG.SCOPES,
      callback: _handleTokenResponse,
    });
  }

  /**
   * Called when GIS library finishes loading (from index.html onload)
   */
  function onGisLoaded() {
    const clientId = localStorage.getItem(CONFIG.STORAGE_KEYS.CLIENT_ID) || window._gisInitClientId;
    if (clientId && !tokenClient) {
      _createTokenClient(clientId);
    }
  }

  /**
   * Handle token response from Google
   */
  function _handleTokenResponse(response) {
    if (response.error) {
      console.error('Auth error:', response.error);
      UI.showToast('Authentication failed: ' + response.error, 'error');
      if (onAuthCallback) onAuthCallback(false);
      return;
    }

    accessToken = response.access_token;
    const expiresIn = response.expires_in || 3600;
    const expiryTime = Date.now() + (expiresIn * 1000);

    localStorage.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN_EXPIRY, expiryTime.toString());

    if (onAuthCallback) onAuthCallback(true);
  }

  /**
   * Trigger the Google sign-in popup
   */
  function signIn() {
    const clientId = localStorage.getItem(CONFIG.STORAGE_KEYS.CLIENT_ID);
    if (!clientId) {
      UI.showToast('Please enter your Google Client ID in Settings first', 'warning');
      return;
    }

    if (!tokenClient) {
      _createTokenClient(clientId);
    }

    // Prompt for consent
    tokenClient.requestAccessToken({ prompt: 'consent' });
  }

  /**
   * Revoke the token and sign out
   */
  function signOut() {
    if (accessToken) {
      google.accounts.oauth2.revoke(accessToken, () => {
        console.log('Token revoked');
      });
    }
    accessToken = null;
    localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN_EXPIRY);
    if (onAuthCallback) onAuthCallback(false);
  }

  /**
   * Get the current access token
   */
  function getToken() {
    // Check expiry
    const expiry = localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN_EXPIRY);
    if (expiry && Date.now() >= parseInt(expiry)) {
      accessToken = null;
      localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN_EXPIRY);
      UI.showToast('Session expired. Please sign in again.', 'warning');
      return null;
    }
    return accessToken;
  }

  /**
   * Check if user is authenticated
   */
  function isAuthenticated() {
    return !!getToken();
  }

  /**
   * Make an authenticated fetch request
   */
  async function fetchWithAuth(url) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.status === 401) {
      signOut();
      throw new Error('Token expired');
    }

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `API error: ${response.status}`);
    }

    return response.json();
  }

  return {
    init,
    onGisLoaded,
    signIn,
    signOut,
    getToken,
    isAuthenticated,
    fetchWithAuth,
  };
})();
