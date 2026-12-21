// AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { registerAuthHandlers } from "../api/client";
import { refreshAccessToken } from "../api/auth";
import { fetchMyAccount } from "../api/account";
import { fetchTerms } from "../api/terms";
import { needsTermsConsent } from "../utils/termConsent";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [fetchedRole, setFetchedRole] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  // fetchedRole이 어떤 accessToken 기준으로 확정됐는지 기록한다. isRoleLoading을 effect 안에서
  // setState로 관리하면, accessToken이 막 바뀐 바로 그 렌더에서는 아직 반영 전이라 한 틱 새어나간다.
  // 렌더 중에 값을 직접 비교해서 계산하면 그 틈이 생기지 않는다.
  const [resolvedToken, setResolvedToken] = useState(null);

  useEffect(() => {
    registerAuthHandlers({ setAccessToken });
  }, []);

  useEffect(() => {
    refreshAccessToken()
      .then(token => setAccessToken(token))
      .catch(() => {})
      .finally(() => setIsInitialized(true));
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!accessToken) {
        if (!cancelled) {
          setFetchedRole(null);
          setResolvedToken(null);
        }
        return;
      }

      try {
        const [account, terms] = await Promise.all([
          fetchMyAccount(accessToken),
          // 약관 조회에 실패해도 로그인 상태 판단까지 막지는 않는다.
          fetchTerms(accessToken).catch(() => null),
        ]);
        // 개정된 필수 약관에 아직 동의하지 않았다면, 서버가 토큰 권한을 낮추는 것과 같이 "약관 미동의"로 다룬다.
        if (!cancelled) setFetchedRole(needsTermsConsent(terms) ? 'BEFORE_AGREED' : account.userRole);
      } catch {
        if (!cancelled) setFetchedRole(null);
      } finally {
        if (!cancelled) setResolvedToken(accessToken);
      }
    })();

    return () => { cancelled = true; };
  }, [accessToken]);

  const userRole = accessToken ? fetchedRole : null;
  const isRoleLoading = Boolean(accessToken) && resolvedToken !== accessToken;

  return (
    <AuthContext.Provider value={{ accessToken, setAccessToken, userRole, setUserRole: setFetchedRole, isInitialized, isRoleLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}