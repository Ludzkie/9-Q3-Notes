(function () {
    const AUTH_STORAGE_KEY = "crh_auth_session";
    const currentPath = window.location.pathname.split("/").pop() || "index.html";

    function getSession() {
        try {
            const raw = sessionStorage.getItem(AUTH_STORAGE_KEY) || localStorage.getItem(AUTH_STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.authenticated || !parsed.username) return null;
            if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
                clearSession();
                return null;
            }
            return parsed;
        } catch (err) {
            return null;
        }
    }

    function clearSession() {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
        localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    const session = getSession();

    if (currentPath === "login.html") {
        if (session) {
            const nextPage = sessionStorage.getItem("crh_redirect_after_login") || "index.html";
            sessionStorage.removeItem("crh_redirect_after_login");
            window.location.replace(nextPage);
        }
        return;
    }

    if (!session) {
        const target = currentPath + window.location.search + window.location.hash;
        sessionStorage.setItem("crh_redirect_after_login", target);
        window.location.replace("login.html");
    }

    window.ClassReviewerAuth = {
        getSession,
        logout: function () {
            clearSession();
            window.location.replace("login.html");
        }
    };
})();
