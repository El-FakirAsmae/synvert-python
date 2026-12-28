from flask import Blueprint, jsonify, request
from lxml import etree as ET

from services.schema import parse, validate, generate


schema_bp = Blueprint("schema", __name__)


@schema_bp.post("/validate")
@schema_bp.post("/generate-xsd")
def process():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):

        return jsonify(
            success=False,
            error="Requête JSON invalide."
        ), 400

    source = "xml"

    generating = request.path.endswith("/generate-xsd")

    try:

        # Lecture du XML

        document = parse(data.get("xml"))

        source = "xsd"

        # Génération ou lecture du schéma

        if generating:

            schema = generate(document)

        else:

            schema = parse(data.get("xsd"))

        # Validation

        errors = validate(document, schema)

    except (ET.XMLSyntaxError, ET.XMLSchemaParseError) as error:

        entry = error.error_log.last_error

        detail = {
            "file": source,
            "line": entry.line if entry is not None else 0,
            "message": entry.message if entry is not None else str(error)
        }

        return jsonify(
            success=False,
            error=f"{source.upper()} invalide.",
            errors=[detail]
        ), 400

    except ValueError as error:

        return jsonify(
            success=False,
            error=str(error)
        ), 400

    # Préparation de la réponse

    result = {
        "success": True,
        "valid": not errors,
        "errors": errors
    }

    # Ajouter le XSD généré

    if generating:

        result["xsd"] = ET.tostring(
            schema,
            pretty_print=True,
            encoding="unicode"
        )

    return jsonify(result)