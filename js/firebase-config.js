
import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    getDatabase
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyBt60Dyo1iKMfsMgBW6a-cJAsSrzgmncyc",
    authDomain: "quizplanet-6cc60.firebaseapp.com",
    databaseURL: "https://quizplanet-6cc60-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "quizplanet-6cc60",
    storageBucket: "quizplanet-6cc60.firebasestorage.app",
    messagingSenderId: "199024122927",
    appId: "1:199024122927:web:e22f7d0d48d93518fdfada"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getDatabase(app);

export {
    app,
    auth,
    db
};
