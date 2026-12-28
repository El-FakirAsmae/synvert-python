from flask import Blueprint, request, jsonify
from services.converter import convert_data


# Création du Blueprint
convert_bp = Blueprint("convert", __name__)


# Route de conversion
@convert_bp.route("/convert", methods=["POST"])
def convert():

    try:
        # Récupération des données envoyées par le client
        body = request.get_json(silent=True)

        if not isinstance(body, dict):
            return jsonify({
                "success": False,
                "error": "Requête JSON invalide."
            }), 400

        data = body.get("data")
        source_format = body.get("sourceFormat")
        target_format = body.get("targetFormat")

        # Vérification des champs obligatoires
        if not data or not source_format or not target_format:
            return jsonify({
                "success": False,
                "error": "Tous les champs sont obligatoires."
            }), 400

        # Vérification des formats
        formats = ["xml", "json", "yaml"]

        if source_format not in formats or target_format not in formats:
            return jsonify({
                "success": False,
                "error": "Format non supporté."
            }), 400

        # Appel du service de conversion
        result = convert_data(
            data,
            source_format,
            target_format
        )

        # Réponse en cas de succès
        return jsonify({
            "success": True,
            "result": result
        }), 200

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400

    except Exception:

        return jsonify({
            "success": False,
            "error": "Erreur interne du serveur."
        }), 500