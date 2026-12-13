
const GAMES = [
    {
        id: "quiz",
        name: "Quiz classique",
        icon: "🧠",
        sound: false,
        available: false
    },
    {
        id: "blindtest",
        name: "Blind test musical",
        icon: "🎵",
        sound: true,
        available: false
    },
    {
        id: "champions",
        name: "Duel des champions",
        icon: "🏆",
        sound: false,
        available: false
    },
    {
        id: "million",
        name: "Le Million",
        icon: "💰",
        sound: false,
        available: false
    },
    {
        id: "buzzer",
        name: "Buzzer",
        icon: "⚡",
        sound: false,
        available: false
    },
    {
        id: "price",
        name: "Le Juste Montant",
        icon: "🎯",
        sound: false,
        available: false
    },
    {
        id: "throne",
        name: "Le Trône",
        icon: "👑",
        sound: false,
        available: false
    },
    {
        id: "survey",
        name: "L'Avis du public",
        icon: "👥",
        sound: false,
        available: false
    },
    {
        id: "survivor",
        name: "Survivant",
        icon: "🔥",
        sound: false,
        available: false
    },
    {
        id: "truefalse",
        name: "Vrai ou faux",
        icon: "❓",
        sound: false,
        available: false
    },
    {
        id: "image",
        name: "Image mystère",
        icon: "🖼️",
        sound: false,
        available: false
    },
    {
        id: "sound",
        name: "Bruit mystère",
        icon: "🔊",
        sound: true,
        available: false
    },
    {
        id: "word",
        name: "Mot mystère",
        icon: "🔤",
        sound: false,
        available: false
    },
    {
        id: "lyrics",
        name: "Paroles mystères",
        icon: "🎤",
        sound: true,
        available: false
    }
];

function getGame(id) {
    return GAMES.find(game => game.id === id);
}

function getDefaultGames() {
    return Object.fromEntries(
        GAMES.map(game => [game.id, true])
    );
}

function isSilentMode(settings, now = Date.now()) {

    if (!settings?.silentMode) {
        return false;
    }

    const until = Number(settings.silentUntil || 0);

    return until === 0 || until > now;
}

function getAllowedGames(settings, now = Date.now()) {

    if (!settings || settings.mode === "closed") {
        return [];
    }

    const silent = isSilentMode(settings, now);

    return GAMES.filter(game => {

        if (!game.available) {
            return false;
        }

        if (settings.games?.[game.id] !== true) {
            return false;
        }

        if (silent && game.sound) {
            return false;
        }

        return true;
    });
}

export {
    GAMES,
    getGame,
    getDefaultGames,
    isSilentMode,
    getAllowedGames
};
