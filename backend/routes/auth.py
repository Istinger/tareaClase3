from flask import Blueprint, jsonify, request

from models import auth

auth_bp = Blueprint("auth", __name__)


def _bearer_token():
    header = request.headers.get("Authorization", "")
    if header.lower().startswith("bearer "):
        return header[7:].strip()
    return ""


@auth_bp.route("/auth/login", methods=["POST", "OPTIONS"])
def login():
    if request.method == "OPTIONS":
        return ("", 204)

    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"error": "Invalid JSON", "code": 400}), 400

    username = str(data.get("username", "")).strip()
    password = str(data.get("password", ""))
    session = auth.login(username, password)
    if session is None:
        return jsonify({"error": "Invalid username or password", "code": 401}), 401
    return jsonify(session), 200


@auth_bp.route("/auth/me", methods=["GET", "OPTIONS"])
def me():
    if request.method == "OPTIONS":
        return ("", 204)

    user = auth.get_user_by_token(_bearer_token())
    if user is None:
        return jsonify({"error": "Unauthorized", "code": 401}), 401
    return jsonify({"user": user}), 200


@auth_bp.route("/auth/logout", methods=["POST", "OPTIONS"])
def logout():
    if request.method == "OPTIONS":
        return ("", 204)

    auth.logout(_bearer_token())
    return jsonify({"message": "Logged out"}), 200
