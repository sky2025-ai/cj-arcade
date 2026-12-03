
import pandas as pd
import json
from pathlib import Path

# 1. 파일 경로 설정
BASE_DIR = Path(__file__).resolve().parent

EXCEL_FILE = BASE_DIR / "청자골_아학편_통합학습DB.xlsx"
OUTPUT_DIR = BASE_DIR / "data"

OUTPUT_DIR.mkdir(exist_ok=True)

# 2. 엑셀 시트와 JSON 파일 연결
sheet_mapping = {
    "01_프로젝트정보": "project.json",
    "02_전체학습단원": "topics.json",
    "03_한자마스터DB": "hanja.json",
    "04_한자문제DB": "questions.json",
    "05_청자제작DB": "pottery.json",
    "06_약초찻집DB": "orders.json",
    "07_암행어사사건DB": "cases.json",
    "08_한자블록DB": "blocks.json",
    "09_이미지리소스DB": "assets.json",
    "10_개발관리": "development.json"
}

# 3. 엑셀 파일 열기
excel = pd.ExcelFile(EXCEL_FILE)

# 4. 시트별 JSON 변환
for sheet_name, json_name in sheet_mapping.items():

    if sheet_name not in excel.sheet_names:
        print(f"시트 없음: {sheet_name}")
        continue

    df = pd.read_excel(
        excel,
        sheet_name=sheet_name,
        header=2
    )

    # 비어 있는 행과 열 제거
    df = df.dropna(how="all")
    df = df.dropna(axis=1, how="all")

    # JSON 형식으로 변환
    records = json.loads(
        df.to_json(
            orient="records",
            force_ascii=False,
            date_format="iso"
        )
    )

    # JSON 파일 저장
    output_file = OUTPUT_DIR / json_name

    with open(
        output_file, "w", encoding="utf-8"
    ) as f:
        json.dump(
            records,
            f,
            ensure_ascii=False,
            indent=2
        )

    print(
        f"변환 완료: {json_name} "
        f"({len(records)}개 데이터)"
    )

print("전체 JSON 변환 작업 완료!")
