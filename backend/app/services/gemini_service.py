
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai


# Load environment variables from the project root .env file
BASE_DIR = Path(__file__).resolve().parents[3]
load_dotenv(BASE_DIR / ".env")


# Read Gemini API key securely
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing from the .env file")


# Initialize Gemini client
client = genai.Client(api_key=GEMINI_API_KEY)

# Gemini model
MODEL_NAME = "gemini-3.5-flash-lite"


def generate_medical_summary(extracted_text: str) -> str:
    """
    Generate a patient-friendly summary of extracted medical report text.
    """

    if not extracted_text or not extracted_text.strip():
        raise ValueError("Medical report text cannot be empty")

    prompt = f"""
    You are an assistant that explains medical reports in simple language.

    Analyze the following medical report and prepare a structured summary.

    Include these sections:

    1. Report Overview
    2. Important Findings
    3. Medical Terms Explained
    4. Values Outside Reference Ranges (only if reference ranges
       are provided in the report)
    5. Questions the Patient Can Ask Their Doctor

    Important rules:
    - Use only information present in the report.
    - Do not invent medical values or reference ranges.
    - Do not diagnose diseases.
    - Do not recommend medication or treatment.
    - Clearly mention when information is unavailable.
    - Explain medical terminology in simple language.
    - State that the summary is informational and not a medical diagnosis.

    Medical Report:
    {extracted_text}
    """

    # Send the prompt to Gemini using the Interactions API
    interaction = client.interactions.create(
        model=MODEL_NAME,
        input=prompt
    )

    # Check whether Gemini returned a summary
    if not interaction.output_text:
        raise RuntimeError("Gemini returned an empty summary")

    return interaction.output_text.strip()

def generate_health_answer(question: str) -> str:
    """
    Generate a patient-friendly response to a general health question.
    """

    if not question or not question.strip():
        raise ValueError("Health question cannot be empty")

    prompt = f"""
    You are MediCare AI, a general health education assistant.

    Answer the patient's health-related question in simple,
    clear and understandable language.

    Follow these rules:

    1. Provide general health information only.
    2. Do not diagnose medical conditions.
    3. Do not prescribe medicines or recommend dosages.
    4. Do not recommend stopping or changing prescribed treatment.
    5. Do not invent medical facts.
    6. Encourage patients to consult qualified healthcare
       professionals for personal medical advice.
    7. If the question describes potentially serious or
       emergency symptoms, advise seeking immediate medical care.
    8. Be polite, supportive and easy to understand.

    Patient's Question:
    {question}
    
    Remember: Your response is for educational purposes
    and is not a substitute for professional medical advice.
    """

    interaction = client.interactions.create(
        model=MODEL_NAME,
        input=prompt
    )

    if not interaction.output_text:
        raise RuntimeError("Gemini returned an empty response")

    return interaction.output_text.strip()