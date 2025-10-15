// Game Selection Handler
const gameCards = document.querySelectorAll('.game-card:not(.coming-soon)');

gameCards.forEach(card => {
    card.addEventListener('click', () => {
        const game = card.dataset.game;
        
        if (game === 'truth-or-dare') {
            window.location.href = 'index.html';
        } else if (game === 'never-have-i-ever') {
            window.location.href = 'never-have-i-ever.html';
        } else if (game === 'most-likely-to') {
            window.location.href = 'most-likely-to.html';
        } else if (game === 'finish-sentence') {
            window.location.href = 'finish-sentence.html';
        } else if (game === 'would-you-rather') {
            window.location.href = 'would-you-rather.html';
        } else if (game === 'are-you-smarter') {
            window.location.href = 'are-you-smarter.html';
        } else if (game === 'joker') {
            window.location.href = 'joker.html';
        }
    });
});

// Add hover sound effect if soundManager is available
if (typeof soundManager !== 'undefined') {
    gameCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            soundManager.play('click');
        });
    });
}
