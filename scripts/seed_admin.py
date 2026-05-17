from app.services.auth_service import users

if __name__ == "__main__":
    test_users = [
        ("admin",    "admin123", "admin"),
        ("eng_user", "pass123",  "engineering"),
        ("fin_user", "pass123",  "finance"),
        ("hr_user",  "pass123",  "hr"),
        ("mkt_user", "pass123",  "marketing"),
        ("gen_user", "pass123",  "general"),
    ]

    for username, password, role in test_users:
        if users.find_one({"username": username}):
            print(f"Skipped: {username} already exists")
            continue
        users.insert_one({"username": username, "password": password, "role": role})
        print(f"Created: {username} ({role})")