from flask import Flask
from flasgger import Swagger

from middleware.errors import register_error_handlers
from models.auth import init_auth_db
from models.task import init_db
from routes.auth import auth_bp
from routes.tasks import tasks_bp

app = Flask(__name__)
app.config["SWAGGER"] = {"title": "Task API", "version": "1.0.0"}
swagger = Swagger(app)


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,DELETE,OPTIONS"
    return response


@app.route("/tasks", methods=["OPTIONS"])
@app.route("/tasks/<int:task_id>", methods=["OPTIONS"])
def cors_preflight(task_id=None):
    return ("", 204)

register_error_handlers(app)
app.register_blueprint(auth_bp)
app.register_blueprint(tasks_bp)

with app.app_context():
    init_db()
    init_auth_db()

if __name__ == "__main__":
    app.run(debug=True)
