function parseValue(value: string, type: "number"): number;
function parseValue(value: string, type: "boolean"): boolean;
function parseValue(value: string, type: "string"): string;

function parseValue(
    value: string,
    type: "number" | "boolean" | "string",
): number | boolean | string {
    if (type === "number") {
        return Number(value);
    } else if (type === "boolean") {
        return value === "true";
    } else {
        return value;
    }
}
const a = parseValue("4", "number");
const b = parseValue("true", "boolean");
const c = parseValue("hello", "string");

console.log(a.toFixed());
console.log(b.valueOf());
console.log(c.toLowerCase());
