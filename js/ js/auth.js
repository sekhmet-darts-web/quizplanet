
import { auth } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    signInAnonymously,
    signOut,
    onAuthStateChanged,
    setPersistence,
    browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const ADMIN_UID = "9hDJ9rlYbTZO3cmVEJE5IhXd4at2";

async function loginAdmin(email, password) {

    await setPersistence(
        auth,
        browserLocalPersistence
    );

    const result = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
    );

    if (result.user.uid !== ADMIN_UID) {

        await signOut(auth);

        throw new Error(
            "Ce compte ne possède pas les droits administrateur."
        );
    }

    return result.user;
}

async function loginPlayer() {

    await setPersistence(
        auth,
        browserLocalPersistence
    );

    await auth.authStateReady();

    if (auth.currentUser) {
        return auth.currentUser;
    }

    const result = await signInAnonymously(auth);

    return result.user;
}

async function logout() {

    await signOut(auth);
}

function watchAuth(callback) {

    return onAuthStateChanged(auth, callback);
}

function isAdmin(user = auth.currentUser) {

    return Boolean(
        user &&
        !user.isAnonymous &&
        user.uid === ADMIN_UID
    );
}

function getCurrentUser() {

    return auth.currentUser;
}

function getAuthError(error) {

    switch (error.code) {

        case "auth/invalid-email":
            return "Adresse e-mail invalide.";

        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return "Adresse e-mail ou mot de passe incorrect.";

        case "auth/user-disabled":
            return "Ce compte est désactivé.";

        case "auth/too-many-requests":
            return "Trop de tentatives. Réessayez plus tard.";

        case "auth/network-request-failed":
            return "Vérifiez votre connexion Internet.";

        case "auth/operation-not-allowed":
            return "Cette méthode de connexion est désactivée.";

        default:
            return error.message ||
                "Une erreur est survenue.";
    }
}

export {
    loginAdmin,
    loginPlayer,
    logout,
    watchAuth,
    isAdmin,
    getCurrentUser,
    getAuthError
};
