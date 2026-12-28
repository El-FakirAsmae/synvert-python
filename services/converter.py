import json
import xmltodict
import yaml
from xml.parsers.expat import ExpatError


# =========================================
# 1. Lecture des données
# =========================================

def parse_data(data, source_format):

    if source_format == "json":
        return json.loads(data)

    elif source_format == "xml":
        return xmltodict.parse(
            data,
            attr_prefix="@_",
            cdata_key="#text",
            disable_entities=True
        )

    elif source_format == "yaml":
        return yaml.safe_load(data)

    else:
        raise ValueError("Format source invalide.")


# =========================================
# 2. Préparation des données pour XML
# =========================================

def prepare_xml(data):

    if isinstance(data, dict) and len(data) == 1:

        key = next(iter(data))

        if (
                isinstance(key, str)
                and not key.startswith("@_")
                and key != "#text"
                and not isinstance(data[key], list)
        ):
            return data

    if isinstance(data, list):
        return {"root": {"item": data}}

    return {"root": data}


# =========================================
# 3. Génération du format cible
# =========================================

def format_data(data, target_format):

    if target_format == "json":

        return json.dumps(
            data,
            indent=4,
            ensure_ascii=False,
            allow_nan=False
        )

    elif target_format == "xml":

        xml_data = prepare_xml(data)

        result = xmltodict.unparse(
            xml_data,
            pretty=True,
            indent="    ",
            attr_prefix="@_",
            cdata_key="#text"
        )

        # Vérification du XML généré
        xmltodict.parse(result, disable_entities=True)

        return result

    elif target_format == "yaml":

        return yaml.safe_dump(
            data,
            allow_unicode=True,
            sort_keys=False,
            default_flow_style=False
        )

    else:
        raise ValueError("Format cible invalide.")


# =========================================
# 4. Fonction principale de conversion
# =========================================

def convert_data(data, source_format, target_format):

    if not isinstance(data, str) or not data.strip():
        raise ValueError("Veuillez saisir des données.")

    if source_format == target_format:
        raise ValueError("Choisissez deux formats différents.")

    try:

        parsed_data = parse_data(data, source_format)

        result = format_data(parsed_data, target_format)

        return result

    except json.JSONDecodeError as error:

        raise ValueError(
            f"JSON invalide à la ligne {error.lineno}, "
            f"colonne {error.colno} : {error.msg}"
        ) from error

    except ExpatError as error:

        raise ValueError(
            f"XML invalide : {error}"
        ) from error

    except yaml.YAMLError as error:

        raise ValueError(
            f"YAML invalide : {error}"
        ) from error

    except TypeError as error:

        raise ValueError(
            f"Type de données incompatible : {error}"
        ) from error