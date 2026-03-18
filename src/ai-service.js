// Mock AI Music Generation Service

function generateMusic(options) {
    return new Promise((resolve) => {
        // Simulate a delay for music generation (e.g., 3 seconds)
        setTimeout(() => {
            const { region, instruments, authenticity, rhythm } = options;

            // Calculate base authenticity score
            let baseScore = 65 + Math.floor(Math.random() * 15); // Base range 65-80

            // Influence score by user selections
            if (authenticity === 'High') baseScore += 10;
            if (authenticity === 'Low') baseScore -= 10;

            // Some regions might have higher authenticity for certain rhythms or instruments
            if (region === 'Shop' && rhythm === '11/8') baseScore += 5; // Shop region is known for 11/8 (Kopanitsa)
            if (region === 'Rhodope' && instruments.includes('gaida')) baseScore += 5; // Rhodope is famous for Kaba Gaida

            // Cap score at 100
            const score = Math.min(100, Math.max(0, baseScore));

            // Regional specific elements
            const regionalElements = {
                'Shop': ['Fast Tempo', 'Graovska Kopanitsa', 'Diaphonic Singing'],
                'Pirin': ['Melancholic Melodies', 'Slow Tambura', '7/8 Rhythm (Makedonsko)'],
                'Thracian': ['Rich Ornamentation', 'Virtuoso Kaval', 'Pravoto Horo'],
                'Rhodope': ['Deep Bass (Kaba Gaida)', 'Pentatonic Scale', 'Slow Folk Songs'],
                'Northern': ['Mixed Meters', 'Brass Influence', 'Dynamic Gadulka']
            };

            const result = {
                status: 'Completed',
                score: score,
                elements: [
                    `Style: ${options.style || 'Traditional'}`,
                    `Regional Characteristics: ${region}`,
                    ...(regionalElements[region] || ['Horo Patterns', 'Traditional Scale']),
                    `Instruments: ${instruments.join(', ')}`
                ],
                audioUrl: `/audio/${region.toLowerCase()}.mp3`
            };
            resolve(result);
        }, 3000);
    });
}

module.exports = { generateMusic };
