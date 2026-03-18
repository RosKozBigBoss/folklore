document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('generation-form');
    const resultsDiv = document.getElementById('results');
    const loadingDiv = document.getElementById('loading');
    const statusSpan = document.getElementById('status');
    const scoreSpan = document.getElementById('score');
    const elementsUl = document.getElementById('elements');
    const playerDiv = document.getElementById('player');
    const historyBody = document.getElementById('history-body');
    const filterRegion = document.getElementById('filter-region');
    const filterFavorites = document.getElementById('filter-favorites');
    const sortAuthenticity = document.getElementById('sort-authenticity');

    let musicHistory = [];

    async function fetchHistory() {
        try {
            const response = await fetch('/api/history');
            if (!response.ok) throw new Error('Network response was not ok');
            musicHistory = await response.json();
            renderHistory();
        } catch (error) {
            console.error('Failed to fetch history:', error);
        }
    }

    async function toggleFavorite(id, currentStatus) {
        try {
            const response = await fetch(`/api/history/${id}/favorite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_favorite: !currentStatus }),
            });
            if (response.ok) {
                fetchHistory(); // Refresh
            }
        } catch (error) {
            console.error('Failed to toggle favorite:', error);
        }
    }

    function renderHistory() {
        let filteredHistory = [...musicHistory];

        // Filter by Region
        if (filterRegion.value !== 'All') {
            filteredHistory = filteredHistory.filter(item => item.region === filterRegion.value);
        }

        // Filter by Favorites
        if (filterFavorites.value === 'only') {
            filteredHistory = filteredHistory.filter(item => item.is_favorite === 1);
        }

        // Sort by Authenticity
        filteredHistory.sort((a, b) => {
            if (sortAuthenticity.value === 'asc') return a.score - b.score;
            return b.score - a.score;
        });

        historyBody.innerHTML = '';
        filteredHistory.forEach(item => {
            const row = document.createElement('tr');

            const favIcon = item.is_favorite ? '★' : '☆';
            const favClass = item.is_favorite ? 'active' : '';

            row.innerHTML = `
                <td>
                    <button class="favorite-btn ${favClass}" onclick="window.toggleFav(${item.id}, ${item.is_favorite})">${favIcon}</button>
                </td>
                <td>
                    <div style="max-width: 250px; font-size: 0.9rem;">${item.description || 'No description'}</div>
                    <div style="font-size: 0.7rem; color: #888;">${new Date(item.created_at).toLocaleString()}</div>
                </td>
                <td><span class="badge">${item.region}</span></td>
                <td><strong>${item.score}%</strong></td>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <audio controls src="${item.audioUrl}"></audio>
                        <a href="${item.audioUrl}" download class="download-link" title="Download Music">💾</a>
                    </div>
                </td>
            `;
            historyBody.appendChild(row);
        });
    }

    // Expose toggleFav to window for the onclick handler
    window.toggleFav = toggleFavorite;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        resultsDiv.style.display = 'none';
        loadingDiv.style.display = 'block';

        const formData = new FormData(form);
        const instruments = Array.from(formData.getAll('instruments'));
        const data = {
            description: formData.get('description'),
            region: formData.get('region'),
            instruments,
            rhythm: formData.get('rhythm'),
            duration: formData.get('duration'),
            authenticity: formData.get('authenticity'),
            style: formData.get('style'),
        };

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error('Network response was not ok');
            const result = await response.json();

            loadingDiv.style.display = 'none';
            resultsDiv.style.display = 'block';

            statusSpan.textContent = result.status;
            scoreSpan.textContent = result.score;
            elementsUl.innerHTML = '';
            result.elements.forEach(element => {
                const li = document.createElement('li');
                li.textContent = element;
                elementsUl.appendChild(li);
            });
            playerDiv.innerHTML = `
                <audio controls src="${result.audioUrl}" autoplay></audio>
                <div style="margin-top: 10px;">
                    <a href="${result.audioUrl}" download class="download-link">Click here to download your track</a>
                </div>
            `;

            fetchHistory(); // Refresh history
        } catch (error) {
            loadingDiv.style.display = 'none';
            alert('Generation failed. Please try again.');
            console.error('Error:', error);
        }
    });

    filterRegion.addEventListener('change', renderHistory);
    filterFavorites.addEventListener('change', renderHistory);
    sortAuthenticity.addEventListener('change', renderHistory);

    fetchHistory(); // Initial fetch
});
