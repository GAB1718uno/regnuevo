"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSessionToken = exports.clearSessionCookie = exports.setSessionCookie = exports.SESSION_COOKIE_NAME = void 0;
exports.SESSION_COOKIE_NAME = "cementereact_session";
const sessionCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
};
function setSessionCookie(res, token) {
    res.cookie(exports.SESSION_COOKIE_NAME, token, Object.assign(Object.assign({}, sessionCookieOptions), { maxAge: 60 * 24 * 60 * 60 * 1000 }));
}
exports.setSessionCookie = setSessionCookie;
function clearSessionCookie(res) {
    res.clearCookie(exports.SESSION_COOKIE_NAME, sessionCookieOptions);
}
exports.clearSessionCookie = clearSessionCookie;
function getSessionToken(cookieHeader) {
    const prefix = `${exports.SESSION_COOKIE_NAME}=`;
    const cookie = cookieHeader === null || cookieHeader === void 0 ? void 0 : cookieHeader.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix));
    if (!cookie)
        return undefined;
    try {
        return decodeURIComponent(cookie.slice(prefix.length)) || undefined;
    }
    catch (_a) {
        return undefined;
    }
}
exports.getSessionToken = getSessionToken;
//# sourceMappingURL=sessionCookie.js.map