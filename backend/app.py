from flask import Flask
from flasgger import Swagger

from middleware.errors import register_error_handlers
from models.task import init_db
from routes.tasks import tasks_bp

app = Flask(__name__)
app.config["SWAGGER"] = {"title": "Task API", "version": "1.0.0"}
swagger = Swagger(app)

register_error_handlers(app)
app.register_blueprint(tasks_bp)

with app.app_context():
    init_db()

if __name__ == "__main__":
    app.run(debug=True)
