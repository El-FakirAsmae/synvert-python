import re
from graphlib import TopologicalSorter, CycleError
from lxml import etree as ET


XS = "http://www.w3.org/2001/XMLSchema"


# Lecture sécurisée du document XML

def parse(text):

    if not isinstance(text, str) or not text.strip():
        raise ValueError("Document vide.")

    parser = ET.XMLParser(
        resolve_entities=False,
        no_network=True,
        load_dtd=False,
        remove_comments=True,
        remove_pis=True,
        encoding="utf-8"
    )

    root = ET.fromstring(text.encode("utf-8"), parser)

    if root.getroottree().docinfo.doctype:
        raise ValueError("Les DTD ne sont pas acceptées.")

    return root


# Validation XML avec XSD

def validate(root, schema):

    for directive in ("include", "import", "redefine", "override"):

        if schema.find(f".//{{{XS}}}{directive}") is not None:
            raise ValueError("Utilisez un schéma XSD autonome.")

    validator = ET.XMLSchema(schema)

    validator.validate(root)

    errors = []

    for entry in validator.error_log:

        if entry.level >= 2:

            errors.append({
                "file": "xml",
                "line": entry.line,
                "message": entry.message
            })

    return errors


# Création des validateurs de types simples

def type_check(name):

    schema = ET.Element(
        f"{{{XS}}}schema",
        nsmap={"xs": XS}
    )

    ET.SubElement(
        schema,
        f"{{{XS}}}element",
        name="v",
        type="xs:" + name
    )

    return ET.XMLSchema(schema)


TYPES = (
    "boolean",
    "integer",
    "decimal",
    "date",
    "dateTime",
    "duration"
)

TYPE_CHECKS = {
    name: type_check(name)
    for name in TYPES
}


# Vérifier une valeur selon un type XSD

def matches(name, value):

    sample = ET.Element("v")

    sample.text = value

    return TYPE_CHECKS[name].validate(sample)


# Détection automatique des types

def infer_type(values):

    values = [value.strip() for value in values]

    for name in TYPES:

        if name == "boolean" and set(values) - {"true", "false"}:
            continue

        if name in ("integer", "decimal"):

            if any(re.match(r"[+-]?0\d", value) for value in values):
                continue

        if all(matches(name, value) for value in values):
            return "xs:" + name

    return "xs:string"


# Création d'une balise XSD

def add(parent, tag, **attributes):

    return ET.SubElement(
        parent,
        f"{{{XS}}}{tag}",
        **attributes
    )


# Génération récursive des éléments

def describe(parent, samples, **occurs):

    element = add(
        parent,
        "element",
        name=samples[0].tag,
        **occurs
    )

    attributes = sorted({
        key
        for node in samples
        for key in node.attrib
    })

    groups = {}

    order = TopologicalSorter()

    # Analyse des sous-éléments

    for node in samples:

        previous = None

        for child in node:

            groups.setdefault(child.tag, []).append(child)

            order.add(child.tag)

            if previous and previous != child.tag:
                order.add(child.tag, previous)

            previous = child.tag

    # Cas d'un élément complexe

    if groups:

        for node in samples:

            has_text = (node.text or "").strip()

            has_tail = any(
                (child.tail or "").strip()
                for child in node
            )

            if has_text or has_tail:
                raise ValueError(
                    "Le contenu XML mixte n'est pas pris en charge."
                )

        container = add(element, "complexType")

        sequence = add(container, "sequence")

        try:

            names = list(order.static_order())

        except CycleError:

            raise ValueError(
                "L'ordre des éléments varie dans le document."
            ) from None

        for name in names:

            counts = [
                len(node.findall(name))
                for node in samples
            ]

            limits = {}

            if min(counts) == 0:
                limits["minOccurs"] = "0"

            if max(counts) > 1:
                limits["maxOccurs"] = "unbounded"

            describe(
                sequence,
                groups[name],
                **limits
            )

    # Cas d'un élément simple

    else:

        base = infer_type([
            node.text or ""
            for node in samples
        ])

        if not attributes:

            element.set("type", base)

            return

        # Cas d'un élément simple avec attributs

        complex_type = add(element, "complexType")

        content = add(complex_type, "simpleContent")

        container = add(
            content,
            "extension",
            base=base
        )

    # Génération des attributs

    for key in attributes:

        values = [
            node.get(key)
            for node in samples
            if key in node.attrib
        ]

        use = (
            "required"
            if len(values) == len(samples)
            else "optional"
        )

        add(
            container,
            "attribute",
            name=key,
            type=infer_type(values),
            use=use
        )


# Génération du schéma complet

def generate(root):

    for node in root.iter():

        if node.tag.startswith("{"):

            raise ValueError(
                "Les éléments avec namespace ne sont pas pris en charge."
            )

        node.attrib.pop(
            "{http://www.w3.org/2001/XMLSchema-instance}noNamespaceSchemaLocation",
            None
        )

        if any(key.startswith("{") for key in node.attrib):

            raise ValueError(
                "Attribut avec namespace non pris en charge."
            )

    schema = ET.Element(
        f"{{{XS}}}schema",
        nsmap={"xs": XS}
    )

    describe(schema, [root])

    return schema