
from pypdf import PdfReader
import uuid

from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import MedicalReport, Notification
from app.schemas import MedicalReportResponse
from app.security import get_current_patient_id
from app.services.gemini_service import generate_medical_summary


router = APIRouter(
    prefix="/medical-reports",
    tags=["Medical Reports"]
)

UPLOAD_DIR = Path("uploads/medical_reports")
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


# -----------------------------------
# Upload a Medical Report
# -----------------------------------

@router.post("/upload", response_model=MedicalReportResponse, status_code=201)
async def upload_medical_report(
    report_type: str = Form(...),
    file: UploadFile = File(...),
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    file_content = await file.read()

    if not file_content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 5 MB"
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    original_name = Path(file.filename or "report.pdf").name
    stored_name = f"{uuid.uuid4().hex}.pdf"
    file_path = UPLOAD_DIR / stored_name

    try:
        file_path.write_bytes(file_content)

        new_report = MedicalReport(
            patient_id=patient_id,
            file_name=original_name,
            file_path=str(file_path),
            report_type=report_type,
            processing_status="Pending"
        )

        db.add(new_report)
        db.flush()

        new_notification = Notification(
            patient_id=patient_id,
            title="Medical Report Uploaded",
            message=(
                f"Your {report_type} medical report "
                f"'{original_name}' has been uploaded successfully."
            ),
            notification_type="Medical Report"
        )

        db.add(new_notification)

        db.commit()
        db.refresh(new_report)

        return new_report

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise

    finally:
        await file.close()


# -----------------------------------
# View Patient Medical Reports
# -----------------------------------

@router.get("/", response_model=list[MedicalReportResponse])
def get_medical_reports(
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    reports = (
        db.query(MedicalReport)
        .filter(MedicalReport.patient_id == patient_id)
        .order_by(MedicalReport.upload_date.desc())
        .all()
    )

    return reports


# -----------------------------------
# Extract Text from Medical Report
# -----------------------------------

@router.post("/{report_id}/extract")
def extract_medical_report_text(
    report_id: int,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    report = (
        db.query(MedicalReport)
        .filter(
            MedicalReport.report_id == report_id,
            MedicalReport.patient_id == patient_id
        )
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Medical report not found"
        )

    file_path = Path(report.file_path)

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Uploaded PDF file not found"
        )

    try:
        pdf_reader = PdfReader(str(file_path))

        extracted_text = "\n".join(
            page.extract_text() or ""
            for page in pdf_reader.pages
        ).strip()

        if not extracted_text:
            raise HTTPException(
                status_code=400,
                detail="No extractable text found in this PDF"
            )

        report.extracted_text = extracted_text
        report.processing_status = "Processed"

        new_notification = Notification(
            patient_id=patient_id,
            title="Medical Report Processed",
            message=(
                f"Text extraction was completed successfully "
                f"for your medical report '{report.file_name}'."
            ),
            notification_type="Medical Report"
        )

        db.add(new_notification)

        db.commit()
        db.refresh(report)

        return {
            "message": "PDF text extracted successfully",
            "report_id": report.report_id,
            "extracted_text": report.extracted_text,
            "processing_status": report.processing_status
        }

    except HTTPException:
        raise

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Unable to extract text from this PDF"
        )


# -----------------------------------
# Generate AI Medical Summary
# -----------------------------------

@router.post("/{report_id}/summarize")
def summarize_medical_report(
    report_id: int,
    patient_id: int = Depends(get_current_patient_id),
    db: Session = Depends(get_db)
):

    report = (
        db.query(MedicalReport)
        .filter(
            MedicalReport.report_id == report_id,
            MedicalReport.patient_id == patient_id
        )
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Medical report not found"
        )

    if not report.extracted_text:
        raise HTTPException(
            status_code=400,
            detail="Please extract the PDF text before generating a summary"
        )

    try:
        ai_summary = generate_medical_summary(report.extracted_text)

        report.ai_summary = ai_summary

        new_notification = Notification(
            patient_id=patient_id,
            title="AI Medical Summary Generated",
            message=(
                f"Your AI medical summary for "
                f"'{report.file_name}' has been generated successfully. "
                f"You can now view it in Medical Reports."
            ),
            notification_type="Medical Report"
        )

        db.add(new_notification)

        db.commit()
        db.refresh(report)

        return {
            "message": "AI medical summary generated successfully",
            "report_id": report.report_id,
            "ai_summary": report.ai_summary
        }

    except HTTPException:
        raise

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=502,
            detail="Unable to generate AI summary. Please try again later."
        )
