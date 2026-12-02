
// =====================================
// BHASHABRIDGE HOMEPAGE INTERACTIONS
// =====================================

// Homepage language selector

const languageSelect = document.getElementById("languageSelect");

const languageMessage = document.getElementById("languageMessage");

if (languageSelect && languageMessage) {

    languageSelect.addEventListener("change", function () {

        languageMessage.textContent =
            "Great! Your preferred language is " +
            languageSelect.value + ". Happy learning!";

    });

}


// Mobile navigation

const menuToggle = document.getElementById("menuToggle");

const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        navLinks.classList.toggle("show");

    });

    document.querySelectorAll(".nav-links a").forEach(function (link) {

        link.addEventListener("click", function () {

            navLinks.classList.remove("show");

        });

    });

}


// =====================================
// BHASHABRIDGE TRANSLATOR
// =====================================

const sourceLanguage =
    document.getElementById("sourceLanguage");

const targetLanguage =
    document.getElementById("targetLanguage");

const inputText =
    document.getElementById("inputText");

const translatedText =
    document.getElementById("translatedText");

const translateButton =
    document.getElementById("translateButton");


// Only run translator code on translator page

if (
    sourceLanguage &&
    targetLanguage &&
    inputText &&
    translatedText &&
    translateButton
) {

    const swapButton =
        document.getElementById("swapLanguages");

    const clearButton =
        document.getElementById("clearText");

    const copyButton =
        document.getElementById("copyTranslation");

    const sourceLabel =
        document.getElementById("sourceLabel");

    const targetLabel =
        document.getElementById("targetLabel");

    const characterCount =
        document.getElementById("characterCount");

    const translationMessage =
        document.getElementById("translationMessage");

    const translationStatus =
        document.getElementById("translationStatus");


    // Update language labels

    function updateLanguageLabels() {

        sourceLabel.textContent = sourceLanguage.value;

        targetLabel.textContent = targetLanguage.value;

    }


    sourceLanguage.addEventListener("change", updateLanguageLabels);

    targetLanguage.addEventListener("change", updateLanguageLabels);


    // Swap languages

    swapButton.addEventListener("click", function () {

        const previousSource = sourceLanguage.value;

        sourceLanguage.value = targetLanguage.value;

        targetLanguage.value = previousSource;

        updateLanguageLabels();

        // Move existing text to the opposite box

        const previousInput = inputText.value;

        const previousOutput = translatedText.textContent;

        if (
            previousOutput !== "Your translated text will appear here..." &&
            previousOutput !== "Translating..."
        ) {

            inputText.value = previousOutput;

            translatedText.textContent = previousInput;

        }

        updateCharacterCount();

        translationStatus.textContent = "Languages swapped";

    });


    // Character counter

    function updateCharacterCount() {

        characterCount.textContent =
            inputText.value.length + " / 3000";

    }


    inputText.addEventListener("input", updateCharacterCount);


    // Clear input

    clearButton.addEventListener("click", function () {

        inputText.value = "";

        translatedText.textContent =
            "Your translated text will appear here...";

        translationMessage.textContent =
            "Enter text to begin translation.";

        translationStatus.textContent = "Ready to translate";

        updateCharacterCount();

    });


    // Translate text using Flask and Gemini

    translateButton.addEventListener("click", async function () {

        const text = inputText.value.trim();

        const source = sourceLanguage.value;

        const target = targetLanguage.value;


        if (!text) {

            translationMessage.textContent =
                "Please enter some text first.";

            inputText.focus();

            return;

        }


        if (source === target) {

            translationMessage.textContent =
                "Please choose two different languages.";

            return;

        }


        translateButton.disabled = true;

        translateButton.textContent = "Translating...";

        translatedText.textContent = "Translating...";

        translationMessage.textContent =
            "Your AI translation is being prepared.";

        translationStatus.textContent = "Please wait";


        try {

            const response = await fetch("/api/translate", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    text: text,

                    source_language: source,

                    target_language: target

                })

            });


            const data = await response.json();


            if (!response.ok) {

                throw new Error(
                    data.error || "Translation failed."
                );

            }


            translatedText.textContent = data.translated_text;

            translationMessage.textContent =
                "Translation completed successfully!";

            translationStatus.textContent =
                "Translated to " + target;


        } catch (error) {

            translatedText.textContent =
                "Unable to translate this text.";

            translationMessage.textContent =
                error.message;

            translationStatus.textContent =
                "Translation failed";

        } finally {

            translateButton.disabled = false;

            translateButton.textContent = "✨ Translate with AI";

        }

    });


    // Copy translated text

    copyButton.addEventListener("click", async function () {

        const result = translatedText.textContent;

        if (
            !result ||
            result === "Your translated text will appear here..." ||
            result === "Translating..." ||
            result === "Unable to translate this text."
        ) {

            translationMessage.textContent =
                "There is no translation to copy.";

            return;

        }


        try {

            await navigator.clipboard.writeText(result);

            translationMessage.textContent =
                "Translation copied successfully!";

        } catch (error) {

            translationMessage.textContent =
                "Copy failed. Please select and copy the text manually.";

        }

    });

}


console.log("BhashaBridge application loaded successfully.");


// =====================================
// BHASHABRIDGE AI LEARNING ASSISTANT
// =====================================

const learningMode = document.getElementById("learningMode");
const learningLanguage = document.getElementById("learningLanguage");
const learningInput = document.getElementById("learningInput");
const learningOutput = document.getElementById("learningOutput");
const learningButton = document.getElementById("learningButton");
const learningMessage = document.getElementById("learningMessage");
const learningInputLabel = document.getElementById("learningInputLabel");
const learningCharacterCount = document.getElementById("learningCharacterCount");
const copyLearningResult = document.getElementById("copyLearningResult");

if (
    learningMode &&
    learningLanguage &&
    learningInput &&
    learningOutput &&
    learningButton
) {

    // Change input label and placeholder based on activity
    function updateLearningMode() {

        const mode = learningMode.value;

        if (mode === "explain") {
            learningInputLabel.textContent = "Enter your topic or question";
            learningInput.placeholder =
                "Example: Explain photosynthesis in simple words...";
        }

        else if (mode === "summarize") {
            learningInputLabel.textContent = "Paste your study notes";
            learningInput.placeholder =
                "Paste the paragraph or notes you want to summarize...";
        }

        else {
            learningInputLabel.textContent = "Enter a topic for your quiz";
            learningInput.placeholder =
                "Example: Create a quiz about the solar system...";
        }
    }

    learningMode.addEventListener("change", updateLearningMode);


    // Character counter
    learningInput.addEventListener("input", function () {

        learningCharacterCount.textContent =
            learningInput.value.length + " / 3000";

    });


    // Generate learning response
    learningButton.addEventListener("click", async function () {

        const text = learningInput.value.trim();
        const mode = learningMode.value;
        const language = learningLanguage.value;

        if (!text) {
            learningMessage.textContent =
                "Please enter a topic, question or notes first.";

            learningInput.focus();
            return;
        }

        learningButton.disabled = true;
        learningButton.textContent = "Generating...";
        learningOutput.textContent = "Your AI learning response is being prepared...";
        learningMessage.textContent =
            "Please wait while BhashaBridge prepares your response.";

        try {

            const response = await fetch("/api/learn", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    mode: mode,
                    language: language,
                    text: text
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Unable to generate a response."
                );
            }

            learningOutput.textContent = data.answer;

            learningMessage.textContent =
                "Your learning response is ready!";

        }

        catch (error) {

            learningOutput.textContent =
                "Unable to generate your learning response.";

            learningMessage.textContent = error.message;

        }

        finally {

            learningButton.disabled = false;
            learningButton.textContent =
                "✨ Generate Learning Response";

        }

    });


    // Copy result
    if (copyLearningResult) {

        copyLearningResult.addEventListener("click", async function () {

            const result = learningOutput.textContent;

            if (
                !result ||
                result === "Your explanation, summary or quiz will appear here." ||
                result === "Your AI learning response is being prepared..." ||
                result === "Unable to generate your learning response."
            ) {
                learningMessage.textContent =
                    "There is no result to copy yet.";

                return;
            }

            try {

                await navigator.clipboard.writeText(result);

                learningMessage.textContent =
                    "Learning result copied successfully!";

            }

            catch (error) {

                learningMessage.textContent =
                    "Copy failed. Please select and copy the text manually.";

            }

        });

    }

}


// =====================================
// BHASHABRIDGE INTERACTIVE LEARNING
// =====================================


// -------------------------------------
// 1. VOCABULARY FLASHCARDS
// -------------------------------------

const flashcards = [
    {
        word: "Education",
        meaning: "విద్య",
        hint: "The process of gaining knowledge."
    },
    {
        word: "Knowledge",
        meaning: "జ్ఞానం",
        hint: "Information and understanding gained through learning."
    },
    {
        word: "Book",
        meaning: "పుస్తకం",
        hint: "A collection of written or printed pages."
    },
    {
        word: "Water",
        meaning: "నీరు",
        hint: "A liquid that is essential for life."
    },
    {
        word: "Friend",
        meaning: "స్నేహితుడు",
        hint: "A person whom you know and like."
    }
];

const flashcardWord = document.getElementById("flashcardWord");
const flashcardMeaning = document.getElementById("flashcardMeaning");
const flashcardHint = document.getElementById("flashcardHint");
const flashcardLabel = document.getElementById("flashcardLabel");
const flashcardCounter = document.getElementById("flashcardCounter");

const flipCardButton = document.getElementById("flipCard");
const nextCardButton = document.getElementById("nextCard");
const previousCardButton = document.getElementById("previousCard");

if (
    flashcardWord &&
    flashcardMeaning &&
    flipCardButton &&
    nextCardButton &&
    previousCardButton
) {

    let currentCard = 0;
    let cardFlipped = false;

    function displayFlashcard() {

        const card = flashcards[currentCard];

        flashcardWord.textContent = card.word;

        flashcardCounter.textContent =
            "Card " + (currentCard + 1) +
            " of " + flashcards.length;

        cardFlipped = false;

        flashcardLabel.textContent = "ENGLISH WORD";

        flashcardMeaning.textContent =
            "Click Flip Card to reveal the meaning.";

        flashcardHint.textContent = "English → Telugu";

    }

    flipCardButton.addEventListener("click", function () {

        const card = flashcards[currentCard];

        if (!cardFlipped) {

            flashcardLabel.textContent = "TELUGU MEANING";

            flashcardMeaning.textContent = card.meaning;

            flashcardHint.textContent = card.hint;

            cardFlipped = true;

        } else {

            displayFlashcard();

        }

    });

    nextCardButton.addEventListener("click", function () {

        currentCard = (currentCard + 1) % flashcards.length;

        displayFlashcard();

    });

    previousCardButton.addEventListener("click", function () {

        currentCard =
            (currentCard - 1 + flashcards.length) % flashcards.length;

        displayFlashcard();

    });

    displayFlashcard();

}


// -------------------------------------
// 2. INTERACTIVE QUIZ
// -------------------------------------

const quizQuestions = [

    {
        question: "What is the main source of energy for Earth?",
        options: ["Moon", "Sun", "Stars", "Wind"],
        answer: 1,
        explanation: "The Sun provides most of the light and heat energy received by Earth."
    },

    {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Jupiter", "Mars", "Saturn"],
        answer: 2,
        explanation: "Mars appears reddish because of iron oxide on its surface."
    },

    {
        question: "What is the chemical formula of water?",
        options: ["CO2", "O2", "H2O", "NaCl"],
        answer: 2,
        explanation: "Water contains two hydrogen atoms and one oxygen atom."
    },

    {
        question: "Which organ pumps blood in the human body?",
        options: ["Brain", "Heart", "Lungs", "Kidney"],
        answer: 1,
        explanation: "The heart pumps blood throughout the human body."
    },

    {
        question: "Which language is used to style web pages?",
        options: ["HTML", "Python", "CSS", "SQL"],
        answer: 2,
        explanation: "CSS controls the appearance and layout of web pages."
    }

];

const quizQuestion = document.getElementById("quizQuestion");
const quizOptions = document.getElementById("quizOptions");
const questionNumber = document.getElementById("questionNumber");
const quizScore = document.getElementById("quizScore");
const quizFeedback = document.getElementById("quizFeedback");
const nextQuestionButton = document.getElementById("nextQuestion");
const quizProgressBar = document.getElementById("quizProgressBar");
const quizResult = document.getElementById("quizResult");
const finalScore = document.getElementById("finalScore");
const finalMessage = document.getElementById("finalMessage");
const restartQuizButton = document.getElementById("restartQuiz");

if (
    quizQuestion &&
    quizOptions &&
    nextQuestionButton &&
    quizResult
) {

    let currentQuestion = 0;
    let score = 0;
    let questionAnswered = false;

    function displayQuestion() {

        const question = quizQuestions[currentQuestion];

        questionAnswered = false;

        questionNumber.textContent =
            "Question " + (currentQuestion + 1) +
            " of " + quizQuestions.length;

        quizScore.textContent = "Score: " + score;

        quizProgressBar.style.width =
            ((currentQuestion + 1) / quizQuestions.length * 100) + "%";

        quizQuestion.textContent = question.question;

        quizFeedback.textContent =
            "Select an answer to continue.";

        nextQuestionButton.disabled = true;

        nextQuestionButton.textContent =
            currentQuestion === quizQuestions.length - 1
                ? "See Results"
                : "Next Question →";

        quizOptions.innerHTML = "";

        question.options.forEach(function (option, index) {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "quiz-option";
            button.textContent = option;

            button.addEventListener("click", function () {

                if (questionAnswered) return;

                questionAnswered = true;

                const correct = index === question.answer;

                if (correct) {

                    score++;

                    button.classList.add("correct");

                    quizFeedback.textContent =
                        "Correct! " + question.explanation;

                } else {

                    button.classList.add("wrong");

                    quizFeedback.textContent =
                        "Not quite. Correct answer: " +
                        question.options[question.answer] +
                        ". " + question.explanation;

                }

                Array.from(quizOptions.children).forEach(
                    function (optionButton, optionIndex) {

                        optionButton.disabled = true;

                        if (optionIndex === question.answer) {
                            optionButton.classList.add("correct");
                        }

                    }
                );

                quizScore.textContent = "Score: " + score;

                nextQuestionButton.disabled = false;

            });

            quizOptions.appendChild(button);

        });

    }


    function showQuizResult() {

        quizQuestion.hidden = true;
        quizOptions.hidden = true;
        questionNumber.hidden = true;
        quizFeedback.hidden = true;
        nextQuestionButton.hidden = true;
        quizProgressBar.style.width = "100%";

        quizResult.hidden = false;

        finalScore.textContent =
            "You scored " + score + " out of " +
            quizQuestions.length + "!";

        if (score === 5) {
            finalMessage.textContent =
                "Excellent! You answered every question correctly.";
        } else if (score >= 3) {
            finalMessage.textContent =
                "Good job! Keep practising to improve your score.";
        } else {
            finalMessage.textContent =
                "Keep learning! Try again to improve your score.";
        }

    }


    nextQuestionButton.addEventListener("click", function () {

        if (!questionAnswered) return;

        if (currentQuestion < quizQuestions.length - 1) {

            currentQuestion++;

            displayQuestion();

        } else {

            showQuizResult();

        }

    });


    restartQuizButton.addEventListener("click", function () {

        currentQuestion = 0;
        score = 0;

        quizQuestion.hidden = false;
        quizOptions.hidden = false;
        questionNumber.hidden = false;
        quizFeedback.hidden = false;
        nextQuestionButton.hidden = false;

        quizResult.hidden = true;

        displayQuestion();

    });


    displayQuestion();

}


// -------------------------------------
// 3. TELUGU WORD PRACTICE
// -------------------------------------

const practiceWords = [

    {
        word: "నీరు",
        options: ["Water", "Food", "Book", "House"],
        answer: "Water"
    },

    {
        word: "పుస్తకం",
        options: ["Pen", "Book", "Tree", "School"],
        answer: "Book"
    },

    {
        word: "ఇల్లు",
        options: ["School", "Friend", "House", "Road"],
        answer: "House"
    },

    {
        word: "పువ్వు",
        options: ["Flower", "River", "Cloud", "Bird"],
        answer: "Flower"
    },

    {
        word: "సూర్యుడు",
        options: ["Moon", "Star", "Sun", "Earth"],
        answer: "Sun"
    }

];

const practiceWord = document.getElementById("practiceWord");
const wordOptions = document.getElementById("wordOptions");
const wordFeedback = document.getElementById("wordFeedback");
const nextWordButton = document.getElementById("nextWord");

if (
    practiceWord &&
    wordOptions &&
    wordFeedback &&
    nextWordButton
) {

    let currentWord = 0;
    let wordAnswered = false;

    function displayWord() {

        const item = practiceWords[currentWord];

        practiceWord.textContent = item.word;

        wordFeedback.textContent =
            "Select the correct meaning.";

        nextWordButton.disabled = true;

        wordAnswered = false;

        wordOptions.innerHTML = "";

        item.options.forEach(function (option) {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "quiz-option";
            button.textContent = option;

            button.addEventListener("click", function () {

                if (wordAnswered) return;

                wordAnswered = true;

                const correct = option === item.answer;

                if (correct) {

                    button.classList.add("correct");

                    wordFeedback.textContent =
                        "Correct! Well done! 🎉";

                } else {

                    button.classList.add("wrong");

                    wordFeedback.textContent =
                        "Correct meaning: " + item.answer;

                }

                Array.from(wordOptions.children).forEach(
                    function (optionButton) {

                        optionButton.disabled = true;

                        if (optionButton.textContent === item.answer) {
                            optionButton.classList.add("correct");
                        }

                    }
                );

                nextWordButton.disabled = false;

            });

            wordOptions.appendChild(button);

        });

    }


    nextWordButton.addEventListener("click", function () {

        if (!wordAnswered) return;

        currentWord = (currentWord + 1) % practiceWords.length;

        displayWord();

    });


    displayWord();

}

console.log("BhashaBridge interactive learning loaded.");
