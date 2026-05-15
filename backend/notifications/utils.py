from .models import Notification


def create_notification(user, titre, message, type_event, lien=None, send_email=True):
    notification = Notification.objects.create(
        user=user,
        titre=titre,
        message=message,
        type_event=type_event,
        lien=lien
    )
    if send_email:
        try:
            from .tasks import send_notification_email
            send_notification_email.delay(user.courriel, titre, message, lien)
        except Exception:
            pass
    return notification
