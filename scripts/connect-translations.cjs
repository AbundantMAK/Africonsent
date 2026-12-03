
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const files = [
    "app/page.tsx",
    "app/community/page.tsx",
    "app/researcher/page.tsx",
    "app/governance/page.tsx",
    "app/audit/page.tsx",
];

const dictionarySource = fs.readFileSync(
    "lib/translations.ts",
    "utf8"
);

const dictionaryFile = ts.createSourceFile(
    "translations.ts",
    dictionarySource,
    ts.ScriptTarget.Latest,
    true
);

const keys = new Set();

function readDictionary(node) {
    if (
        ts.isPropertyAssignment(node) &&
        ts.isStringLiteral(node.name)
    ) {
        keys.add(node.name.text);
    }

    ts.forEachChild(node, readDictionary);
}

readDictionary(dictionaryFile);

function normalize(text) {
    return text
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim();
}

const translatedAttributes = new Set([
    "placeholder",
    "aria-label",
    "title",
]);

const displayExpressions = new Set([
    "item.title",
    "item.description",
    "item.status",
    "portal.title",
    "portal.description",
    "portal.action",
    "step.title",
    "step.description",
    "permission.title",
    "permission.description",
    "request.category",
    "request.duration",
    "request.status",
    "consent",
    "event.category",
    "event.title",
    "event.description",
    "message",
]);

function processFile(file) {
    if (!fs.existsSync(file)) {
        console.log("Missing:", file);
        return;
    }

    const original = fs.readFileSync(file, "utf8");

    if (original.includes("const { t } = useLanguage();")) {
        console.log("Already connected:", file);
        return;
    }

    const source = ts.createSourceFile(
        file,
        original,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX
    );

    const edits = [];

    function replace(start, end, text) {
        edits.push({ start, end, text });
    }

    function visit(node) {
        // Translate visible JSX text.
        if (ts.isJsxText(node)) {
            const text = normalize(node.getText(source));

            if (text && keys.has(text)) {
                replace(
                    node.getFullStart(),
                    node.getEnd(),
                    `{t(${JSON.stringify(text)})}`
                );
            }

            return;
        }

        // Translate placeholders and accessible labels.
        if (
            ts.isJsxAttribute(node) &&
            translatedAttributes.has(node.name.getText(source)) &&
            node.initializer &&
            ts.isStringLiteral(node.initializer)
        ) {
            const text = node.initializer.text;

            if (keys.has(text)) {
                replace(
                    node.initializer.getStart(source),
                    node.initializer.getEnd(),
                    `{t(${JSON.stringify(text)})}`
                );
            }

            return;
        }

        // Preserve select option values in English.
        // Only translate the displayed option label.
        if (
            ts.isJsxElement(node) &&
            node.openingElement.tagName.getText(source) === "option"
        ) {
            const text = normalize(
                node.children
                    .map((child) => child.getText(source))
                    .join("")
            );

            if (keys.has(text)) {
                const hasValue =
                    node.openingElement.attributes.properties.some(
                        (attribute) =>
                            ts.isJsxAttribute(attribute) &&
                            attribute.name.getText(source) === "value"
                    );

                if (!hasValue) {
                    replace(
                        node.openingElement.getEnd() - 1,
                        node.openingElement.getEnd() - 1,
                        ` value=${JSON.stringify(text)}`
                    );
                }

                for (const child of node.children) {
                    visit(child);
                }

                return;
            }
        }

        // Translate displayed values, not stored values.
        if (
            ts.isJsxExpression(node) &&
            !ts.isJsxAttribute(node.parent) &&
            node.expression
        ) {
            const expression =
                node.expression.getText(source);

            if (displayExpressions.has(expression)) {
                replace(
                    node.expression.getStart(source),
                    node.expression.getEnd(),
                    `t(${expression})`
                );

                return;
            }

            // Translate display-only conditional strings.
            if (ts.isConditionalExpression(node.expression)) {
                function translateBranches(branch) {
                    if (ts.isStringLiteral(branch)) {
                        if (keys.has(branch.text)) {
                            replace(
                                branch.getStart(source),
                                branch.getEnd(),
                                `t(${JSON.stringify(branch.text)})`
                            );
                        }
                    } else if (
                        ts.isConditionalExpression(branch)
                    ) {
                        translateBranches(branch.whenTrue);
                        translateBranches(branch.whenFalse);
                    }
                }

                translateBranches(node.expression);
            }
        }

        ts.forEachChild(node, visit);
    }

    visit(source);

    // Connect the page to the language provider.
    const pageFunction = source.statements.find(
        (statement) =>
            ts.isFunctionDeclaration(statement) &&
            statement.body &&
            statement.modifiers?.some(
                (modifier) =>
                    modifier.kind === ts.SyntaxKind.DefaultKeyword
            )
    );

    if (!pageFunction) {
        console.log("Page component not found:", file);
        return;
    }

    replace(
        pageFunction.body.getStart(source) + 1,
        pageFunction.body.getStart(source) + 1,
        "\n  const { t } = useLanguage();\n"
    );

    edits.sort((a, b) => b.start - a.start);

    let updated = original;

    for (const edit of edits) {
        updated =
            updated.slice(0, edit.start) +
            edit.text +
            updated.slice(edit.end);
    }

    const languageImport =
        'import { useLanguage } from "@/components/language-provider";\n';

    const firstImport = updated.indexOf("import ");

    if (firstImport === -1) {
        console.log("Import not found:", file);
        return;
    }

    updated =
        updated.slice(0, firstImport) +
        languageImport +
        updated.slice(firstImport);

    // The homepage needs to be a client component.
    if (
        !/^\s*["']use client["'];/.test(updated)
    ) {
        updated = '"use client";\n\n' + updated;
    }

    // Check syntax before saving.
    const checked = ts.createSourceFile(
        file,
        updated,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX
    );

    if (checked.parseDiagnostics.length > 0) {
        console.log("Syntax check failed:", file);
        return;
    }

    // Save a backup outside the application routes.
    const backupPath = path.join(
        "backups",
        "before-translation-integration",
        file
    );

    fs.mkdirSync(path.dirname(backupPath), {
        recursive: true,
    });

    if (!fs.existsSync(backupPath)) {
        fs.writeFileSync(backupPath, original, "utf8");
    }

    fs.writeFileSync(file, updated, "utf8");

    console.log(
        `Successfully translated: ${file} (${edits.length - 1} edits)`
    );
}

console.log("Translation keys loaded:", keys.size);

for (const file of files) {
    processFile(file);
}

console.log("\nTranslation integration complete.");
