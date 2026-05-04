INSERT INTO units (sequence, title, slug, overview, content, code_example, unlock_score, advanced) VALUES
(1, 'Introduction to JavaScript', 'intro-javascript', 'Basic concepts, history, and the role of JavaScript on the web.', 'JavaScript is a programming language that runs in the browser and on the server. It provides interactivity, DOM control, and application logic.', 'console.log("Hello JavaScript!");\nlet message = "Lesson 1";\nalert(message);', 70, false),
(2, 'Variables, data types, and functions', 'variables-and-functions', 'Understanding variables, data types, functions, and basic operations.', 'Variables store data. Data types include numbers, strings, booleans, and objects. Functions are blocks of code that run when they are called.', 'const name = "Maria";\nconst age = 21;\nfunction greet(user) {\n  return `Hello ${user}!`;\n}\nconsole.log(greet(name));', 70, false),
(3, 'Objects, DOM, and async basics', 'objects-dom-async', 'Creating objects, accessing DOM elements, and basic asynchronous behavior with promises.', 'Objects group related information. The DOM is the page model used by the browser. Async/await and promises are used for asynchronous flow.', 'const course = {\n  title: "JavaScript",\n  duration: 6,\n  topics: ["DOM", "Promises", "Objects"]\n};\n\ndocument.addEventListener("DOMContentLoaded", () => {\n  const heading = document.querySelector("h1");\n  if (heading) heading.textContent = course.title;\n});\n\nasync function loadData() {\n  return Promise.resolve("Loaded data");\n}\nloadData().then(console.log);', 80, true),
(4, 'Arrays and loops', 'arrays-and-loops', 'Working with collections of values and repeating logic efficiently.', 'Arrays hold ordered lists of values. Loops help you repeat logic without copying code. JavaScript also offers higher-level array methods like map, filter, and find.', 'const scores = [72, 84, 91];\nfor (const score of scores) {\n  console.log(score);\n}\nconst passed = scores.filter((value) => value >= 80);\nconsole.log(passed);', 75, false),
(5, 'Conditionals and logic flow', 'conditionals-and-logic-flow', 'Making decisions with if statements, comparisons, and boolean logic.', 'Conditionals allow code to branch based on conditions. JavaScript uses if, else if, else, switch, and logical operators to control execution.', 'const score = 78;\nif (score >= 80) {\n  console.log("Great job");\n} else {\n  console.log("Keep studying");\n}', 75, false),
(6, 'Modern JavaScript syntax', 'modern-javascript-syntax', 'Using template literals, destructuring, spread syntax, and arrow functions.', 'Modern syntax makes JavaScript shorter and easier to read. It is common in React and most current frontend codebases.', 'const user = { name: "Nikos", role: "student" };\nconst { name } = user;\nconst tags = ["js", "react"];\nconst nextTags = [...tags, "vite"];\nconst greet = () => `Hello ${name}`;\nconsole.log(greet(), nextTags);', 80, true),
(7, 'Events and user interaction', 'events-and-user-interaction', 'Responding to clicks, form submissions, and browser events.', 'Browser events let your app react to user actions. Event listeners connect elements to logic, and event objects provide details about what happened.', 'const button = document.querySelector("button");\nbutton.addEventListener("click", (event) => {\n  event.preventDefault();\n  console.log("Button clicked");\n});', 80, true),
(8, 'Fetch and APIs', 'fetch-and-apis', 'Requesting data from servers and working with JSON responses.', 'The fetch API is used to make HTTP requests. Most frontend apps fetch JSON data and then render it in the UI.', 'async function loadUsers() {\n  const response = await fetch("/api/users");\n  const users = await response.json();\n  console.log(users);\n}\nloadUsers();', 85, true),
(9, 'Error handling and debugging', 'error-handling-and-debugging', 'Protecting code with try/catch and using debugging tools effectively.', 'Errors are normal during development. JavaScript lets you catch runtime problems, log useful information, and inspect values while debugging.', 'try {\n  JSON.parse("{ bad json }");\n} catch (error) {\n  console.error("Parsing failed:", error.message);\n}', 85, true),
(10, 'Modules and code organization', 'modules-and-code-organization', 'Splitting code into reusable files with exports and imports.', 'Modules keep code maintainable. They help you separate concerns, reuse logic, and keep files focused.', 'export function add(a, b) {\n  return a + b;\n}\n\nimport { add } from "./math.js";\nconsole.log(add(2, 3));', 85, true);

INSERT INTO quiz_questions (unit_id, question, options, correct_index, explanation, is_review) VALUES
(1, 'What does the `console.log()` command do?', '["Creates a variable", "Displays a message in the console", "Stops the code", "Registers a function"]', 1, 'console.log displays values and messages in the browser console.', false),
(1, 'Which of the following is a correct variable declaration in JavaScript?', '["var age = 20;", "int age = 20;", "let age = 20;", "dim age = 20;"]', 2, 'JavaScript uses let, const, or var for variable declarations.', false),
(1, 'What data type is returned by `typeof "hello"`?', '["number", "string", "boolean", "object"]', 1, 'Using typeof on a string returns "string".', false),

(2, 'Which keyword is used to define a function?', '["function", "var", "define", "method"]', 0, 'The function keyword declares a function in JavaScript.', false),
(2, 'How do you call the function `show()`?', '["show[]", "show()", "call show", "run show"]', 1, 'To execute a function, use parentheses after its name.', false),
(2, 'What data type is `true`?', '["number", "string", "boolean", "object"]', 2, 'true is a boolean value.', false),

(3, 'Which is a correct example of an object?', '["const user = [\"name\", \"age\"]", "const user = { name: \"Anna\" }", "const user = (name) => name", "const user = \"Anna\""]', 1, 'Objects are defined with curly braces and key-value pairs.', false),
(3, 'What is the DOM?', '["A JavaScript data structure", "A browser object that represents the page", "A function for loading data", "A debugging tool"]', 1, 'The DOM is the Document Object Model of the page.', false),
(3, 'Which declaration returns a promise with async/await?', '["function load() { return async; }", "async function load() { return 10; }", "const load = await function() {}", "function load() { await 10; }"]', 1, 'An async function automatically returns a promise.', false),

(4, 'Which method creates a new array containing only matching items?', '["map()", "filter()", "push()", "join()"]', 1, 'filter returns a new array with items that pass the condition.', false),
(4, 'Which loop is best for iterating directly over array values?', '["for...of", "switch", "if", "while not"]', 0, 'for...of is designed for iterating over iterable values such as arrays.', false),
(4, 'What does `scores.length` return?', '["The last score", "The number of items in the array", "A copy of the array", "The highest score"]', 1, 'The length property gives the number of elements in the array.', false),

(5, 'Which operator checks for equality by value and type?', '["==", "=", "===", "!="]', 2, 'The strict equality operator === compares both value and type.', false),
(5, 'Which statement runs when the `if` condition is false?', '["return", "else", "break", "loop"]', 1, 'The else block runs when the if condition does not pass.', false),
(5, 'What does `&&` mean in JavaScript?', '["OR", "NOT", "AND", "THEN"]', 2, 'The && operator means logical AND.', false),

(6, 'What does object destructuring do?', '["Copies all files", "Extracts values from an object into variables", "Creates a loop", "Deletes properties"]', 1, 'Destructuring lets you pull properties into standalone variables.', false),
(6, 'What does the spread operator `...` do in an array?', '["Stops execution", "Duplicates code", "Expands values into a new array or call", "Creates a promise"]', 2, 'The spread operator expands iterable values such as arrays.', false),
(6, 'Which syntax defines an arrow function?', '["=>", "::", "->", "fn"]', 0, 'Arrow functions use the => syntax.', false),

(7, 'Which method attaches a click handler to an element?', '["querySelector()", "addEventListener()", "appendChild()", "setTimeout()"]', 1, 'addEventListener connects an event type to a callback function.', false),
(7, 'What object is usually passed into an event callback?', '["window", "event", "console", "module"]', 1, 'The event object contains information about the triggered event.', false),
(7, 'Why would you call `event.preventDefault()`?', '["To stop default browser behavior", "To close the browser", "To remove all events", "To store data in localStorage"]', 0, 'preventDefault stops the browser from running its default action.', false),

(8, 'What does `response.json()` do?', '["Sends JSON to the server", "Parses the response body as JSON", "Refreshes the page", "Creates a database"]', 1, 'response.json reads the response body and parses it into JavaScript data.', false),
(8, 'Which keyword is commonly used before `fetch()` inside an async function?', '["yield", "return", "await", "break"]', 2, 'await pauses until the promise resolves.', false),
(8, 'What kind of value does `fetch()` return?', '["A string", "A promise", "An array", "A number"]', 1, 'fetch returns a promise that resolves to a Response object.', false),

(9, 'Which block catches a runtime error?', '["if", "finally", "catch", "switch"]', 2, 'The catch block handles errors thrown inside the try block.', false),
(9, 'What does `error.message` usually contain?', '["A function", "A short description of the error", "A boolean", "The current URL"]', 1, 'The message property usually contains a readable explanation of the error.', false),
(9, 'Which browser tool helps inspect values while code runs?', '["Network tab only", "Debugger / DevTools", "CSS reset", "Clipboard"]', 1, 'Developer tools include debugging features such as breakpoints and console inspection.', false),

(10, 'What keyword exports a function from a module?', '["share", "export", "public", "module"]', 1, 'The export keyword exposes values from a module.', false),
(10, 'How do you use a value from another module?', '["append", "clone", "import", "fetch"]', 2, 'The import keyword brings values into the current file.', false),
(10, 'Why are modules useful?', '["They make files larger", "They help organize and reuse code", "They replace variables", "They remove async code"]', 1, 'Modules improve structure by separating responsibilities into focused files.', false),

(1, 'Which property is used to change the text or HTML of a DOM element?', '["innerHTML", "value", "style", "className"]', 0, 'innerHTML is used here to change the HTML content of an element.', true),
(2, 'Which option declares a constant?', '["let score", "const score", "var score", "score = 10"]', 1, 'const declares a constant.', true),
(3, 'How do we get the element with id "title"?', '["document.querySelector(\"#title\")", "document.getElementByName(\"title\")", "document.query(\"#title\")", "document.find(\"title\")"]', 0, 'Use document.querySelector with an id selector.', true),
(4, 'Which array method is used to transform each item into a new value?', '["map()", "pop()", "shift()", "sort()"]', 0, 'map returns a new array by transforming every item.', true),
(5, 'Which branch runs when no previous condition matched?', '["return", "else", "try", "await"]', 1, 'The else branch is used as the fallback path.', true),
(6, 'Which syntax inserts a variable inside a string template?', '["${value}", "{{value}}", "[value]", "<value>"]', 0, 'Template literals use ${...} to insert expressions.', true),
(7, 'Which event commonly fires when a button is clicked?', '["submit", "change", "click", "load"]', 2, 'The click event fires when the user activates the button.', true),
(8, 'Which method is used to make a simple GET request in modern browser JavaScript?', '["fetch()", "import()", "querySelector()", "setInterval()"]', 0, 'fetch is the standard browser API for HTTP requests.', true),
(9, 'What structure is used to handle expected runtime failures?', '["for / while", "try / catch", "if / switch", "import / export"]', 1, 'try/catch is the standard error-handling pattern.', true),
(10, 'Which feature lets one file use code from another file?', '["Modules with import/export", "DOM events", "Console logging", "Ternary operators"]', 0, 'Modules allow files to share reusable code safely.', true);
