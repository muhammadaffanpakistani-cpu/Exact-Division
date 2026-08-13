// ============================================================
// EXACT DIVISION APP
// No rounding
// Uses exact rational numbers internally
// ============================================================


// ------------------------------------------------------------
// DOM ELEMENTS
// ------------------------------------------------------------

const originalInput = document.getElementById("originalNumber");
const divisorInput = document.getElementById("divisor");

const calculateBtn = document.getElementById("calculateBtn");
const multiplyBtn = document.getElementById("multiplyBtn");

const errorBox = document.getElementById("error");

const divisionSection = document.getElementById("divisionSection");
const multiplySection = document.getElementById("multiplySection");
const finalResultBox = document.getElementById("finalResultBox");
const explanation = document.getElementById("explanation");

const divisionExpression =
    document.getElementById("divisionExpression");

const decimalResult =
    document.getElementById("decimalResult");

const fractionResult =
    document.getElementById("fractionResult");

const multiplyExpression =
    document.getElementById("multiplyExpression");

const finalResult =
    document.getElementById("finalResult");

const status =
    document.getElementById("status");

const explanationContent =
    document.getElementById("explanationContent");


// ------------------------------------------------------------
// EXACT FRACTION CLASS
// ------------------------------------------------------------

class Fraction {

    constructor(numerator, denominator = 1) {

        if (denominator === 0n) {
            throw new Error("Cannot divide by zero.");
        }

        if (denominator < 0n) {
            numerator = -numerator;
            denominator = -denominator;
        }

        const divisor = gcd(
            numerator < 0n ? -numerator : numerator,
            denominator
        );

        this.numerator = numerator / divisor;
        this.denominator = denominator / divisor;
    }


    add(other) {

        return new Fraction(
            this.numerator * other.denominator +
            other.numerator * this.denominator,

            this.denominator * other.denominator
        );
    }


    subtract(other) {

        return new Fraction(
            this.numerator * other.denominator -
            other.numerator * this.denominator,

            this.denominator * other.denominator
        );
    }


    multiply(other) {

        return new Fraction(
            this.numerator * other.numerator,

            this.denominator * other.denominator
        );
    }


    divide(other) {

        if (other.numerator === 0n) {
            throw new Error("Cannot divide by zero.");
        }

        return new Fraction(
            this.numerator * other.denominator,

            this.denominator * other.numerator
        );
    }


    equals(other) {

        return (
            this.numerator === other.numerator &&
            this.denominator === other.denominator
        );
    }


    isInteger() {

        return this.denominator === 1n;
    }


    toFractionString() {

        if (this.denominator === 1n) {
            return this.numerator.toString();
        }

        return `${this.numerator}/${this.denominator}`;
    }


    toRepeatingDecimal() {

        if (this.denominator === 1n) {
            return this.numerator.toString();
        }

        let numerator = this.numerator;
        let denominator = this.denominator;

        let sign = "";

        if (numerator < 0n) {
            sign = "-";
            numerator = -numerator;
        }

        const integerPart = numerator / denominator;

        let remainder = numerator % denominator;

        if (remainder === 0n) {
            return sign + integerPart.toString();
        }

        const digits = [];
        const seen = new Map();

        let repeatStart = -1;

        while (remainder !== 0n) {

            const remainderKey = remainder.toString();

            if (seen.has(remainderKey)) {
                repeatStart = seen.get(remainderKey);
                break;
            }

            seen.set(remainderKey, digits.length);

            remainder *= 10n;

            const digit = remainder / denominator;

            remainder %= denominator;

            digits.push(digit.toString());
        }

        if (repeatStart !== -1) {

            const nonRepeating =
                digits.slice(0, repeatStart).join("");

            const repeating =
                digits.slice(repeatStart).join("");

            return (
                sign +
                integerPart.toString() +
                "." +
                nonRepeating +
                repeating +
                "..."
            );
        }

        return (
            sign +
            integerPart.toString() +
            "." +
            digits.join("")
        );
    }
}


// ------------------------------------------------------------
// GREATEST COMMON DIVISOR
// ------------------------------------------------------------

function gcd(a, b) {

    while (b !== 0n) {

        const temp = a % b;

        a = b;
        b = temp;
    }

    return a;
}


// ------------------------------------------------------------
// DECIMAL / INTEGER INPUT → EXACT FRACTION
// ------------------------------------------------------------

function parseExactNumber(value) {

    value = value.trim();

    if (value === "") {
        throw new Error("Please enter a number.");
    }


    // Scientific notation
    if (/e/i.test(value)) {

        const number = Number(value);

        if (!Number.isFinite(number)) {
            throw new Error("Invalid number.");
        }

        return decimalToFraction(value);
    }


    return decimalToFraction(value);
}


// ------------------------------------------------------------
// DECIMAL TO FRACTION WITHOUT ROUNDING
// ------------------------------------------------------------

function decimalToFraction(value) {

    value = value.trim();

    let sign = 1n;

    if (value.startsWith("-")) {
        sign = -1n;
        value = value.substring(1);
    }


    if (!/^\d+(\.\d+)?$/.test(value)) {
        throw new Error(`Invalid number: ${value}`);
    }


    const parts = value.split(".");

    const whole = parts[0];

    if (!parts[1]) {

        return new Fraction(
            sign * BigInt(whole),
            1n
        );
    }


    const decimalPart = parts[1];

    const denominator =
        10n ** BigInt(decimalPart.length);

    const numerator =
        BigInt(whole) * denominator +
        BigInt(decimalPart);


    return new Fraction(
        sign * numerator,
        denominator
    );
}


// ------------------------------------------------------------
// GLOBAL STATE
// ------------------------------------------------------------

let originalFraction = null;
let divisorFraction = null;
let divisionFraction = null;


// ------------------------------------------------------------
// ERROR HANDLING
// ------------------------------------------------------------

function showError(message) {

    errorBox.textContent = message;
}


function clearError() {

    errorBox.textContent = "";
}


// ------------------------------------------------------------
// CALCULATE DIVISION
// ------------------------------------------------------------

calculateBtn.addEventListener("click", () => {

    clearError();

    try {

        const originalValue = originalInput.value;
        const divisorValue = divisorInput.value;


        if (originalValue === "") {
            throw new Error("Please enter the original number.");
        }

        if (divisorValue === "") {
            throw new Error("Please enter the divisor.");
        }


        originalFraction =
            parseExactNumber(originalValue);

        divisorFraction =
            parseExactNumber(divisorValue);


        if (divisorFraction.numerator === 0n) {
            throw new Error("Cannot divide by zero.");
        }


        // EXACT division
        divisionFraction =
            originalFraction.divide(divisorFraction);


        // Display original expression
        divisionExpression.textContent =
            `${originalFraction.toFractionString()} ÷ ${divisorFraction.toFractionString()}`;


        // Display repeating decimal
        decimalResult.textContent =
            divisionFraction.toRepeatingDecimal();


        // Show exact fraction
        fractionResult.textContent =
            `Exact value: ${divisionFraction.toFractionString()}`;


        // Prepare multiply-back expression
        multiplyExpression.textContent =
            `${divisionFraction.toRepeatingDecimal()} × ${divisorFraction.toFractionString()}`;


        divisionSection.classList.remove("hidden");
        multiplySection.classList.remove("hidden");

        finalResultBox.classList.add("hidden");
        explanation.classList.add("hidden");


    } catch (error) {

        showError(error.message);

        divisionSection.classList.add("hidden");
        multiplySection.classList.add("hidden");
        finalResultBox.classList.add("hidden");
        explanation.classList.add("hidden");
    }
});


// ------------------------------------------------------------
// MULTIPLY BACK
// ------------------------------------------------------------

multiplyBtn.addEventListener("click", () => {

    clearError();

    try {

        if (!divisionFraction || !divisorFraction) {
            throw new Error("Please calculate the division first.");
        }


        // IMPORTANT:
        // Use exact fraction, NOT displayed decimal.

        const recovered =
            divisionFraction.multiply(divisorFraction);


        finalResult.textContent =
            recovered.toFractionString();


        if (recovered.equals(originalFraction)) {

            status.textContent =
                "✓ Exact Match — Original number recovered";

            status.className =
                "status success";

        } else {

            status.textContent =
                "✗ Result does not match the original number";

            status.className =
                "status error-status";
        }


        explanationContent.innerHTML = `
            <div class="math-line">
                Original Number = ${originalFraction.toFractionString()}
            </div>

            <div class="math-line">
                Divisor = ${divisorFraction.toFractionString()}
            </div>

            <div class="math-line">
                Division = ${originalFraction.toFractionString()}
                ÷
                ${divisorFraction.toFractionString()}
            </div>

            <div class="math-line">
                Exact Division Result =
                ${divisionFraction.toFractionString()}
            </div>

            <div class="math-line">
                Display =
                ${divisionFraction.toRepeatingDecimal()}
            </div>

            <div class="math-line">
                Multiply Back =
                ${divisionFraction.toFractionString()}
                ×
                ${divisorFraction.toFractionString()}
            </div>

            <div class="math-line">
                Recovered =
                ${recovered.toFractionString()}
            </div>

            <div class="math-line">
                ${recovered.equals(originalFraction)
                    ? "✓ The original number was recovered exactly."
                    : "✗ The original number was not recovered."}
            </div>
        `;


        finalResultBox.classList.remove("hidden");
        explanation.classList.remove("hidden");


    } catch (error) {

        showError(error.message);
    }
});


// ------------------------------------------------------------
// ENTER KEY SUPPORT
// ------------------------------------------------------------

originalInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        calculateBtn.click();
    }
});


divisorInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        calculateBtn.click();
    }
});