from flask import Flask, render_template

from routes.convert import convert_bp
from routes.schema import schema_bp


app = Flask(__name__)


# Limite des requêtes : 5 Mo

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024


# Enregistrement des routes

app.register_blueprint(convert_bp, url_prefix="/api")

app.register_blueprint(schema_bp, url_prefix="/api")


# Page principale

@app.route("/")
def home():

    return render_template("index.html")


# Test du serveur

@app.route("/test")
def test():

    return "Synvert server is working!"


# Démarrage du serveur

if __name__ == "__main__":

    app.run(debug=True, port=5000)