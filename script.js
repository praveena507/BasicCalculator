// Wait for the DOM to be fully loaded before executing the script
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements for display and controls
    const previousOperandElement = document.querySelector('.previous-operand');
    const currentOperandElement = document.querySelector('.current-operand');
    const memoryIndicator = document.getElementById('memoryIndicator');
    const advancedPanel = document.getElementById('advancedPanel');
    const toggleAdvanced = document.getElementById('toggleAdvanced');
    
    // Get button groups by their classes
    const numberButtons = document.querySelectorAll('.number');
    const operatorButtons = document.querySelectorAll('.operator');
    const parenthesisButtons = document.querySelectorAll('.parenthesis');
    const functionButtons = document.querySelectorAll('.function');
    const memoryButtons = document.querySelectorAll('.memory');
    const equalsButton = document.querySelector('.equals');
    const clearButton = document.querySelector('.clear');
    const backspaceButton = document.querySelector('.backspace');
    
    // Calculator state variables
    let currentOperand = '0';          // Currently displayed number
    let previousOperand = '';          // Previous number in calculation
    let operation = null;              // Current operation (+, -, ×, ÷, %)
    let resetCurrentOperand = false;   // Flag to reset display on next input
    let memoryValue = 0;               // Value stored in memory
    let expression = '';               // Full expression for display
    let openParentheses = 0;           // Track open parentheses for validation
    
    // Update the calculator display with current values
    function updateDisplay() {
        currentOperandElement.textContent = currentOperand;
        previousOperandElement.textContent = expression;
        
        // Show memory indicator if memory has a value
        if (memoryValue !== 0) {
            memoryIndicator.classList.add('active');
        } else {
            memoryIndicator.classList.remove('active');
        }
    }
    
    // Toggle the advanced functions panel
    function toggleAdvancedPanel() {
        advancedPanel.classList.toggle('expanded');
        toggleAdvanced.classList.toggle('expanded');
    }
    
    // Append a number or decimal point to the current operand
    function appendNumber(number) {
        // Reset current operand if flag is set (after operation or equals)
        if (resetCurrentOperand) {
            currentOperand = '';
            resetCurrentOperand = false;
        }
        
        // Prevent multiple decimal points
        if (number === '.' && currentOperand.includes('.')) return;
        
        // Handle leading zero
        if (currentOperand === '0' && number !== '.') {
            currentOperand = number;
        } else {
            currentOperand += number;
        }
        
        // Update expression display if an operation is in progress
        if (operation) {
            expression = `${previousOperand} ${operation} ${currentOperand}`;
        }
    }
    
    // Handle parenthesis input with validation
    function handleParenthesis(paren) {
        if (resetCurrentOperand) {
            currentOperand = '';
            resetCurrentOperand = false;
        }
        
        // Handle opening parenthesis
        if (paren === '(') {
            // Only add opening parenthesis at the start or after an operator
            if (currentOperand === '0' || operation) {
                expression += (expression ? ' ' : '') + paren;
                openParentheses++;
            }
        } 
        // Handle closing parenthesis with validation
        else if (paren === ')' && openParentheses > 0) {
            // Only add closing parenthesis if we have matching open ones
            expression += (expression ? ' ' : '') + currentOperand + ' ' + paren;
            currentOperand = '';
            openParentheses--;
        }
        
        updateDisplay();
    }
    
    // Set the operation for calculation
    function chooseOperation(op) {
        // Don't proceed if no current operand
        if (currentOperand === '') return;
        
        // If there's already an operation, calculate it first (order of operations)
        if (operation && !resetCurrentOperand) {
            calculate();
        }
        
        // Set the new operation and update display
        operation = op;
        previousOperand = currentOperand;
        expression = `${previousOperand} ${operation}`;
        resetCurrentOperand = true;
    }
    
    // Perform the calculation based on the current operation
    function calculate() {
        // Don't calculate if no operation or if we just set an operation
        if (operation === null || resetCurrentOperand) return;
        
        let computation;
        const prev = parseFloat(previousOperand);
        const current = parseFloat(currentOperand);
        
        // Validate inputs
        if (isNaN(prev) || isNaN(current)) return;
        
        try {
            // Perform the appropriate calculation
            switch (operation) {
                case '+':
                    computation = prev + current;
                    break;
                case '-':
                    computation = prev - current;
                    break;
                case '×':
                    computation = prev * current;
                    break;
                case '÷':
                    if (current === 0) {
                        throw new Error("Division by zero");
                    }
                    computation = prev / current;
                    break;
                case '%':
                    computation = prev % current;
                    break;
                default:
                    return;
            }
            
            // Check for infinity or other invalid results
            if (!isFinite(computation)) {
                throw new Error("Number too large or too small");
            }
            
            // Round to avoid floating point precision issues
            computation = Math.round(computation * 100000000) / 100000000;
            
            // Update display with result
            currentOperand = computation.toString();
            operation = null;
            previousOperand = '';
            expression = '';
            resetCurrentOperand = true;
        } catch (error) {
            handleError(error.message);
        }
    }
    
    // Handle and display calculation errors
    function handleError(errorMessage) {
        currentOperand = 'Error';
        previousOperand = '';
        operation = null;
        expression = '';
        resetCurrentOperand = true;
        
        // Clear error after 2 seconds
        setTimeout(() => {
            if (currentOperand === 'Error') {
                clear();
            }
        }, 2000);
    }
    
    // Clear the calculator (reset all state)
    function clear() {
        currentOperand = '0';
        previousOperand = '';
        operation = null;
        expression = '';
        resetCurrentOperand = false;
        openParentheses = 0;
    }
    
    // Delete the last digit from the current operand
    function backspace() {
        // Don't allow backspace if we're about to reset
        if (resetCurrentOperand) return;
        
        // Handle single digit case
        if (currentOperand.length === 1) {
            currentOperand = '0';
        } else {
            currentOperand = currentOperand.slice(0, -1);
        }
        
        // Update expression display if needed
        if (operation) {
            expression = `${previousOperand} ${operation} ${currentOperand}`;
        }
    }
    
    // Execute advanced mathematical functions
    function executeFunction(func) {
        const value = parseFloat(currentOperand);
        
        // Validate input
        if (isNaN(value)) return;
        
        try {
            let result;
            // Perform the requested function
            switch (func) {
                case '√': // Square root
                    if (value < 0) {
                        throw new Error("Invalid input for square root");
                    }
                    result = Math.sqrt(value);
                    break;
                case 'x²': // Square
                    result = value * value;
                    break;
                case '1/x': // Reciprocal
                    if (value === 0) {
                        throw new Error("Division by zero");
                    }
                    result = 1 / value;
                    break;
                case '±': // Sign change
                    result = -value;
                    break;
                default:
                    return;
            }
            
            // Check for valid result
            if (!isFinite(result)) {
                throw new Error("Number too large or too small");
            }
            
            // Round to avoid floating point issues
            result = Math.round(result * 100000000) / 100000000;
            
            // Update display with result
            currentOperand = result.toString();
            resetCurrentOperand = true;
        } catch (error) {
            handleError(error.message);
        }
    }
    
    // Execute memory functions (store, recall, etc.)
    function executeMemoryFunction(memFunc) {
        const value = parseFloat(currentOperand);
        
        // Perform the requested memory operation
        switch (memFunc) {
            case 'mc': // Memory Clear
                memoryValue = 0;
                break;
            case 'mr': // Memory Recall
                if (memoryValue !== 0) {
                    currentOperand = memoryValue.toString();
                    resetCurrentOperand = true;
                }
                break;
            case 'm-plus': // Memory Add
                if (!isNaN(value)) {
                    memoryValue += value;
                    resetCurrentOperand = true;
                }
                break;
            case 'm-minus': // Memory Subtract
                if (!isNaN(value)) {
                    memoryValue -= value;
                    resetCurrentOperand = true;
                }
                break;
            case 'ms': // Memory Store
                if (!isNaN(value)) {
                    memoryValue = value;
                    resetCurrentOperand = true;
                }
                break;
        }
        
        updateDisplay();
    }
    
    // Add event listeners to number buttons
    numberButtons.forEach(button => {
        button.addEventListener('click', () => {
            appendNumber(button.textContent);
            updateDisplay();
        });
    });
    
    // Add event listeners to operator buttons
    operatorButtons.forEach(button => {
        button.addEventListener('click', () => {
            chooseOperation(button.textContent);
            updateDisplay();
        });
    });
    
    // Add event listeners to parenthesis buttons
    parenthesisButtons.forEach(button => {
        button.addEventListener('click', () => {
            handleParenthesis(button.textContent);
            updateDisplay();
        });
    });
    
    // Add event listeners to function buttons
    functionButtons.forEach(button => {
        button.addEventListener('click', () => {
            executeFunction(button.textContent);
            updateDisplay();
        });
    });
    
    // Add event listeners to memory buttons
    memoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Extract memory function name from class list
            executeMemoryFunction(button.className.split(' ')[1]);
            updateDisplay();
        });
    });
    
    // Add event listener to equals button
    equalsButton.addEventListener('click', () => {
        calculate();
        updateDisplay();
    });
    
    // Add event listener to clear button
    clearButton.addEventListener('click', () => {
        clear();
        updateDisplay();
    });
    
    // Add event listener to backspace button
    backspaceButton.addEventListener('click', () => {
        backspace();
        updateDisplay();
    });
    
    // Add event listener to toggle advanced panel
    toggleAdvanced.addEventListener('click', toggleAdvancedPanel);
    
    // Initialize display with default values
    updateDisplay();
    
    // Add keyboard support for calculator operations
    document.addEventListener('keydown', (event) => {
        // Number keys (0-9)
        if (event.key >= '0' && event.key <= '9') {
            appendNumber(event.key);
            updateDisplay();
        } 
        // Decimal point
        else if (event.key === '.') {
            appendNumber('.');
            updateDisplay();
        } 
        // Operator keys
        else if (event.key === '+' || event.key === '-' || event.key === '*' || event.key === '/') {
            let op = event.key;
            // Convert keyboard symbols to display symbols
            if (op === '*') op = '×';
            if (op === '/') op = '÷';
            chooseOperation(op);
            updateDisplay();
        } 
        // Equals or Enter key
        else if (event.key === 'Enter' || event.key === '=') {
            event.preventDefault();
            calculate();
            updateDisplay();
        } 
        // Escape key (clear)
        else if (event.key === 'Escape') {
            clear();
            updateDisplay();
        } 
        // Backspace key
        else if (event.key === 'Backspace') {
            backspace();
            updateDisplay();
        } 
        // Percentage key
        else if (event.key === '%') {
            chooseOperation('%');
            updateDisplay();
        } 
        // Parenthesis keys
        else if (event.key === '(' || event.key === ')') {
            handleParenthesis(event.key);
            updateDisplay();
        }
    });
});