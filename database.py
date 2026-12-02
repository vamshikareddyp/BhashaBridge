
import sqlite3
from pathlib import Path

# Store the database in the main BhashaBridge project folder.
DATABASE_PATH = Path(__file__).resolve().parent / "bhashabridge.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    """Create the database tables if they do not already exist."""
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS quiz_attempts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            score INTEGER NOT NULL,
            total_questions INTEGER NOT NULL,
            attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS word_practice (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            telugu_word TEXT NOT NULL,
            selected_answer TEXT NOT NULL,
            correct_answer TEXT NOT NULL,
            is_correct INTEGER NOT NULL,
            attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


def save_quiz_attempt(score, total_questions):
    connection = get_connection()

    connection.execute(
        """
        INSERT INTO quiz_attempts (score, total_questions)
        VALUES (?, ?)
        """,
        (score, total_questions)
    )

    connection.commit()
    connection.close()


def save_word_attempt(telugu_word, selected_answer, correct_answer):
    is_correct = int(
        selected_answer.strip().lower() == correct_answer.strip().lower()
    )

    connection = get_connection()

    connection.execute(
        """
        INSERT INTO word_practice
        (telugu_word, selected_answer, correct_answer, is_correct)
        VALUES (?, ?, ?, ?)
        """,
        (telugu_word, selected_answer, correct_answer, is_correct)
    )

    connection.commit()
    connection.close()

    return bool(is_correct)


def get_progress():
    connection = get_connection()

    quiz_summary = connection.execute("""
        SELECT
            COUNT(*) AS quiz_count,
            COALESCE(ROUND(AVG(
                score * 100.0 / total_questions
            ), 1), 0) AS average_score,
            COALESCE(MAX(
                score * 100.0 / total_questions
            ), 0) AS best_score
        FROM quiz_attempts
    """).fetchone()

    word_summary = connection.execute("""
        SELECT
            COUNT(*) AS word_attempts,
            COALESCE(SUM(is_correct), 0) AS correct_answers
        FROM word_practice
    """).fetchone()

    recent_quizzes = connection.execute("""
        SELECT score, total_questions, attempted_at
        FROM quiz_attempts
        ORDER BY id DESC
        LIMIT 10
    """).fetchall()

    recent_words = connection.execute("""
        SELECT telugu_word, selected_answer, correct_answer,
               is_correct, attempted_at
        FROM word_practice
        ORDER BY id DESC
        LIMIT 10
    """).fetchall()

    connection.close()

    word_attempts = word_summary["word_attempts"]
    correct_answers = word_summary["correct_answers"]

    word_accuracy = (
        round(correct_answers * 100 / word_attempts, 1)
        if word_attempts else 0
    )

    return {
        "quiz_count": quiz_summary["quiz_count"],
        "average_score": quiz_summary["average_score"],
        "best_score": round(quiz_summary["best_score"], 1),
        "word_attempts": word_attempts,
        "correct_answers": correct_answers,
        "word_accuracy": word_accuracy,
        "recent_quizzes": [dict(row) for row in recent_quizzes],
        "recent_words": [dict(row) for row in recent_words]
    }


def get_analytics():
    connection = get_connection()

    # Recent quiz scores
    quiz_rows = connection.execute("""
        SELECT
            id,
            score,
            total_questions,
            ROUND(score * 100.0 / total_questions, 1) AS percentage,
            attempted_at
        FROM quiz_attempts
        WHERE total_questions > 0
        ORDER BY id DESC
        LIMIT 10
    """).fetchall()

    # Overall vocabulary performance
    word_summary = connection.execute("""
        SELECT
            COUNT(*) AS total_attempts,
            COALESCE(SUM(is_correct), 0) AS correct_attempts,
            COALESCE(SUM(
                CASE WHEN is_correct = 0 THEN 1 ELSE 0 END
            ), 0) AS incorrect_attempts
        FROM word_practice
    """).fetchone()

    # Words answered incorrectly most often
    difficult_words = connection.execute("""
        SELECT
            telugu_word,
            COUNT(*) AS total_attempts,
            SUM(
                CASE WHEN is_correct = 0 THEN 1 ELSE 0 END
            ) AS incorrect_attempts
        FROM word_practice
        GROUP BY telugu_word
        HAVING SUM(
            CASE WHEN is_correct = 0 THEN 1 ELSE 0 END
        ) > 0
        ORDER BY incorrect_attempts DESC, total_attempts DESC
        LIMIT 5
    """).fetchall()

    # Number of quizzes and word attempts by date
    daily_activity = connection.execute("""
        SELECT activity_date,
               SUM(quiz_count) AS quiz_count,
               SUM(word_count) AS word_count
        FROM (
            SELECT
                DATE(attempted_at) AS activity_date,
                COUNT(*) AS quiz_count,
                0 AS word_count
            FROM quiz_attempts
            GROUP BY DATE(attempted_at)

            UNION ALL

            SELECT
                DATE(attempted_at) AS activity_date,
                0 AS quiz_count,
                COUNT(*) AS word_count
            FROM word_practice
            GROUP BY DATE(attempted_at)
        )
        GROUP BY activity_date
        ORDER BY activity_date DESC
        LIMIT 7
    """).fetchall()

    connection.close()

    total_attempts = word_summary["total_attempts"]
    correct_attempts = word_summary["correct_attempts"]
    incorrect_attempts = word_summary["incorrect_attempts"]

    accuracy = (
        round(correct_attempts * 100 / total_attempts, 1)
        if total_attempts else 0
    )

    return {
        "quiz_count": len([
            row for row in quiz_rows
        ]) if False else get_quiz_count(),
        "recent_quizzes": [dict(row) for row in quiz_rows],
        "total_word_attempts": total_attempts,
        "correct_attempts": correct_attempts,
        "incorrect_attempts": incorrect_attempts,
        "word_accuracy": accuracy,
        "difficult_words": [dict(row) for row in difficult_words],
        "daily_activity": [dict(row) for row in daily_activity]
    }


def get_quiz_count():
    connection = get_connection()
    result = connection.execute(
        "SELECT COUNT(*) AS total FROM quiz_attempts"
    ).fetchone()
    connection.close()
    return result["total"]
