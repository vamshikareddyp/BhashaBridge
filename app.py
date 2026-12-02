
import os
import time

from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai
from database import (
    init_db,
    save_quiz_attempt,
    save_word_attempt,
    get_progress,
    get_analytics
)

# Load API key from .env file
load_dotenv()

app = Flask(__name__)
init_db()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Supported languages
SUPPORTED_LANGUAGES = [
    "English",
    "Telugu",
    "Hindi",
    "Tamil",
    "Kannada",
    "Malayalam",
    "Bengali",
    "Marathi",
    "Urdu"
]


# -----------------------------
# HOME PAGE
# -----------------------------
@app.route("/")
def home():
    return render_template("index.html")


# -----------------------------
# TRANSLATOR PAGE
# -----------------------------
@app.route("/translator")
def translator():
    return render_template(
        "translator.html",
        languages=SUPPORTED_LANGUAGES
    )


# -----------------------------
# TRANSLATION API
# -----------------------------
@app.route("/api/translate", methods=["POST"])
def translate():

    try:
        # Check whether API key is available
        if not GEMINI_API_KEY:
            return jsonify({
                "error": "Gemini API key is missing. Please add it to your .env file."
            }), 500

        # Get data from frontend
        data = request.get_json(silent=True) or {}

        source_language = data.get("source_language", "").strip()
        target_language = data.get("target_language", "").strip()
        input_text = data.get("text", "").strip()

        # Validate input
        if not input_text:
            return jsonify({
                "error": "Please enter some text to translate."
            }), 400

        if len(input_text) > 3000:
            return jsonify({
                "error": "Please enter text containing no more than 3000 characters."
            }), 400

        if source_language not in SUPPORTED_LANGUAGES:
            return jsonify({
                "error": "Please select a valid source language."
            }), 400

        if target_language not in SUPPORTED_LANGUAGES:
            return jsonify({
                "error": "Please select a valid target language."
            }), 400

        if source_language == target_language:
            return jsonify({
                "error": "Please select two different languages."
            }), 400

        # Create Gemini client
        client = genai.Client(api_key=GEMINI_API_KEY)

        # Translation prompt
        prompt = f"""
You are a helpful multilingual translation assistant
for an educational platform called BhashaBridge.

Translate the following text from {source_language}
to {target_language}.

Instructions:
1. Keep the original meaning accurate.
2. Use simple, natural and easy-to-understand language.
3. Preserve names, numbers and important details.
4. Do not add explanations or extra information.
5. Return only the translated text.

Text to translate:
{input_text}
"""

        # Try translation up to 3 times if Gemini is temporarily busy
        response = None

        for attempt in range(3):
            try:
                response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=prompt)
                break

            except Exception as error:
                error_message = str(error)

                # Retry only temporary service availability errors
                if "503" in error_message or "UNAVAILABLE" in error_message:
                    if attempt < 2:
                        wait_time = 2 ** (attempt + 1)
                        print(
                            f"Gemini service is busy. "
                            f"Retrying in {wait_time} seconds..."
                        )
                        time.sleep(wait_time)
                    else:
                        raise
                else:
                    raise

        # Get translated text
        translated_text = response.text if response else None

        if not translated_text:
            return jsonify({
                "error": "The AI returned an empty translation. Please try again."
            }), 502

        return jsonify({
            "translated_text": translated_text.strip()
        }), 200

    except Exception as error:

        print("Translation error:", str(error))

        error_message = str(error)

        if "503" in error_message or "UNAVAILABLE" in error_message:
            return jsonify({
                "error": (
                    "The AI service is currently busy. "
                    "Please wait a moment and try again."
                )
            }), 503

        return jsonify({
            "error": (
                "Translation failed. Please check your API settings "
                "and try again."
            )
        }), 502



# -----------------------------------------
# AI LEARNING ASSISTANT PAGE
# -----------------------------------------

@app.route("/learning-assistant")
def learning_assistant():
    return render_template("learning.html")


# -----------------------------------------
# AI LEARNING ASSISTANT API
# -----------------------------------------

@app.route("/api/learn", methods=["POST"])
def learn():

    try:
        if not GEMINI_API_KEY:
            return jsonify({
                "error": "Gemini API key is missing."
            }), 500

        data = request.get_json(silent=True) or {}

        mode = data.get("mode", "").strip()
        language = data.get("language", "").strip()
        user_input = data.get("text", "").strip()

        # Validate input
        if not user_input:
            return jsonify({
                "error": "Please enter a topic or question."
            }), 400

        if len(user_input) > 3000:
            return jsonify({
                "error": "Please enter no more than 3000 characters."
            }), 400

        if mode not in ["explain", "summarize", "quiz"]:
            return jsonify({
                "error": "Please select a valid learning activity."
            }), 400

        if language not in SUPPORTED_LANGUAGES:
            return jsonify({
                "error": "Please select a valid language."
            }), 400

        # Select learning activity
        if mode == "explain":
            instruction = """
            Explain the topic in simple, student-friendly language.
            Include:
            1. A clear introduction.
            2. Important points.
            3. A simple real-life example.
            4. A short conclusion.
            """

        elif mode == "summarize":
            instruction = """
            Summarize the provided notes.
            Include:
            1. A short overview.
            2. Important points.
            3. Key terms and their meanings.
            Keep the summary clear and easy to study.
            """

        else:
            instruction = """
            Create 5 multiple-choice quiz questions based on the topic.
            Each question must have 4 options: A, B, C and D.
            Give the correct answer after each question,
            along with a short explanation.
            """

        prompt = f"""
        You are BhashaBridge, a friendly AI learning assistant.

        Your job is to help students understand educational topics.

        IMPORTANT:
        - Respond in {language}.
        - Use simple and clear student-friendly language.
        - Organize the answer with headings and bullet points.
        - Keep the information educational and relevant.
        - If the input is unclear, politely ask for clarification.
        - Do not invent facts.

        Learning activity:
        {instruction}

        Student's input:
        {user_input}
        """

        # Connect to Gemini
        client = genai.Client(api_key=GEMINI_API_KEY)

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        answer = response.text if response else None

        if not answer:
            return jsonify({
                "error": "The AI returned an empty response. Please try again."
            }), 502

        return jsonify({
            "answer": answer.strip()
        }), 200

    except Exception as error:

        print("Learning Assistant Error:", str(error))

        error_message = str(error)

        if "503" in error_message or "UNAVAILABLE" in error_message:
            return jsonify({
                "error": "The AI service is busy. Please try again shortly."
            }), 503

        return jsonify({
            "error": "Unable to generate a learning response. Please try again."
        }), 502


# -----------------------------------------
# INTERACTIVE LEARNING PAGE
# -----------------------------------------

@app.route("/practice")
def practice():
    return render_template("practice.html")

# -----------------------------------------
# DATABASE: SAVE QUIZ SCORE
# -----------------------------------------

@app.route("/api/save-quiz-score", methods=["POST"])
def save_quiz_score():
    data = request.get_json(silent=True) or {}

    try:
        score = int(data.get("score"))
        total_questions = int(data.get("total_questions"))

        if total_questions <= 0 or not (0 <= score <= total_questions):
            return jsonify({"error": "Invalid quiz score."}), 400

        save_quiz_attempt(score, total_questions)

        return jsonify({
            "success": True,
            "message": "Quiz score saved successfully."
        })

    except (TypeError, ValueError):
        return jsonify({"error": "Please provide a valid score."}), 400


# -----------------------------------------
# DATABASE: SAVE WORD PRACTICE
# -----------------------------------------

@app.route("/api/save-word-practice", methods=["POST"])
def save_word_practice():
    data = request.get_json(silent=True) or {}

    telugu_word = str(data.get("telugu_word", "")).strip()
    selected_answer = str(data.get("selected_answer", "")).strip()
    correct_answer = str(data.get("correct_answer", "")).strip()

    if not all([telugu_word, selected_answer, correct_answer]):
        return jsonify({"error": "Missing word practice details."}), 400

    if any(len(value) > 100 for value in [
        telugu_word, selected_answer, correct_answer
    ]):
        return jsonify({"error": "One or more values are too long."}), 400

    is_correct = save_word_attempt(
        telugu_word, selected_answer, correct_answer
    )

    return jsonify({
        "success": True,
        "is_correct": is_correct,
        "message": "Practice attempt saved successfully."
    })


# -----------------------------------------
# STUDENT LEARNING PROGRESS PAGE
# -----------------------------------------

@app.route("/progress")
def progress():
    student_progress = get_progress()
    return render_template(
        "progress.html",
        progress=student_progress
    )

# -----------------------------------------
# STAGE 7 - ANALYTICS DASHBOARD
# -----------------------------------------

@app.route("/analytics")
def analytics():
    analytics_data = get_analytics()

    return render_template(
        "analytics.html",
        analytics=analytics_data
    ) 
if __name__ == "__main__":
    app.run(debug=True)