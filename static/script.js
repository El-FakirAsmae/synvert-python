// ========================================
// 1. DOM ELEMENTS
// ========================================

const get = id => document.getElementById(id);

const source = get("sourceFormat");
const target = get("targetFormat");
const tool = get("tool");
const run = get("convertBtn");
const message = get("message");
const issues = get("issues");

let mode = "convert";
let version = 0;
let updating = false;

const states = {};
const highlights = [];

// ========================================
// 2. TOOL CONFIGURATION
// ========================================

const labels = {
    convert: [
        "Data converter",
        "Convert between XML, JSON and YAML.",
        "Convert"
    ],

    validate: [
        "XSD validator",
        "Check your XML against an XSD schema.",
        "Validate"
    ],

    "generate-xsd": [
        "XSD generator",
        "Generate an XSD schema from your XML document.",
        "Generate"
    ]
};

const formats = {
    xml: {
        mode: "application/xml",
        icon: "fa-code",
        color: "var(--accent-text)"
    },

    json: {
        mode: "application/json",
        icon: "fa-file-code",
        color: "#60a5fa"
    },

    yaml: {
        mode: "text/x-yaml",
        icon: "fa-layer-group",
        color: "#fb923c"
    },

    xsd: {
        mode: "application/xml",
        icon: "fa-shield-halved",
        color: "#b294ff"
    }
};

// ========================================
// 3. CODE EDITORS
// ========================================

function createEditor(id, readOnly) {

    const textarea = get(id);

    if (typeof CodeMirror === "undefined") {

        textarea.readOnly = readOnly;

        return {
            getValue: () => textarea.value,

            setValue: value => textarea.value = value,

            on: (event, callback) =>
                textarea.addEventListener("input", callback),

            setOption(key, value) {
                if (key in textarea) textarea[key] = value;
            },

            focus: () => textarea.focus(),

            execCommand: () => textarea.select()
        };
    }

    return CodeMirror.fromTextArea(textarea, {
        theme: "dracula",
        lineNumbers: true,
        readOnly,
        styleActiveLine: !readOnly,
        autoCloseBrackets: true,
        matchBrackets: true,
        indentUnit: 4,
        tabSize: 4,
        dragDrop: false,
        placeholder: textarea.placeholder,

        extraKeys: {
            Tab: "insertSoftTab"
        }
    });
}

const input = createEditor("inputData", false);
const output = createEditor("outputData", true);

// ========================================
// 4. INTERFACE UPDATES
// ========================================

function show(text, type = "") {
    message.textContent = text;
    message.className = type;
}

function updateCounts() {

    const left = input.getValue();
    const right = output.getValue();

    get("inputCount").textContent =
        left.length + (left.length === 1
            ? " character"
            : " characters");

    get("outputCount").textContent =
        right.length + (right.length === 1
            ? " character"
            : " characters");

    get("copyBtn").disabled = !right;
    get("downloadBtn").disabled = !right;

    get("transfer").hidden =
        mode !== "generate-xsd" || !right;
}

function updateFormats() {

    const left = formats[source.value];
    const right = formats[target.value];

    input.setOption("mode", left.mode);
    output.setOption("mode", right.mode);

    get("inputFormat").textContent =
        source.value.toUpperCase();

    get("outputFormat").textContent =
        target.value.toUpperCase();

    get("sourceIcon").className = "fa-solid " + left.icon;
    get("targetIcon").className = "fa-solid " + right.icon;

    get("sourceIcon").style.color = left.color;
    get("targetIcon").style.color = right.color;
}

function setValues(left, right) {

    updating = true;

    input.setValue(left);
    output.setValue(right);

    updating = false;

    updateCounts();
}

// ========================================
// 5. ERROR HANDLING
// ========================================

function clearErrors() {

    issues.replaceChildren();

    for (const item of highlights) {

        item.editor.removeLineClass(
            item.handle,
            "background",
            "line-error"
        );
    }

    highlights.length = 0;
}

function displayErrors(errors = []) {

    clearErrors();

    errors.forEach(error => {

        const editor = error.file === "xsd"
            ? output
            : input;

        const line = error.line - 1;

        const button = document.createElement("button");

        button.textContent =
            `${error.file.toUpperCase()} — Line ${error.line}: ${error.message}`;

        if (line >= 0 && line < editor.lineCount?.()) {

            const handle = editor.addLineClass(
                line,
                "background",
                "line-error"
            );

            highlights.push({ editor, handle });

            button.onclick = () => {

                editor.focus();
                editor.setCursor(line, 0);

                editor.scrollIntoView(
                    { line, ch: 0 },
                    80
                );
            };
        }

        issues.appendChild(button);
    });
}

// ========================================
// 6. TOOL SELECTION
// ========================================

function selectTool(next, replacement) {

    states[mode] = {
        left: input.getValue(),
        right: output.getValue(),
        source: source.value,
        target: target.value
    };

    version++;

    mode = next;
    tool.value = next;

    const state = replacement || states[mode] || {};

    const converter = mode === "convert";
    const validator = mode === "validate";

    const [title, description, action] = labels[mode];

    document.querySelector(".hero h1")
        .firstChild.textContent = title;

    document.querySelector(".hero p")
        .textContent = description;

    get("actionText").textContent = action;

    document.title = "Synvert — " + title;

    source.disabled = !converter;
    target.disabled = !converter;

    get("swapBtn").hidden = !converter;
    get("schemaImport").hidden = !validator;

    get("fileInput").accept = converter
        ? ".xml,.json,.yaml,.yml"
        : ".xml";

    target.querySelector('[value="xsd"]').hidden =
        converter;

    source.value = state.source || "xml";

    target.value = converter
        ? state.target || "json"
        : "xsd";

    output.setOption("readOnly", !validator);
    output.setOption("styleActiveLine", validator);

    input.setOption(
        "placeholder",
        converter
            ? "Paste your code here..."
            : "Paste your XML here..."
    );

    output.setOption(
        "placeholder",
        validator
            ? "Paste your XSD schema here..."
            : "Your result will appear here..."
    );

    clearErrors();

    setValues(
        state.left || "",
        state.right || ""
    );

    updateFormats();

    show("Press Ctrl + Enter to " + action.toLowerCase());
}

tool.onchange = () => selectTool(tool.value);

// ========================================
// 7. DATA CHANGES
// ========================================

function reset() {

    if (updating) return;

    version++;

    clearErrors();

    if (mode !== "validate") {
        output.setValue("");
    }

    show("");
    updateCounts();
}

input.on("change", reset);

output.on("change", () => {

    if (!updating && mode === "validate") {
        reset();
    }

    updateCounts();
});

source.onchange = target.onchange = () => {
    updateFormats();
    reset();
};

// ========================================
// 8. API REQUESTS
// ========================================

async function execute() {

    if (run.disabled) return;

    const xml = input.getValue();
    const xsd = output.getValue();

    if (!xml.trim()) {
        return show("Please enter your data.", "error");
    }

    if (mode === "validate" && !xsd.trim()) {
        return show("Please enter an XSD schema.", "error");
    }

    if (source.value === target.value) {
        return show("Choose two different formats.", "error");
    }

    const bodies = {

        convert: {
            data: xml,
            sourceFormat: source.value,
            targetFormat: target.value
        },

        validate: { xml, xsd },

        "generate-xsd": { xml }
    };

    reset();

    const request = version;
    const start = performance.now();

    run.disabled = true;
    get("exampleBtn").disabled = true;
    tool.disabled = true;

    const icon = run.querySelector("i");

    icon.className = "fa-solid fa-spinner fa-spin";

    show("Processing...", "loading");

    try {

        const response = await fetch("/api/" + mode, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(bodies[mode])
        });

        if (response.status === 413) {
            throw new Error("The request exceeds 5 MB.");
        }

        const result = await response.json();

        if (request !== version) return;

        if (!response.ok || result.valid === false) {

            displayErrors(result.errors);

            return show(
                result.error || "The XML document is invalid.",
                "error"
            );
        }

        if (mode !== "validate") {
            output.setValue(result.xsd ?? result.result);
        }

        const duration = Math.round(
            performance.now() - start
        );

        const messages = {
            convert: "Conversion successful",
            validate: "XML validation successful",
            "generate-xsd": "XSD generated and verified"
        };

        show(
            `✓ ${messages[mode]} · ${duration} ms`,
            "success"
        );

        updateCounts();

    } catch (error) {

        if (request === version) {
            show(error.message, "error");
        }

    } finally {

        run.disabled = false;
        get("exampleBtn").disabled = false;
        tool.disabled = false;

        icon.className = "fa-solid fa-arrow-right";
    }
}

run.onclick = execute;

// ========================================
// 9. TEST GENERATED XSD
// ========================================

get("transfer").onclick = () => {

    const previous = states.validate;

    if (previous?.left || previous?.right) {

        if (!confirm(
            "Replace the current documents in the validator?"
        )) return;
    }

    selectTool("validate", {
        left: input.getValue(),
        right: output.getValue()
    });

    execute();
};

// ========================================
// 10. CLEAR AND SWAP
// ========================================

get("clearBtn").onclick = () => {

    input.setValue("");

    reset();
    input.focus();
};

get("swapBtn").onclick = () => {

    const result = output.getValue();

    [source.value, target.value] =
        [target.value, source.value];

    if (result) input.setValue(result);

    updateFormats();
    reset();
};

// ========================================
// 11. COPY
// ========================================

get("copyBtn").onclick = async () => {

    try {

        await navigator.clipboard.writeText(
            output.getValue()
        );

        show("✓ Copied to clipboard", "success");

    } catch {

        output.focus();
        output.execCommand("selectAll");

        show("Press Ctrl+C to copy.");
    }
};

// ========================================
// 12. DOWNLOAD
// ========================================

get("downloadBtn").onclick = () => {

    const blob = new Blob(
        [output.getValue()],
        { type: "text/plain;charset=utf-8" }
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "synvert." + target.value;

    link.click();

    setTimeout(() => {
        URL.revokeObjectURL(link.href);
    }, 1000);

    show("✓ Download started", "success");
};

// ========================================
// 13. IMPORT FILES
// ========================================

async function importFile(file, schema = false) {

    if (!file) return;

    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase()
        .replace(/^yml$/, "yaml");

    const allowed = schema
        ? ["xsd"]
        : mode === "convert"
            ? ["xml", "json", "yaml"]
            : ["xml"];

    if (!allowed.includes(extension)) {
        return show("Unsupported file format.", "error");
    }

    if (file.size > 5 * 1024 * 1024) {
        return show("The file exceeds 5 MB.", "error");
    }

    const request = ++version;

    try {

        const content = await file.text();

        if (request !== version) return;

        if (schema) {

            output.setValue(content);

        } else {

            source.value = extension;

            if (target.value === extension) {
                target.value =
                    extension === "xml" ? "json" : "xml";
            }

            input.setValue(content);
        }

        updateFormats();
        reset();

        show("✓ File imported successfully", "success");

    } catch {

        show("Unable to read the file.", "error");
    }
}

get("uploadBtn").onclick = () => {
    get("fileInput").click();
};

get("schemaImport").onclick = () => {
    get("schemaFile").click();
};

get("fileInput").onchange = event => {

    importFile(event.target.files[0]);

    event.target.value = "";
};

get("schemaFile").onchange = event => {

    importFile(event.target.files[0], true);

    event.target.value = "";
};

// ========================================
// 14. DRAG AND DROP & FULLSCREEN
// ========================================

document.querySelectorAll(".editor").forEach((panel, index) => {

    panel.ondragover = event => {

        event.preventDefault();

        if (index === 0 || mode === "validate") {
            panel.classList.add("over");
        }
    };

    panel.ondragleave = () => {
        panel.classList.remove("over");
    };

    panel.ondrop = event => {

        event.preventDefault();

        panel.classList.remove("over");

        if (index === 0 || mode === "validate") {

            importFile(
                event.dataTransfer.files[0],
                index === 1
            );
        }
    };

    if (!document.fullscreenEnabled) return;

    const button = document.createElement("button");

    button.className = "fullscreen-btn";
    button.textContent = "⛶";
    button.title = "Toggle fullscreen";

    button.onclick = async () => {

        if (document.fullscreenElement) {
            await document.exitFullscreen();
        } else {
            await panel.requestFullscreen();
        }
    };

    panel.querySelector(".editor-actions").append(button);
});

document.addEventListener("fullscreenchange", () => {

    input.refresh?.();
    output.refresh?.();
});

// ========================================
// 15. EXAMPLES
// ========================================

const examples = {

    xml: `<student>
    <name>Amal</name>
    <city>Rabat</city>
    <major>Computer Science</major>
    <module>Web Services</module>
    <average>17.5</average>
</student>`,

    json: `{
    "student": {
        "name": "Amal",
        "city": "Rabat",
        "major": "Computer Science",
        "module": "Web Services",
        "average": 17.5
    }
}`,

    yaml: `student:
  name: Amal
  city: Rabat
  major: Computer Science
  module: Web Services
  average: 17.5`
};

// XML example

const journal = `<journal>
    <session>
        <type>running</type>
        <heartRate>152</heartRate>
        <distance unit="km">10.2</distance>
    </session>

    <session>
        <type>swimming</type>
        <heartRate>128</heartRate>
        <distance unit="km">1.5</distance>
    </session>
</journal>`;

// XSD example

const schema = `<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">

    <xs:element name="journal">
        <xs:complexType>
            <xs:sequence>

                <xs:element name="session" maxOccurs="unbounded">
                    <xs:complexType>
                        <xs:sequence>

                            <xs:element name="type"
                                        type="xs:string"/>

                            <xs:element name="heartRate"
                                        type="xs:positiveInteger"/>

                            <xs:element name="distance">
                                <xs:complexType>
                                    <xs:simpleContent>
                                        <xs:extension base="xs:decimal">

                                            <xs:attribute name="unit"
                                                type="xs:string"
                                                use="required"/>

                                        </xs:extension>
                                    </xs:simpleContent>
                                </xs:complexType>
                            </xs:element>

                        </xs:sequence>
                    </xs:complexType>
                </xs:element>

            </xs:sequence>
        </xs:complexType>
    </xs:element>

</xs:schema>`;

get("exampleBtn").onclick = () => {

    if (input.getValue() || output.getValue()) {

        if (!confirm(
            "Replace the current content with an example?"
        )) return;
    }

    if (mode === "convert") {

        if (source.value === target.value) {
            target.value =
                source.value === "json" ? "xml" : "json";
        }

        setValues(examples[source.value], "");

    } else {

        setValues(
            journal,
            mode === "validate" ? schema : ""
        );
    }

    updateFormats();
    execute();
};

// ========================================
// 16. BACKGROUND WAVES
// ========================================

const canvas = get("waveCanvas");
const ctx = canvas.getContext("2d");

function drawWaves() {

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return;

    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.scale(ratio, ratio);

    const light = document.body.classList.contains("light");

    const gradient = ctx.createLinearGradient(
        0, 0, width, 0
    );

    gradient.addColorStop(0, "transparent");

    gradient.addColorStop(
        0.3,
        light ? "#478e7399" : "#62bcac99"
    );

    gradient.addColorStop(
        0.75,
        light ? "#5b9015" : "#baf86d"
    );

    gradient.addColorStop(1, "transparent");

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1.1;

    for (let i = 0; i < 35; i++) {

        const t = i / 34;

        ctx.beginPath();

        ctx.moveTo(
            0,
            height * (0.45 + t * 0.39)
        );

        ctx.bezierCurveTo(
            width * 0.29,
            height * (1.05 - t),
            width * 0.36,
            height * (0.02 + t * 1.02),
            width * 0.57,
            height * (0.49 + t * 0.12)
        );

        ctx.bezierCurveTo(
            width * 0.74,
            height * (0.96 - t * 1.12),
            width * 0.78,
            height * (-0.27 + t * 1.38),
            width,
            height * (0.46 + t * 0.22)
        );

        ctx.stroke();
    }
}

window.addEventListener("resize", drawWaves);

// ========================================
// 17. LIGHT AND DARK MODE
// ========================================

function applyTheme(theme) {

    const light = theme === "light";

    document.body.classList.toggle("light", light);

    get("themeBtn").innerHTML = light
        ? '<i class="fa-solid fa-moon"></i>'
        : '<i class="fa-regular fa-sun"></i>';

    drawWaves();
}

get("themeBtn").onclick = () => {

    const theme = document.body.classList.contains("light")
        ? "dark"
        : "light";

    applyTheme(theme);

    localStorage.setItem("synvert-theme", theme);
};

// ========================================
// 18. KEYBOARD SHORTCUT
// ========================================

document.addEventListener("keydown", event => {

    if ((event.ctrlKey || event.metaKey)
        && event.key === "Enter") {

        event.preventDefault();

        execute();
    }
});

// ========================================
// 19. INITIALIZATION
// ========================================

applyTheme(
    localStorage.getItem("synvert-theme") || "dark"
);

selectTool("convert");

document.fonts.ready.then(() => {

    input.refresh?.();
    output.refresh?.();

    drawWaves();
});