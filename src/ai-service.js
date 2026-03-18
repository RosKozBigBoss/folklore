// Mock AI Music Generation Service

const regionMapping = {
    'Shop': 'Шопски регион',
    'Pirin': 'Пирински регион',
    'Thracian': 'Тракийски регион',
    'Rhodope': 'Родопски регион',
    'Northern': 'Северен регион'
};

function generateMusic(options) {
    return new Promise((resolve) => {
        // Simulate a delay for music generation (e.g., 3 seconds)
        setTimeout(() => {
            const score = 70 + Math.floor(Math.random() * 20); // Random score between 70-89
            const regionDisplayName = regionMapping[options.region] || options.region;
            const result = {
                status: 'Завършено',
                score: score,
                elements: [
                    'Танцови модели: Хоро',
                    `Регионални характеристики: ${regionDisplayName}`,
                    'Културен контекст: Празненство'
                ],
                audioUrl: '/audio/mock-music.mp3'
            };
            resolve(result);
        }, 3000);
    });
}

module.exports = { generateMusic };
