// dailyQuote.js

// Array of quotes
const quotes = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Success is not the key to happiness. Happiness is the key to success.", author: "Albert Schweitzer" },
    { text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
    { text: "Life is 10% what happens to us and 90% how we react to it.", author: "Charles R. Swindoll" },
    { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
    { text: "The day the soldiers stop bringing you their problems is the day you stopped leading them. They have either lost confidence that you can help them or concluded that you do not care. Either case is a failure of leadership.", author: "Colin Powell" },
    { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
    { text: "You miss 100% of the shots you don’t take.", author: "Wayne Gretzky" },
    { text: "Whether you think you can or you think you can't, you're right.", author: "Henry Ford" },
    { text: "The mind is everything. What you think you become.", author: "Buddha" },
    { text: "Act as if what you do makes a difference. It does.", author: "William James" },
    { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Everything you’ve ever wanted is on the other side of fear.", author: "George Addair" },
    { text: "Opportunities don't happen. You create them.", author: "Chris Grosser" },
    { text: "I find that the harder I work, the more luck I seem to have.", author: "Thomas Jefferson" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "What we fear doing most is usually what we most need to do.", author: "Tim Ferriss" },
    { text: "Limit your 'always' and your 'nevers.'", author: "Amy Poehler" },
    { text: "We become what we think about.", author: "Earl Nightingale" },
    { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "Success is walking from failure to failure with no loss of enthusiasm.", author: "Winston S. Churchill" },
    { text: "You have to be at your strongest when you're feeling at your weakest.", author: "Zachary Scott" },
    { text: "If you can dream it, you can do it.", author: "Walt Disney" },
    { text: "Keep your face always toward the sunshine—and shadows will fall behind you.", author: "Walt Whitman" },
    { text: "The only way to achieve the impossible is to believe it is possible.", author: "Charles Kingsleigh" },
    { text: "Let the young man in his desperation go out and hunt. If he kills the elephant, his poverty ends. If the elephant kills him, his poverty ends.", author: "African Proverb" },
    { text: "Success is not in what you have, but who you are.", author: "Bo Bennett" },
    { text: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein" },
    { text: "Do not wait to strike till the iron is hot, but make it hot by striking.", author: "William Butler Yeats" },
    { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
    { text: "Perseverance is not a long race; it is many short races one after the other.", author: "Walter Elliot" },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
    { text: "Success is not how high you have climbed, but how you make a positive difference to the world.", author: "Roy T. Bennett" },
    { text: "There are no solutions only trade offs. But you trade to get the best trade off you can, and thats all you can hope for.", author: "Thomas Sowell" },
    { text: "The only man who never makes mistakes is the man who never does anything.", author: "Theodore Roosevelt" },
    { text: "It’s only a dream if you leave it in the pillow", author: "Chuck Demmings" },
    { text: "Eventually you gotta pull the trigger. Just make sure you know why", author: "Bangalore"},
    { text: "Anything in life worth having is worth going through the trouble to get.", author: "My Dad"},
    { text: "I have no special talents. I am only passionately curious. -Albert Einstein", author: "Albert Einstein"},
    { text: "The blueprint, believing in yourself, the cheat code, discipline and consistency.", author: "Anonymous"},
    
];

// Small seeded random number generator (mulberry32). Math.random() can't be
// seeded, and every visitor has to get the same shuffle, so the same seed
// must always produce the same sequence of numbers.
function seededRandom(seed) {
    let a = seed >>> 0;
    return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// The order the quotes are shown in during one cycle: the positions
// 0..quotes.length-1, shuffled (Fisher-Yates) using the cycle number as the
// seed. Same cycle number in, same order out, for everyone.
function shuffledOrder(cycle) {
    const order = quotes.map((_, i) => i);
    const random = seededRandom(cycle);
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
}

// Function to get the quote for a date (today unless a date is passed in).
// Every quote is shown once, in a shuffled order, before any quote repeats;
// then the list is reshuffled into a new order for the next cycle.
function getDailyQuote(date = new Date()) {
    // Whole days since a fixed start date (Dec 31, 2025), so the count keeps
    // climbing forever instead of resetting every January 1.
    // Counted via Date.UTC so a daylight-saving shift can't make two
    // consecutive days resolve to the same quote.
    const dayCount = Math.floor(
        (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
         Date.UTC(2025, 11, 31)) / 86400000
    );
    const cycle = Math.floor(dayCount / quotes.length);  // which pass through the list
    const position = dayCount % quotes.length;           // how far into that pass

    const order = shuffledOrder(cycle);
    // If this cycle would open with the quote the previous cycle closed on,
    // swap the first two so the same quote never shows two days running.
    if (cycle > 0 && order.length > 2) {
        const previous = shuffledOrder(cycle - 1);
        if (order[0] === previous[previous.length - 1]) {
            [order[0], order[1]] = [order[1], order[0]];
        }
    }
    return quotes[order[position]];
}

// Function to display the quote
function displayQuote() {
    const quote = getDailyQuote();
    document.getElementById("quote-text").innerText = `"${quote.text}"`;
    document.getElementById("quote-author").innerText = `- ${quote.author}`;
}

// Call displayQuote when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", displayQuote);
