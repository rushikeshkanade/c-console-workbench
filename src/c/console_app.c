/*
 * ============================================================================
 * File:        console_app.c
 * Description: Menu-Driven Console Calculator & Unit Converter in C (C11)
 * Features:
 *   1. Clear multi-level menu-driven navigation (Main Menu + Submenus)
 *   2. Arithmetic Calculator (+, -, *, /, %, power)
 *   3. Unit Converter (Temperature, Length, Weight/Mass)
 *   4. Robust input validation using fgets() + strtol() / strtod()
 *      (prevents scanf() infinite loops on non-numeric input)
 * ============================================================================
 */

#include <ctype.h>
#include <errno.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Maximum characters allowed per line of user input */
#define INPUT_BUFFER_SIZE 128

/* ----------------------------------------------------------------------------
 * Function Prototypes
 * --------------------------------------------------------------------------*/
void printMainMenu(void);
void runCalculatorMenu(void);
void runConverterMenu(void);

int readValidatedInt(const char *prompt, int minVal, int maxVal);
double readValidatedDouble(const char *prompt);
void clearRemainingLine(const char *buffer);

/* ============================================================================
 * Main Entry Point
 * Controls the top-level menu loop until the user chooses to exit (option 3).
 * ============================================================================ */
int main(void) {
    int choice = 0;

    printf("==================================================\n");
    printf("   CONSOLE CALCULATOR & UNIT CONVERTER (C11)      \n");
    printf("==================================================\n");

    /*
     * Loop continues until the user explicitly selects Exit (3).
     * do-while ensures the menu is always displayed at least once.
     */
    do {
        printMainMenu();
        choice = readValidatedInt("Select an option (1-3): ", 1, 3);

        switch (choice) {
            case 1:
                runCalculatorMenu();
                break;
            case 2:
                runConverterMenu();
                break;
            case 3:
                printf("\nExiting application. Goodbye!\n");
                break;
            default:
                /* Unreachable because readValidatedInt enforces [1, 3] */
                break;
        }
    } while (choice != 3);

    return 0;
}

/* ============================================================================
 * Menu Display Helper
 * Prints the primary navigation choices cleanly.
 * ============================================================================ */
void printMainMenu(void) {
    printf("\n--- MAIN MENU ------------------------------------\n");
    printf("  1. Arithmetic Calculator\n");
    printf("  2. Unit Converter\n");
    printf("  3. Exit\n");
    printf("--------------------------------------------------\n");
}

/* ============================================================================
 * Input Buffer Cleanup Helper
 * If the user typed more characters than INPUT_BUFFER_SIZE - 1, stdin still
 * holds unread characters up to '\n'. Flush them so the next prompt is clean.
 * ============================================================================ */
void clearRemainingLine(const char *buffer) {
    if (strchr(buffer, '\n') == NULL) {
        int ch;
        while ((ch = getchar()) != '\n' && ch != EOF) {
            /* Discard excess characters */
        }
    }
}

/* ============================================================================
 * Validated Integer Reader
 * Reads a full line with fgets() and parses it with strtol().
 * Rejects empty input, non-numeric characters, trailing garbage (e.g. "12abc"),
 * numeric overflow, and values outside [minVal, maxVal].
 * ============================================================================ */
int readValidatedInt(const char *prompt, int minVal, int maxVal) {
    char buffer[INPUT_BUFFER_SIZE];

    while (1) {
        printf("%s", prompt);

        if (fgets(buffer, sizeof(buffer), stdin) == NULL) {
            printf("\n[Error] End of input reached. Exiting.\n");
            exit(EXIT_FAILURE);
        }
        clearRemainingLine(buffer);

        /* Skip leading whitespace to detect blank submissions */
        const char *start = buffer;
        while (isspace((unsigned char)*start)) {
            start++;
        }
        if (*start == '\0') {
            printf("[Error] Input cannot be empty. Enter an integer between %d and %d.\n",
                   minVal, maxVal);
            continue;
        }

        /* Convert string to long and inspect endptr + errno */
        errno = 0;
        char *endptr = NULL;
        long parsed = strtol(start, &endptr, 10);

        /* Skip trailing whitespace after the number */
        while (isspace((unsigned char)*endptr)) {
            endptr++;
        }

        /* Reject if no digits were parsed or non-numeric chars remain */
        if (endptr == start || *endptr != '\0') {
            printf("[Error] Invalid integer. Please enter digits only.\n");
            continue;
        }

        /* Reject integer overflow or out-of-range menu choices */
        if (errno == ERANGE || parsed < minVal || parsed > maxVal) {
            printf("[Error] Choice out of range. Enter a value from %d to %d.\n",
                   minVal, maxVal);
            continue;
        }

        return (int)parsed;
    }
}

/* ============================================================================
 * Validated Floating-Point Reader
 * Reads a line with fgets() and parses a finite double with strtod().
 * Rejects empty strings, NaN/Inf literals, overflow, and trailing text.
 * ============================================================================ */
double readValidatedDouble(const char *prompt) {
    char buffer[INPUT_BUFFER_SIZE];

    while (1) {
        printf("%s", prompt);

        if (fgets(buffer, sizeof(buffer), stdin) == NULL) {
            printf("\n[Error] End of input reached. Exiting.\n");
            exit(EXIT_FAILURE);
        }
        clearRemainingLine(buffer);

        const char *start = buffer;
        while (isspace((unsigned char)*start)) {
            start++;
        }
        if (*start == '\0') {
            printf("[Error] Input cannot be empty. Please enter a valid number.\n");
            continue;
        }

        errno = 0;
        char *endptr = NULL;
        double parsed = strtod(start, &endptr);

        while (isspace((unsigned char)*endptr)) {
            endptr++;
        }

        /* Ensure entire token is a valid finite floating-point number */
        if (endptr == start || *endptr != '\0' || errno == ERANGE || !isfinite(parsed)) {
            printf("[Error] Invalid number. Example valid inputs: 42, -3.5, 0.25\n");
            continue;
        }

        return parsed;
    }
}

/* ============================================================================
 * Submenu 1: Arithmetic Calculator
 * Supports Addition, Subtraction, Multiplication, Division, Modulo, and Power.
 * Includes explicit mathematical domain guards (e.g., divide-by-zero check).
 * ============================================================================ */
void runCalculatorMenu(void) {
    int op = 0;

    do {
        printf("\n--- ARITHMETIC CALCULATOR ------------------------\n");
        printf("  1. Addition       (a + b)\n");
        printf("  2. Subtraction    (a - b)\n");
        printf("  3. Multiplication (a * b)\n");
        printf("  4. Division       (a / b)\n");
        printf("  5. Power          (a ^ b)\n");
        printf("  6. Back to Main Menu\n");
        printf("--------------------------------------------------\n");

        op = readValidatedInt("Choose operation (1-6): ", 1, 6);
        if (op == 6) {
            break;
        }

        double a = readValidatedDouble("Enter first number (a): ");
        double b = readValidatedDouble("Enter second number (b): ");
        double result = 0.0;

        switch (op) {
            case 1:
                result = a + b;
                printf("Result: %.4f + %.4f = %.4f\n", a, b, result);
                break;
            case 2:
                result = a - b;
                printf("Result: %.4f - %.4f = %.4f\n", a, b, result);
                break;
            case 3:
                result = a * b;
                printf("Result: %.4f * %.4f = %.4f\n", a, b, result);
                break;
            case 4:
                /* Guard against division by zero */
                if (b == 0.0) {
                    printf("[Error] Division by zero is undefined.\n");
                } else {
                    result = a / b;
                    printf("Result: %.4f / %.4f = %.4f\n", a, b, result);
                }
                break;
            case 5:
                /* Guard against indeterminate 0^negative or negative base with fractional exponent */
                if (a == 0.0 && b < 0.0) {
                    printf("[Error] Zero raised to a negative power is undefined.\n");
                } else if (a < 0.0 && floor(b) != b) {
                    printf("[Error] Negative base with non-integer exponent yields a complex result.\n");
                } else {
                    result = pow(a, b);
                    if (!isfinite(result)) {
                        printf("[Error] Result overflows double precision range.\n");
                    } else {
                        printf("Result: %.4f ^ %.4f = %.4f\n", a, b, result);
                    }
                }
                break;
            default:
                break;
        }
    } while (op != 6);
}

/* ============================================================================
 * Submenu 2: Unit Converter
 * Handles Temperature, Length, and Weight/Mass conversions with physical
 * domain validation (e.g., rejecting temperatures below absolute zero).
 * ============================================================================ */
void runConverterMenu(void) {
    int choice = 0;

    do {
        printf("\n--- UNIT CONVERTER -------------------------------\n");
        printf("  1. Celsius to Fahrenheit\n");
        printf("  2. Fahrenheit to Celsius\n");
        printf("  3. Celsius to Kelvin\n");
        printf("  4. Kilometers to Miles\n");
        printf("  5. Miles to Kilometers\n");
        printf("  6. Kilograms to Pounds\n");
        printf("  7. Pounds to Kilograms\n");
        printf("  8. Back to Main Menu\n");
        printf("--------------------------------------------------\n");

        choice = readValidatedInt("Choose conversion (1-8): ", 1, 8);
        if (choice == 8) {
            break;
        }

        double value = readValidatedDouble("Enter value to convert: ");
        double converted = 0.0;

        switch (choice) {
            case 1:
                if (value < -273.15) {
                    printf("[Error] Temperature cannot be below absolute zero (-273.15 C).\n");
                } else {
                    converted = (value * 9.0 / 5.0) + 32.0;
                    printf("Result: %.2f C = %.2f F\n", value, converted);
                }
                break;
            case 2:
                if (value < -459.67) {
                    printf("[Error] Temperature cannot be below absolute zero (-459.67 F).\n");
                } else {
                    converted = (value - 32.0) * 5.0 / 9.0;
                    printf("Result: %.2f F = %.2f C\n", value, converted);
                }
                break;
            case 3:
                if (value < -273.15) {
                    printf("[Error] Temperature cannot be below absolute zero (-273.15 C).\n");
                } else {
                    converted = value + 273.15;
                    printf("Result: %.2f C = %.2f K\n", value, converted);
                }
                break;
            case 4:
                if (value < 0.0) {
                    printf("[Error] Distance cannot be negative.\n");
                } else {
                    converted = value * 0.621371;
                    printf("Result: %.4f km = %.4f mi\n", value, converted);
                }
                break;
            case 5:
                if (value < 0.0) {
                    printf("[Error] Distance cannot be negative.\n");
                } else {
                    converted = value / 0.621371;
                    printf("Result: %.4f mi = %.4f km\n", value, converted);
                }
                break;
            case 6:
                if (value < 0.0) {
                    printf("[Error] Mass cannot be negative.\n");
                } else {
                    converted = value * 2.20462;
                    printf("Result: %.4f kg = %.4f lb\n", value, converted);
                }
                break;
            case 7:
                if (value < 0.0) {
                    printf("[Error] Mass cannot be negative.\n");
                } else {
                    converted = value / 2.20462;
                    printf("Result: %.4f lb = %.4f kg\n", value, converted);
                }
                break;
            default:
                break;
        }
    } while (choice != 8);
}
