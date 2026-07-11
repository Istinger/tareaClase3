from flask import jsonify


def register_error_handlers(app):
    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({"error": e.description or "Bad request", "code": 400}), 400

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": e.description or "Not found", "code": 404}), 404

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({"error": "Internal server error", "code": 500}), 500

    @app.errorhandler(ValueError)
    def validation_error(e):
        return jsonify({"error": str(e), "code": 400}), 400
