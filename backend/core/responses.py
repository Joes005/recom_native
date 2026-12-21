from rest_framework import status
from rest_framework.response import Response


def success_response(data=None, meta=None, http_status=status.HTTP_200_OK):
    """Return a standardized API success envelope."""
    payload = {"success": True, "data": data if data is not None else {}}
    if meta is not None:
        payload["meta"] = meta
    return Response(payload, status=http_status)


def error_response(code, message, details=None, http_status=status.HTTP_400_BAD_REQUEST):
    """Return a standardized API error envelope."""
    return Response(
        {
            "success": False,
            "error": {
                "code": code,
                "message": message,
                "details": details if details is not None else {},
            },
        },
        status=http_status,
    )
