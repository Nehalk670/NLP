from datetime import date, datetime, timedelta


def record_activity(user):
    today = date.today()
    last_activity = user.last_login.date() if user.last_login else None

    if user.streak == 0:
        user.streak = 1
        user.last_login = datetime.utcnow()
        return
    if last_activity == today:
        return
    if last_activity == today - timedelta(days=1):
        user.streak += 1
    else:
        user.streak = 1
    user.last_login = datetime.utcnow()


def update_level(user, completed_levels):
    if completed_levels >= 4:
        user.level = "Advanced"
    elif completed_levels >= 2:
        user.level = "Intermediate"
    else:
        user.level = "Beginner"