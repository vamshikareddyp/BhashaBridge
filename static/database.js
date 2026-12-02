
// ========================================
// BHASHABRIDGE - DATABASE CONNECTION
// ========================================

// Save a quiz result when the quiz result panel appears.
const quizResultPanel = document.getElementById("quizResult");
const finalScoreElement = document.getElementById("finalScore");

if (quizResultPanel && finalScoreElement) {
    let quizResultWasVisible = false;

    const quizObserver = new MutationObserver(() => {
        const isVisible = !quizResultPanel.hidden;

        if (!isVisible) {
            quizResultWasVisible = false;
            return;
        }

        // Save only once for each completed quiz.
        if (quizResultWasVisible) return;
        quizResultWasVisible = true;

        const scoreText = finalScoreElement.textContent.trim();

        // Supports formats such as "4 / 5" or "4 out of 5".
        const numbers = scoreText.match(/\d+/g);

        if (!numbers || numbers.length < 2) {
            console.warn("Could not read the final quiz score:", scoreText);
            return;
        }

        const score = Number(numbers[0]);
        const totalQuestions = Number(numbers[1]);

        fetch("/api/save-quiz-score", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                score: score,
                total_questions: totalQuestions
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log("Quiz score saved to database.");
            } else {
                console.error("Quiz score was not saved:", data.error);
            }
        })
        .catch(error => {
            console.error("Database connection error:", error);
        });
    });

    quizObserver.observe(quizResultPanel, {
        attributes: true,
        attributeFilter: ["hidden"],
        childList: true,
        subtree: true,
        characterData: true
    });
}


// ========================================
// SAVE TELUGU WORD PRACTICE ATTEMPTS
// ========================================

const wordOptionsContainer = document.getElementById("wordOptions");
const practiceWordElement = document.getElementById("practiceWord");

// This list matches the Telugu words in Stage 5.
const correctWordAnswers = {
    "నీరు": "Water",
    "పుస్తకం": "Book",
    "ఇల్లు": "House",
    "పువ్వు": "Flower",
    "సూర్యుడు": "Sun"
};

if (wordOptionsContainer && practiceWordElement) {
    wordOptionsContainer.addEventListener("click", function(event) {
        const clickedButton = event.target.closest("button");

        if (!clickedButton || !wordOptionsContainer.contains(clickedButton)) {
            return;
        }

        const teluguWord = practiceWordElement.textContent.trim();
        const selectedAnswer = clickedButton.textContent.trim();
        const correctAnswer = correctWordAnswers[teluguWord];

        if (!correctAnswer) {
            console.warn("No answer mapping found for:", teluguWord);
            return;
        }

        fetch("/api/save-word-practice", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                telugu_word: teluguWord,
                selected_answer: selectedAnswer,
                correct_answer: correctAnswer
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log("Word practice attempt saved to database.");
            } else {
                console.error("Word practice was not saved:", data.error);
            }
        })
        .catch(error => {
            console.error("Database connection error:", error);
        });
    });
}

console.log("BhashaBridge database features loaded.");
