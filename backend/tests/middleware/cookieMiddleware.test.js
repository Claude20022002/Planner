import { jest } from "@jest/globals";
import { ACCESS_COOKIE, CSRF_COOKIE, REFRESH_COOKIE } from "../../config/authCookies.js";
import { parseCookies } from "../../middleware/cookieMiddleware.js";

// QUA-19 : lecture de l'en-tête Cookie dans un objet sans prototype, avec un décodage tolérant.

const lire = (cookie) => {
    const req = { headers: cookie === undefined ? {} : { cookie } };
    const next = jest.fn();
    parseCookies(req, {}, next);
    return { cookies: req.cookies, next };
};

test("une valeur mal encodée reste brute et ne bloque pas la lecture des autres cookies", () => {
    const { cookies, next } = lire("casse=%E0%A4%A; ordinaire=valeur");
    expect(next).toHaveBeenCalledTimes(1);
    expect(cookies.casse).toBe("%E0%A4%A");
    expect(cookies.ordinaire).toBe("valeur");
});

test("un cookie nommé comme une propriété de Object.prototype reste une donnée propre", () => {
    const { cookies } = lire("__proto__=a; constructor=b; toString=c");
    expect(Object.getPrototypeOf(cookies)).toBeNull();
    expect(Object.keys(cookies).sort()).toEqual(["__proto__", "constructor", "toString"]);
    expect(cookies.constructor).toBe("b");
});

test("les cookies de Planner se lisent comme avant, valeurs décodées", () => {
    const { cookies } = lire(`${ACCESS_COOKIE}=a%2Eb%3Dc; ${REFRESH_COOKIE}=jeton==; ${CSRF_COOKIE}=x%20y`);
    expect(cookies[ACCESS_COOKIE]).toBe("a.b=c");
    expect(cookies[REFRESH_COOKIE]).toBe("jeton==");
    expect(cookies[CSRF_COOKIE]).toBe("x y");
});

test("sans en-tête Cookie, l'objet est vide et sans prototype", () => {
    const { cookies, next } = lire(undefined);
    expect(next).toHaveBeenCalledTimes(1);
    expect(Object.keys(cookies)).toEqual([]);
    expect(Object.getPrototypeOf(cookies)).toBeNull();
});
