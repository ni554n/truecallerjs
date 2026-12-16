"use strict";
// MIT License
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildXml = void 0;
// Copyright (c) 2021 Emmadi Sumith Kumar
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
/**
 * Tiny dependency-free XML serializer.
 *
 * Replaces the previous `xml2js` dependency, whose parser pulls in the Node
 * built-ins `stream`, `events` and `timers` (via `sax`) and therefore could not
 * be bundled for Cloudflare Workers without the `nodejs_compat` flag. This
 * serializer is pure, synchronous JavaScript and runs on every runtime.
 *
 * The output mirrors the shape `xml2js`'s `Builder` produced for the
 * `{ data: [...] }` payload used by the search response formatter: the sole
 * top-level key becomes the document root and each array element's own fields
 * are emitted directly inside it.
 */
const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
function escapeText(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}
function isPlainObject(value) {
    return (typeof value === "object" &&
        value !== null &&
        !Array.isArray(value));
}
function indentOf(depth) {
    return "  ".repeat(depth);
}
function renderNode(name, value, depth) {
    if (value === undefined || value === null) {
        return `${indentOf(depth)}<${name}/>`;
    }
    if (Array.isArray(value)) {
        // Repeat the element once per item, matching xml2js.
        return value
            .map((item) => renderNode(name, item, depth))
            .join("\n");
    }
    if (isPlainObject(value)) {
        const inner = renderEntries(value, depth + 1);
        if (inner.length === 0) {
            return `${indentOf(depth)}<${name}/>`;
        }
        return `${indentOf(depth)}<${name}>\n${inner}\n${indentOf(depth)}</${name}>`;
    }
    return `${indentOf(depth)}<${name}>${escapeText(String(value))}</${name}>`;
}
function renderEntries(object, depth) {
    return Object.entries(object)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => renderNode(key, value, depth))
        .join("\n");
}
/**
 * Serialize a JSON-compatible value to an XML document string.
 */
function buildXml(input) {
    if (!isPlainObject(input)) {
        return `${XML_HEADER}\n${renderNode("root", input, 0)}`;
    }
    const keys = Object.keys(input);
    const rootName = keys.length === 1 ? keys[0] : "root";
    const rootValue = keys.length === 1 ? input[rootName] : input;
    let body;
    if (Array.isArray(rootValue)) {
        body = rootValue
            .map((item) => isPlainObject(item)
            ? renderEntries(item, 1)
            : renderNode("item", item, 1))
            .filter((part) => part.length > 0)
            .join("\n");
    }
    else if (isPlainObject(rootValue)) {
        body = renderEntries(rootValue, 1);
    }
    else {
        return `${XML_HEADER}\n${renderNode(rootName, rootValue, 0)}`;
    }
    if (body.length === 0) {
        return `${XML_HEADER}\n<${rootName}/>`;
    }
    return `${XML_HEADER}\n<${rootName}>\n${body}\n</${rootName}>`;
}
exports.buildXml = buildXml;
