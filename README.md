<div align="center">

# ⚡ Synvert

### Structured Data Converter & XML Schema Toolkit

Convert, validate and generate structured data through a single web application.

![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?style=for-the-badge&logo=flask&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

![XML](https://img.shields.io/badge/XML-8BC34A?style=flat-square)
![JSON](https://img.shields.io/badge/JSON-2196F3?style=flat-square)
![YAML](https://img.shields.io/badge/YAML-FF9800?style=flat-square)
![XSD](https://img.shields.io/badge/XSD-9C27B0?style=flat-square)
![REST API](https://img.shields.io/badge/REST-API-009688?style=flat-square)

</div>

---

<br>

<p align="center">
  <img src="screenshots/converter.png" alt="Synvert Interface" width="100%">
</p>

<br>

## 📖 Overview

**Synvert** is a web application developed with Python and Flask that simplifies the manipulation of structured data formats.

It provides an interactive environment for converting documents between XML, JSON and YAML, validating XML documents against XSD schemas, and generating XML schemas automatically from existing XML documents.

The application follows a client-server architecture and exposes a REST API that can also be consumed independently by other applications.

## 📑 Table of Contents

- [Features](#-features)
- [Application Preview](#-application-preview)
- [Technologies](#-technologies)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [API Documentation](#-api-documentation)
- [Usage Examples](#-usage-examples)
- [Error Handling](#-error-handling)
- [Technical Concepts](#-technical-concepts)
- [Limitations](#-limitations)
- [Future Improvements](#-future-improvements)

---

## 🚀 Features

### 1. Data Converter

Convert structured data between three widely used formats.

| Source | Target | Supported |
|--------|--------|-----------|
| XML | JSON | ✅ |
| XML | YAML | ✅ |
| JSON | XML | ✅ |
| JSON | YAML | ✅ |
| YAML | XML | ✅ |
| YAML | JSON | ✅ |

The conversion engine uses Python dictionaries, lists and scalar values as an intermediate representation.

### 2. XSD Validator

Validate XML documents against XML Schema Definitions.

- XML syntax verification
- XSD schema validation
- Data type verification
- Attribute validation
- Cardinality verification
- Restriction and enumeration validation
- Detailed error messages with line numbers
- Interactive highlighting of invalid lines

### 3. XSD Generator

Automatically generate an XML Schema Definition from an existing XML document.

The generator supports the inference of:

- Simple and complex elements
- Nested XML structures
- XML attributes
- Repeated elements
- Optional elements
- Simple content with attributes
- Element sequences

#### Automatic data type detection

| XML value | Inferred XSD type |
|-----------|-------------------|
| `Hello World` | `xs:string` |
| `42` | `xs:integer` |
| `15.75` | `xs:decimal` |
| `true` | `xs:boolean` |
| `2026-12-10` | `xs:date` |
| `2026-12-10T08:30:00` | `xs:dateTime` |
| `PT45M` | `xs:duration` |

Generated schemas are automatically checked against their original XML documents.

### 4. Interactive User Interface

- Syntax highlighting
- Line numbering
- Dark and light themes
- Drag-and-drop file upload
- Fullscreen code editors on supported browsers
- Automatic character counters
- Dynamic loading of examples
- Clipboard integration
- File import and download
- Format swapping
- Execution time measurement
- Responsive design
- Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Enter` | Execute the selected operation |
| `Esc` | Exit fullscreen mode |

---
## 📸 Application Preview

Explore the Synvert interface and its main features, from data
conversion to XML Schema validation and generation.

<table>
  <tr>
    <td width="50%" align="center">
      <h3>🔄 Data Converter</h3>
      <img src="screenshots/converter.png" width="100%" alt="Data Converter">
      <br><br>
      <sub>Convert between XML, JSON and YAML.</sub>
    </td>
    <td width="50%" align="center">
      <h3>🛡️ XSD Validator</h3>
      <img src="screenshots/validator.png" width="100%" alt="XSD Validator">
      <br><br>
      <sub>Validate XML documents against XSD schemas.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <h3>⚡ XSD Generator</h3>
      <img src="screenshots/generator.png" width="100%" alt="XSD Generator">
      <br><br>
      <sub>Automatically generate schemas from XML documents.</sub>
    </td>
    <td width="50%" align="center">
      <h3>☀️ Light Mode</h3>
      <img src="screenshots/light-mode.png" width="100%" alt="Light Mode">
      <br><br>
      <sub>Switch between light and dark themes.</sub>
    </td>
  </tr>
</table>

---
## 🛠 Technologies

### Backend

| Technology | Purpose |
|------------|---------|
| Python | Backend programming language |
| Flask | Web framework and REST API |
| lxml | XML processing and XSD validation |
| xmltodict | XML parsing and serialization |
| PyYAML | YAML parsing and serialization |
| JSON | Native Python JSON processing |

### Frontend

| Technology | Purpose |
|------------|---------|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | User interactions and API communication |
| CodeMirror | Interactive code editors |
| Font Awesome | Interface icons |
| Canvas API | Graphical background effects |
| Fetch API | Asynchronous HTTP requests |
| LocalStorage | Theme preference persistence |

---

## 🏗 Architecture

Synvert follows a layered client-server architecture with a separation of responsibilities between the presentation layer, API routes and business logic.

```mermaid
flowchart TD
    A[User] --> B[Web Interface]
    B --> C[JavaScript Fetch API]
    C -->|HTTP POST| D[Flask Server]

    D --> E[Conversion Route]
    D --> F[Schema Routes]

    E --> G[Conversion Service]
    F --> H[Schema Service]

    G --> I[JSON]
    G --> J[xmltodict]
    G --> K[PyYAML]

    H --> L[lxml]

    G --> M[JSON Response]
    H --> M

    M --> B
```

### Conversion Process

The conversion process consists of two main operations.

1. **Deserialization** transforms the source document into Python objects.
2. **Serialization** generates the target document from those objects.

```mermaid
flowchart LR
    A[XML] --> D[Deserialization]
    B[JSON] --> D
    C[YAML] --> D

    D --> E[Python Objects]

    E --> F[Serialization]

    F --> G[XML]
    F --> H[JSON]
    F --> I[YAML]
```

This approach reduces code duplication and makes it easier to extend the application with additional formats.

---

## 📂 Project Structure

```text
synvert-python/
│
├── screenshots/
│   ├── converter.png
│   ├── generator.png
│   ├── validator.png
│   └── light-mode.png
│
├── routes/
│   ├── convert.py          # Conversion API endpoint
│   └── schema.py           # XSD validation and generation endpoints
│
├── services/
│   ├── converter.py        # Data conversion logic
│   └── schema.py           # XML and XSD processing
│
├── static/
│   ├── style.css           # Application styling
│   └── script.js           # Frontend logic and API communication
│
├── templates/
│   └── index.html          # Main user interface
│
├── app.py                  # Application entry point
├── requirements.txt        # Python dependencies
├── .gitignore              # Git exclusion rules
└── README.md               # Project documentation
```

---

## ⚙️ Installation

### Prerequisites

- Python 3.12
- pip
- Git
- A modern web browser
- Internet access to load external frontend libraries

### 1. Clone the repository

```bash
git clone https://github.com/El-FakirAsmae/synvert-python.git
```

### 2. Navigate to the project directory

```bash
cd synvert-python
```

### 3. Create a virtual environment

```bash
python -m venv .venv
```

### 4. Activate the virtual environment

**Windows (PowerShell)**

```powershell
.\.venv\Scripts\Activate.ps1
```

**Linux / macOS**

```bash
source .venv/bin/activate
```

### 5. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 6. Run the application

```bash
python app.py
```

### 7. Open the application

Navigate to [http://localhost:5000](http://localhost:5000) in your browser.

---

## 🔌 API Documentation

Synvert exposes three main REST API endpoints.

### Base URL

```text
http://localhost:5000/api
```

### Available endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/convert` | Convert structured data |
| `POST` | `/api/validate` | Validate XML against XSD |
| `POST` | `/api/generate-xsd` | Generate an XSD schema |
| `GET` | `/test` | Check server availability |

All POST requests use the following HTTP header.

```http
Content-Type: application/json
```

### 1. Data Conversion

```http
POST /api/convert
```

#### Request

```json
{
    "data": "<student><name>Amal</name><age>22</age></student>",
    "sourceFormat": "xml",
    "targetFormat": "json"
}
```

#### Response

```json
{
    "success": true,
    "result": "{\n    \"student\": {\n        \"name\": \"Amal\",\n        \"age\": \"22\"\n    }\n}"
}
```

### 2. XML Validation

```http
POST /api/validate
```

#### Request

```json
{
    "xml": "<age>22</age>",
    "xsd": "<xs:schema xmlns:xs=\"http://www.w3.org/2001/XMLSchema\"><xs:element name=\"age\" type=\"xs:positiveInteger\"/></xs:schema>"
}
```

#### Successful validation

```json
{
    "success": true,
    "valid": true,
    "errors": []
}
```

#### Failed validation

For an XML document containing `<age>-5</age>`, the API returns validation details similar to the following response.

```json
{
    "success": true,
    "valid": false,
    "errors": [
        {
            "file": "xml",
            "line": 1,
            "message": "Element 'age': '-5' is not a valid value of the atomic type 'xs:positiveInteger'."
        }
    ]
}
```

The `success` property indicates whether the validation operation was executed successfully. The `valid` property indicates whether the XML document conforms to the supplied schema.

### 3. XSD Generation

```http
POST /api/generate-xsd
```

#### Request

```json
{
    "xml": "<student><name>Amal</name><age>22</age></student>"
}
```

The API returns a JSON response containing the generated schema in the `xsd` property, together with the validation status and any errors.

#### Generated XSD

```xml
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
    <xs:element name="student">
        <xs:complexType>
            <xs:sequence>
                <xs:element name="name" type="xs:string"/>
                <xs:element name="age" type="xs:integer"/>
            </xs:sequence>
        </xs:complexType>
    </xs:element>
</xs:schema>
```

---

## 💡 Usage Examples

### XML Input

```xml
<student>
    <name>Amal</name>
    <city>Rabat</city>
    <field>Computer Science</field>
    <average>17.5</average>
</student>
```

### JSON Output

```json
{
    "student": {
        "name": "Amal",
        "city": "Rabat",
        "field": "Computer Science",
        "average": "17.5"
    }
}
```

### YAML Output

```yaml
student:
  name: Amal
  city: Rabat
  field: Computer Science
  average: '17.5'
```

### XML Attributes

Synvert preserves XML attributes using the `@_` prefix and represents text content using the `#text` property when attributes are present.

#### XML

```xml
<distance unit="km">10.2</distance>
```

#### JSON

```json
{
    "distance": {
        "@_unit": "km",
        "#text": "10.2"
    }
}
```

---

## 🏃 ETML Example

The application includes an example inspired by ETML (Endurance Training Markup Language), a markup language designed to represent sports training sessions.

```xml
<journal>
    <seance>
        <type>course</type>
        <rythmeCardiaque>152</rythmeCardiaque>
        <distance unite="km">10.2</distance>
    </seance>

    <seance>
        <type>nage</type>
        <rythmeCardiaque>128</rythmeCardiaque>
        <distance unite="km">1.5</distance>
    </seance>
</journal>
```

This example demonstrates several XML Schema concepts:

- Nested elements
- Complex types
- Simple content
- XML attributes
- Repeated elements
- Positive integer constraints
- Decimal values
- Element cardinality

Users can generate a schema from the document, modify it and validate the original XML against the resulting schema.

---

## ⚠️ Error Handling

The application provides feedback for common processing errors.

| Error | Example |
|-------|---------|
| Invalid XML | Mismatched closing tags |
| Invalid JSON | Missing commas or brackets |
| Invalid YAML | Incorrect indentation |
| Invalid XSD | Incorrect schema definition |
| Validation failure | Invalid data type |
| Empty input | Missing source document |
| Unsupported format | Invalid file extension |
| Request too large | Request exceeding 5 MiB |

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200 OK` | Request processed successfully |
| `400 Bad Request` | Invalid request or malformed input |
| `404 Not Found` | Unknown endpoint |
| `413 Content Too Large` | Request exceeds the configured size limit |
| `500 Internal Server Error` | Unexpected server error |

---

## 🧠 Technical Concepts

The project demonstrates the practical implementation of the following concepts:

- Client-server architecture
- RESTful web services
- HTTP requests and responses
- JSON-based API communication
- Data serialization and deserialization
- XML parsing and schema validation
- Recursive algorithms
- Automatic data type inference
- Separation of concerns
- Asynchronous programming
- Exception handling
- DOM manipulation

---

## 📌 Limitations

- XML, JSON and YAML have different data models, which may affect the preservation of data types during conversion.
- Automatically generated XSD schemas are inferred from the provided XML samples.
- Business rules such as enumerations and custom numerical restrictions may require manual refinement.
- XSD generation currently supports XML documents without namespaces or mixed content.
- Schema validation requires a standalone XSD document.
- The maximum HTTP request size is 5 MiB.

---

## 🔮 Future Improvements

- [ ] CSV and TOML format support
- [ ] JSON Schema validation
- [ ] Batch file conversion
- [ ] Conversion history
- [ ] OpenAPI and Swagger documentation
- [ ] XML namespace support for schema generation
- [ ] Docker containerization

---

<div align="center">

### Synvert

**Structured data, simplified.**

Built with Python & Flask 🐍

</div>
