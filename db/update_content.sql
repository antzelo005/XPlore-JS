INSERT INTO units (sequence, title, slug, overview, content, code_example, unlock_score, advanced) VALUES
(4, 'Arrays and loops', 'arrays-and-loops', 'Working with collections of values and repeating logic efficiently.', 'Arrays hold ordered lists of values. Loops help you repeat logic without copying code. JavaScript also offers higher-level array methods like map, filter, and find.', 'const scores = [72, 84, 91];\nfor (const score of scores) {\n  console.log(score);\n}\nconst passed = scores.filter((value) => value >= 80);\nconsole.log(passed);', 75, false),
(5, 'Conditionals and logic flow', 'conditionals-and-logic-flow', 'Making decisions with if statements, comparisons, and boolean logic.', 'Conditionals allow code to branch based on conditions. JavaScript uses if, else if, else, switch, and logical operators to control execution.', 'const score = 78;\nif (score >= 80) {\n  console.log("Great job");\n} else {\n  console.log("Keep studying");\n}', 75, false),
(6, 'Modern JavaScript syntax', 'modern-javascript-syntax', 'Using template literals, destructuring, spread syntax, and arrow functions.', 'Modern syntax makes JavaScript shorter and easier to read. It is common in React and most current frontend codebases.', 'const user = { name: "Nikos", role: "student" };\nconst { name } = user;\nconst tags = ["js", "react"];\nconst nextTags = [...tags, "vite"];\nconst greet = () => `Hello ${name}`;\nconsole.log(greet(), nextTags);', 80, true),
(7, 'Events and user interaction', 'events-and-user-interaction', 'Responding to clicks, form submissions, and browser events.', 'Browser events let your app react to user actions. Event listeners connect elements to logic, and event objects provide details about what happened.', 'const button = document.querySelector("button");\nbutton.addEventListener("click", (event) => {\n  event.preventDefault();\n  console.log("Button clicked");\n});', 80, true),
(8, 'Fetch and APIs', 'fetch-and-apis', 'Requesting data from servers and working with JSON responses.', 'The fetch API is used to make HTTP requests. Most frontend apps fetch JSON data and then render it in the UI.', 'async function loadUsers() {\n  const response = await fetch("/api/users");\n  const users = await response.json();\n  console.log(users);\n}\nloadUsers();', 85, true),
(9, 'Error handling and debugging', 'error-handling-and-debugging', 'Protecting code with try/catch and using debugging tools effectively.', 'Errors are normal during development. JavaScript lets you catch runtime problems, log useful information, and inspect values while debugging.', 'try {\n  JSON.parse("{ bad json }");\n} catch (error) {\n  console.error("Parsing failed:", error.message);\n}', 85, true),
(10, 'Modules and code organization', 'modules-and-code-organization', 'Splitting code into reusable files with exports and imports.', 'Modules keep code maintainable. They help you separate concerns, reuse logic, and keep files focused.', 'export function add(a, b) {\n  return a + b;\n}\n\nimport { add } from "./math.js";\nconsole.log(add(2, 3));', 85, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO quiz_questions (unit_id, question, options, correct_index, explanation, is_review)
SELECT u.id, q.question, q.options::jsonb, q.correct_index, q.explanation, q.is_review
FROM (
  VALUES
  ('arrays-and-loops', 'Which method creates a new array containing only matching items?', '["map()", "filter()", "push()", "join()"]', 1, 'filter returns a new array with items that pass the condition.', false),
  ('arrays-and-loops', 'Which loop is best for iterating directly over array values?', '["for...of", "switch", "if", "while not"]', 0, 'for...of is designed for iterating over iterable values such as arrays.', false),
  ('arrays-and-loops', 'What does `scores.length` return?', '["The last score", "The number of items in the array", "A copy of the array", "The highest score"]', 1, 'The length property gives the number of elements in the array.', false),

  ('conditionals-and-logic-flow', 'Which operator checks for equality by value and type?', '["==", "=", "===", "!="]', 2, 'The strict equality operator === compares both value and type.', false),
  ('conditionals-and-logic-flow', 'Which statement runs when the `if` condition is false?', '["return", "else", "break", "loop"]', 1, 'The else block runs when the if condition does not pass.', false),
  ('conditionals-and-logic-flow', 'What does `&&` mean in JavaScript?', '["OR", "NOT", "AND", "THEN"]', 2, 'The && operator means logical AND.', false),

  ('modern-javascript-syntax', 'What does object destructuring do?', '["Copies all files", "Extracts values from an object into variables", "Creates a loop", "Deletes properties"]', 1, 'Destructuring lets you pull properties into standalone variables.', false),
  ('modern-javascript-syntax', 'What does the spread operator `...` do in an array?', '["Stops execution", "Duplicates code", "Expands values into a new array or call", "Creates a promise"]', 2, 'The spread operator expands iterable values such as arrays.', false),
  ('modern-javascript-syntax', 'Which syntax defines an arrow function?', '["=>", "::", "->", "fn"]', 0, 'Arrow functions use the => syntax.', false),

  ('events-and-user-interaction', 'Which method attaches a click handler to an element?', '["querySelector()", "addEventListener()", "appendChild()", "setTimeout()"]', 1, 'addEventListener connects an event type to a callback function.', false),
  ('events-and-user-interaction', 'What object is usually passed into an event callback?', '["window", "event", "console", "module"]', 1, 'The event object contains information about the triggered event.', false),
  ('events-and-user-interaction', 'Why would you call `event.preventDefault()`?', '["To stop default browser behavior", "To close the browser", "To remove all events", "To store data in localStorage"]', 0, 'preventDefault stops the browser from running its default action.', false),

  ('fetch-and-apis', 'What does `response.json()` do?', '["Sends JSON to the server", "Parses the response body as JSON", "Refreshes the page", "Creates a database"]', 1, 'response.json reads the response body and parses it into JavaScript data.', false),
  ('fetch-and-apis', 'Which keyword is commonly used before `fetch()` inside an async function?', '["yield", "return", "await", "break"]', 2, 'await pauses until the promise resolves.', false),
  ('fetch-and-apis', 'What kind of value does `fetch()` return?', '["A string", "A promise", "An array", "A number"]', 1, 'fetch returns a promise that resolves to a Response object.', false),

  ('error-handling-and-debugging', 'Which block catches a runtime error?', '["if", "finally", "catch", "switch"]', 2, 'The catch block handles errors thrown inside the try block.', false),
  ('error-handling-and-debugging', 'What does `error.message` usually contain?', '["A function", "A short description of the error", "A boolean", "The current URL"]', 1, 'The message property usually contains a readable explanation of the error.', false),
  ('error-handling-and-debugging', 'Which browser tool helps inspect values while code runs?', '["Network tab only", "Debugger / DevTools", "CSS reset", "Clipboard"]', 1, 'Developer tools include debugging features such as breakpoints and console inspection.', false),

  ('modules-and-code-organization', 'What keyword exports a function from a module?', '["share", "export", "public", "module"]', 1, 'The export keyword exposes values from a module.', false),
  ('modules-and-code-organization', 'How do you use a value from another module?', '["append", "clone", "import", "fetch"]', 2, 'The import keyword brings values into the current file.', false),
  ('modules-and-code-organization', 'Why are modules useful?', '["They make files larger", "They help organize and reuse code", "They replace variables", "They remove async code"]', 1, 'Modules improve structure by separating responsibilities into focused files.', false),

  ('arrays-and-loops', 'Which array method is used to transform each item into a new value?', '["map()", "pop()", "shift()", "sort()"]', 0, 'map returns a new array by transforming every item.', true),
  ('conditionals-and-logic-flow', 'Which branch runs when no previous condition matched?', '["return", "else", "try", "await"]', 1, 'The else branch is used as the fallback path.', true),
  ('modern-javascript-syntax', 'Which syntax inserts a variable inside a string template?', '["${value}", "{{value}}", "[value]", "<value>"]', 0, 'Template literals use ${...} to insert expressions.', true),
  ('events-and-user-interaction', 'Which event commonly fires when a button is clicked?', '["submit", "change", "click", "load"]', 2, 'The click event fires when the user activates the button.', true),
  ('fetch-and-apis', 'Which method is used to make a simple GET request in modern browser JavaScript?', '["fetch()", "import()", "querySelector()", "setInterval()"]', 0, 'fetch is the standard browser API for HTTP requests.', true),
  ('error-handling-and-debugging', 'What structure is used to handle expected runtime failures?', '["for / while", "try / catch", "if / switch", "import / export"]', 1, 'try/catch is the standard error-handling pattern.', true),
  ('modules-and-code-organization', 'Which feature lets one file use code from another file?', '["Modules with import/export", "DOM events", "Console logging", "Ternary operators"]', 0, 'Modules allow files to share reusable code safely.', true)
) AS q(slug, question, options, correct_index, explanation, is_review)
JOIN units u ON u.slug = q.slug
WHERE NOT EXISTS (
  SELECT 1
  FROM quiz_questions existing
  WHERE existing.unit_id = u.id
    AND existing.question = q.question
    AND existing.is_review = q.is_review
);
