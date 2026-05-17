import io
import pandas as pd
from pypdf import PdfReader
from docx import Document

def parse_file(filename: str, file_bytes: bytes) -> str:
    ext = filename.lower().split(".")[-1]

    if ext in ["txt", "md"]:
        return file_bytes.decode("utf-8", errors="ignore")

    elif ext == "pdf":
        reader = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text

    elif ext == "docx":
        doc = Document(io.BytesIO(file_bytes))
        return "\n".join([p.text for p in doc.paragraphs if p.text.strip()])

    elif ext in ["xlsx", "xls", "csv"]:
        if ext == "csv":
            df = pd.read_csv(io.BytesIO(file_bytes))
        else:
            df = pd.read_excel(io.BytesIO(file_bytes))
        lines = []
        for _, row in df.iterrows():
            line = ", ".join([f"{col}: {val}" for col, val in row.items() if str(val) != "nan"])
            lines.append(line)
        return "\n".join(lines)

    else:
        raise ValueError(f"Unsupported file type: .{ext}")