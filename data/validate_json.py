
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

expected = {
    "topics.json": 41,
    "hanja.json": 164,
    "questions.json": 328,
    "pottery.json": 11,
    "orders.json": 10,
    "cases.json": 5,
    "blocks.json": 41,
    "assets.json": 207,
    "development.json": 24
}

print("=" * 50)
print("청자골 아학편 JSON 데이터 검증")
print("=" * 50)

for filename, expected_count in expected.items():

    path = DATA_DIR / filename

    if not path.exists():
        print(f"[오류] 파일 없음: {filename}")
        continue

    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)

        if not isinstance(data, list):
            print(f"[오류] 배열 형식이 아님: {filename}")
            continue

        count = len(data)

        print(f"\n파일: {filename}")
        print(f"데이터 수: {count}개")

        if count == expected_count:
            print("[정상] 데이터 수 일치")
        else:
            print(f"[확인 필요] 예상: {expected_count}개")

        if data and isinstance(data[0], dict):
            keys = list(data[0].keys())

            print("데이터 항목:", keys)

            if any("Unnamed" in key for key in keys):
                print("[오류] 엑셀 머리글 설정 확인 필요")

            print("첫 번째 데이터:")
            print(json.dumps(
                data[0],
                ensure_ascii=False,
                indent=2
            ))

    except Exception as e:
        print(f"[오류] {filename}: {e}")

print("\n검증 작업 종료")
