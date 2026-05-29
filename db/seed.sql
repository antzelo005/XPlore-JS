INSERT INTO units (
  sequence,
  title,
  slug,
  overview,
  content,
  code_example,
  theory_sections,
  extra_examples,
  beginner_tips,
  common_mistakes,
  practice_prompts,
  image_url,
  video_url,
  unlock_score,
  advanced
) VALUES
(
  1,
  'Introduction to JavaScript',
  'intro-javascript',
  'Learn what JavaScript is, where it runs, and why it matters in modern web development.',
  'JavaScript powers interactivity in the browser and also runs on servers with platforms such as Node.js. In this unit, learners build a mental model of how JavaScript fits into a web page and how simple scripts produce visible results.',
  $$console.log("Hello from JavaScript");
const pageTitle = "JavaScript Basics";
document.title = pageTitle;$$,
  '[{"heading":"What JavaScript does","body":"JavaScript reacts to user actions, changes page content, validates forms, and communicates with APIs. It gives static HTML and CSS dynamic behavior."},{"heading":"Where code runs","body":"Most beginners start in the browser console. Later, the same language is used in build tools, backend services, and testing environments."},{"heading":"How to practice safely","body":"Use the browser console for experiments, then move code into small script files. Short test-and-observe loops help beginners understand cause and effect."}]'::jsonb,
  '[{"title":"Console first","code":"console.log(\"Open DevTools and test me\");"},{"title":"Variables affect the page","code":"const user = \"Student\";\ndocument.body.insertAdjacentHTML(\"beforeend\", `<p>Hello ${user}</p>`);"}]'::jsonb,
  '["Start by predicting the output before running code.","Keep DevTools open while studying so you connect theory with visible behavior.","Change one line at a time so you know what caused the result."]'::jsonb,
  '["Confusing JavaScript with Java because the names look similar.","Writing code without opening the console, then missing useful error messages.","Assuming the browser will read your mind when a variable name is misspelled."]'::jsonb,
  '["Write three console.log statements that print your name, favorite color, and a number.","Open a blank HTML page and change document.title with JavaScript.","Try to insert a new paragraph into the page body using insertAdjacentHTML."]'::jsonb,
  '/media/units/javascript-intro.png',
  'https://example.com/videos/javascript-intro',
  70,
  false
),
(
  2,
  'Variables, Data Types, and Functions',
  'variables-functions',
  'Understand how values are stored, how data types behave, and how functions organize reusable logic.',
  'Variables give names to values, data types define the shape of those values, and functions bundle logic into reusable steps. This unit helps learners move from isolated statements to small problem-solving programs.',
  $$const learner = "Maria";
const score = 82;

function greet(name) {
  return `Hello ${name}`;
}

console.log(greet(learner), score);$$,
  '[{"heading":"Choosing let or const","body":"Use const by default when the variable reference should not be reassigned. Use let when the value is expected to change during the program flow."},{"heading":"Primitive data types","body":"Strings, numbers, booleans, null, undefined, bigints, and symbols are primitive values. Beginners mostly work with strings, numbers, and booleans first."},{"heading":"Functions as reusable steps","body":"A function takes input, performs a job, and can return a result. This reduces repetition and makes larger programs easier to read."}]'::jsonb,
  '[{"title":"String interpolation","code":"const city = \"Piraeus\";\nconsole.log(`Welcome to ${city}`);"},{"title":"Reusable grading function","code":"function passed(score) {\n  return score >= 50;\n}\nconsole.log(passed(67));"}]'::jsonb,
  '["Name functions with verbs such as calculateTotal or showMessage.","Use descriptive variable names instead of single letters unless the context is tiny.","Check typeof when you are unsure what kind of value you are handling."]'::jsonb,
  '["Forgetting that prompt values are strings and must sometimes be converted to numbers.","Returning nothing from a function and then wondering why the result is undefined.","Reassigning a const variable instead of updating a separate let variable."]'::jsonb,
  '["Write a function that doubles a number and test it with three values.","Create variables for a student name, age, and active status, then log them.","Use template literals to produce a sentence describing a user profile."]'::jsonb,
  '/media/units/variables-functions.png',
  'https://example.com/videos/variables-functions',
  70,
  false
),
(
  3,
  'Control Flow and Logic',
  'control-flow-logic',
  'Use conditionals and logical operators to make decisions in JavaScript programs.',
  'Programs become useful when they react differently to different situations. In this unit, learners use if statements, comparison operators, and logical combinations to model decisions and validation rules.',
  $$const temperature = 31;

if (temperature > 30) {
  console.log("It is hot today.");
} else if (temperature > 20) {
  console.log("It is mild today.");
} else {
  console.log("It is cool today.");
}$$,
  '[{"heading":"Decision making","body":"Conditionals let your code branch based on rules. This is the foundation of validation, filtering, access control, and many quiz-style interactions."},{"heading":"Comparison operators","body":"Use === for strict equality, !== for strict inequality, and the usual greater or smaller comparisons for numeric rules."},{"heading":"Combining conditions","body":"Logical AND means all rules must be true. Logical OR means at least one rule must be true. Parentheses make complex conditions easier to read."}]'::jsonb,
  '[{"title":"Grade classifier","code":"function gradeLabel(score) {\n  if (score >= 90) return \"Excellent\";\n  if (score >= 75) return \"Good\";\n  return \"Keep practicing\";\n}"},{"title":"Permission check","code":"const isLoggedIn = true;\nconst isAdmin = false;\nconsole.log(isLoggedIn && isAdmin);"}]'::jsonb,
  '["Read complex conditions out loud in plain language before coding them.","Use parentheses when a condition mixes && and ||.","Test one boundary value below and above each threshold."]'::jsonb,
  '["Using = instead of === inside conditions.","Forgetting that else if blocks are checked in order.","Writing very long conditions without extracting helper variables."]'::jsonb,
  '["Create a function that returns whether a learner can unlock the next unit.","Write a simple age check that prints different messages for child, teen, and adult.","Test a login rule that requires both email and password to be present."]'::jsonb,
  '/media/units/control-flow.png',
  'https://example.com/videos/control-flow',
  75,
  false
),
(
  4,
  'Arrays and Loops',
  'arrays-loops',
  'Work with collections of values and repeat logic efficiently with loops and array methods.',
  'Arrays help you manage lists such as quiz scores, names, or topics. Loops and array methods help you process each item without copying the same code repeatedly.',
  $$const scores = [72, 84, 91, 67];
const passedScores = scores.filter((value) => value >= 70);

for (const score of scores) {
  console.log(score);
}

console.log(passedScores);$$,
  '[{"heading":"Arrays as ordered collections","body":"Each array item has an index starting at zero. Arrays are ideal for ordered data such as answers, tags, or lesson sections."},{"heading":"Loops for repetition","body":"A loop processes repeated work. for...of is a clean starting point for iterating over array values."},{"heading":"Array methods","body":"Methods such as map, filter, and find express common operations clearly and are widely used in React codebases."}]'::jsonb,
  '[{"title":"Transform values with map","code":"const minutes = [5, 10, 15];\nconst seconds = minutes.map((value) => value * 60);"},{"title":"Find a topic","code":"const topics = [\"variables\", \"functions\", \"arrays\"];\nconsole.log(topics.find((topic) => topic === \"functions\"));"}]'::jsonb,
  '["Log intermediate array results while learning map and filter.","Pick method names by intent: map transforms, filter keeps, find locates.","Use for...of before learning more advanced loops if syntax feels heavy."]'::jsonb,
  '["Mixing up index positions because arrays start at zero.","Using map when you really want filter.","Mutating the original array without realizing it."]'::jsonb,
  '["Create an array of quiz scores and print only the scores above 80.","Use map to add the word Topic: before each string in an array.","Write a loop that counts how many values are even."]'::jsonb,
  '/media/units/arrays-loops.png',
  'https://example.com/videos/arrays-loops',
  75,
  false
),
(
  5,
  'Objects and the DOM',
  'objects-dom',
  'Model related data with objects and update page content through the DOM.',
  'Objects group related properties into a single structure, while the DOM gives JavaScript a way to read and change page elements. This unit connects data modeling with visible interface updates.',
  $$const lesson = {
  title: "DOM Basics",
  topicCount: 3
};

const heading = document.querySelector("h1");
if (heading) {
  heading.textContent = lesson.title;
}$$,
  '[{"heading":"Objects group related values","body":"Objects use key-value pairs and help structure information such as a user profile, lesson metadata, or configuration values."},{"heading":"The DOM as a page model","body":"The browser turns HTML into a document tree. JavaScript can then query elements, read properties, and update content dynamically."},{"heading":"Small UI updates","body":"Beginners should start with textContent, classList, and addEventListener before attempting more complex UI logic."}]'::jsonb,
  '[{"title":"Object property access","code":"const student = { name: \"Eleni\", level: \"beginner\" };\nconsole.log(student.name);"},{"title":"DOM event binding","code":"document.querySelector(\"button\")?.addEventListener(\"click\", () => {\n  console.log(\"Clicked\");\n});"}]'::jsonb,
  '["Use textContent for plain text updates because it is safer than innerHTML for beginners.","Check whether querySelector returned an element before using it.","Keep object shapes consistent so property names stay predictable."]'::jsonb,
  '["Trying to access a property name that does not exist on the object.","Forgetting the # symbol when selecting by id with querySelector.","Manipulating DOM elements before the page has loaded."]'::jsonb,
  '["Create an object describing a lesson and log two of its properties.","Select an h2 element and replace its text with a new title.","Add a click handler that toggles a class on a box element."]'::jsonb,
  '/media/units/objects-dom.png',
  'https://example.com/videos/objects-dom',
  80,
  true
),
(
  6,
  'Async JavaScript and Fetch',
  'async-fetch',
  'Understand promises, async/await, and how JavaScript requests data from APIs.',
  'Modern JavaScript applications frequently wait for data from servers. This unit introduces asynchronous thinking, promise resolution, error handling, and fetch-based workflows that are common in real projects.',
  $$async function loadUsers() {
  try {
    const response = await fetch("/api/users");
    const users = await response.json();
    console.log(users);
  } catch (error) {
    console.error("Request failed:", error.message);
  }
}$$,
  '[{"heading":"Why async code exists","body":"Some operations take time, such as network requests, file access, and timers. JavaScript continues running while those tasks complete."},{"heading":"Promises and async/await","body":"A promise represents a future result. async/await gives promise-based code a clearer, more readable structure."},{"heading":"Fetch plus error handling","body":"A request can fail because of network issues, invalid responses, or server errors. Good code checks for those outcomes and explains what happened."}]'::jsonb,
  '[{"title":"Simple promise","code":"Promise.resolve(\"ready\").then(console.log);"},{"title":"Status guard","code":"async function loadPost() {\n  const response = await fetch(\"/api/post\");\n  if (!response.ok) throw new Error(\"Could not load post\");\n  return response.json();\n}"}]'::jsonb,
  '["Read async code from top to bottom and identify what returns a promise.","Check response.ok before assuming the server returned useful JSON.","Use try/catch around awaited operations that may fail."]'::jsonb,
  '["Forgetting to await response.json().","Using await outside an async function.","Assuming network requests always succeed and never adding fallback UI."]'::jsonb,
  '["Write an async function that fetches JSON and logs the result.","Add a guard that throws an error when response.ok is false.","Describe in one sentence what a promise represents."]'::jsonb,
  '/media/units/async-fetch.png',
  'https://example.com/videos/async-fetch',
  85,
  true
);

INSERT INTO quiz_questions (
  unit_id,
  question,
  options,
  correct_index,
  explanation,
  hint,
  difficulty,
  topic,
  is_review,
  is_bonus
) VALUES
(1, 'What is a common role of JavaScript in a web page?', '["Creating database tables", "Adding interactivity to the page", "Replacing HTML entirely", "Compiling CSS files automatically"]', 1, 'JavaScript is mainly used to add interactivity and behavior to web pages.', 'Think about buttons, menus, and dynamic content changes.', 'easy', 'JavaScript role', false, false),
(1, 'Which tool is most useful for quickly testing small JavaScript expressions in the browser?', '["Browser console", "FTP client", "Database shell", "Image editor"]', 0, 'The browser console is a fast place to test small snippets and inspect output.', 'It is part of DevTools.', 'easy', 'Browser tools', false, false),
(1, 'What does document.title = "Lesson"; change?', '["The body background", "The title shown on the browser tab", "The JavaScript filename", "The browser version"]', 1, 'document.title updates the page title displayed in the browser tab.', 'It affects browser chrome, not the page body.', 'normal', 'DOM basics', false, false),
(1, 'Which statement best describes JavaScript compared with Java?', '["They are the same language", "JavaScript is mainly used for web behavior and Java is a different language", "JavaScript only works offline", "JavaScript cannot run on servers"]', 1, 'JavaScript and Java are different languages with different ecosystems.', 'The similar names often confuse beginners.', 'normal', 'General understanding', false, false),
(1, 'Why is it useful to predict output before running a script?', '["It reduces internet usage", "It helps build a mental model of how code works", "It disables syntax errors", "It makes variables constant"]', 1, 'Prediction forces active reasoning and improves debugging skills.', 'This is about learning strategy, not syntax.', 'hard', 'Learning habits', false, true),

(2, 'Which keyword should you usually choose when a variable should not be reassigned?', '["let", "const", "var", "value"]', 1, 'const is the default choice when the binding should stay fixed.', 'Think about preventing accidental reassignment.', 'easy', 'Variables', false, false),
(2, 'What is the data type of true in JavaScript?', '["number", "boolean", "string", "object"]', 1, 'true is a boolean value.', 'It represents yes/no logic.', 'easy', 'Data types', false, false),
(2, 'What does a function return if no explicit return statement is used?', '["false", "null", "undefined", "0"]', 2, 'Functions return undefined when no explicit return value is provided.', 'This value often appears when a result was expected but not returned.', 'normal', 'Functions', false, false),
(2, 'What is the main advantage of using a function for repeated logic?', '["It disables loops", "It reuses a named block of behavior", "It converts strings to numbers automatically", "It removes all bugs"]', 1, 'Functions package repeated logic into a reusable unit.', 'Think DRY: Do not repeat yourself.', 'normal', 'Functions', false, false),
(2, 'A user enters "42" in an input. Why can this still cause numeric bugs?', '["Because strings and numbers behave differently in operations", "Because const cannot store 42", "Because functions reject numbers", "Because booleans become arrays"]', 0, 'Input values are strings by default and may need conversion before numeric operations.', 'The issue is the value type, not the visible characters.', 'hard', 'Data types', false, true),

(3, 'Which operator checks equality by both value and type?', '["==", "===", "=", "!="]', 1, 'The strict equality operator === compares both value and type.', 'Avoid the loose operator here.', 'easy', 'Comparisons', false, false),
(3, 'Which block runs when the if condition is false?', '["try", "else", "case", "loop"]', 1, 'The else block runs when the if condition does not pass.', 'It is the fallback branch.', 'easy', 'Conditionals', false, false),
(3, 'What does && mean in a condition?', '["OR", "AND", "NOT", "THEN"]', 1, 'The && operator means logical AND.', 'Both conditions must pass.', 'normal', 'Logical operators', false, false),
(3, 'Why is the order of else if branches important?', '["JavaScript ignores later branches", "The first matching branch stops further checks", "It changes variable scope automatically", "It converts booleans into strings"]', 1, 'Conditions are evaluated in order and the first match wins.', 'Think top-down evaluation.', 'normal', 'Conditionals', false, false),
(3, 'Which approach makes a long compound condition easier to debug?', '["Remove all parentheses", "Split parts into named helper variables", "Convert it to HTML", "Use only == everywhere"]', 1, 'Named helper variables make complex logic easier to read and verify.', 'This is a readability strategy.', 'hard', 'Logic design', false, true),

(4, 'What does scores.length return?', '["The last score", "The number of items in the array", "The highest score", "A copy of the array"]', 1, 'length returns how many items the array contains.', 'It is about count, not value.', 'easy', 'Arrays', false, false),
(4, 'Which loop is a clean choice for iterating over array values?', '["for...of", "switch", "if...else", "try...catch"]', 0, 'for...of is a clean way to iterate over iterable values such as arrays.', 'It reads each item directly.', 'easy', 'Loops', false, false),
(4, 'Which method keeps only matching items in a new array?', '["map()", "filter()", "join()", "push()"]', 1, 'filter creates a new array with only the items that pass the condition.', 'You are keeping some items and discarding others.', 'normal', 'Array methods', false, false),
(4, 'Which method transforms every item into a new value?', '["find()", "filter()", "map()", "shift()"]', 2, 'map creates a new array by transforming each item.', 'Think transformation, not selection.', 'normal', 'Array methods', false, false),
(4, 'Why can array mutation be risky in UI code?', '["It may create unexpected side effects when multiple parts rely on the same data", "It makes arrays shorter automatically", "It disables loops", "It prevents logging"]', 0, 'Mutating shared arrays can lead to confusing side effects, especially in state-driven UIs.', 'This is about predictable data flow.', 'hard', 'State handling', false, true),

(5, 'Which syntax creates an object with a name property?', '["const user = [name: \"Anna\"]", "const user = { name: \"Anna\" }", "const user = <name>Anna</name>", "const user = function(name) {}"]', 1, 'Objects use curly braces with key-value pairs.', 'Look for braces and property names.', 'easy', 'Objects', false, false),
(5, 'What does document.querySelector("#title") try to find?', '["An element with id title", "Every title attribute", "A JavaScript variable named title", "A CSS file named title"]', 0, 'The # selector targets an element by id.', 'Think CSS selectors.', 'easy', 'DOM selection', false, false),
(5, 'Which property is safer for inserting plain text into an element?', '["innerHTML", "textContent", "outerStyle", "nodeValueOnly"]', 1, 'textContent is safer for plain text because it does not parse HTML.', 'This is about plain text, not markup.', 'normal', 'DOM updates', false, false),
(5, 'Why should you check whether querySelector returned an element?', '["Because it may return null when no match exists", "Because it changes arrays into objects", "Because it always throws syntax errors", "Because it disables event listeners"]', 0, 'querySelector can return null, so a guard prevents runtime errors.', 'The danger comes from missing elements.', 'normal', 'DOM selection', false, false),
(5, 'A learner updates innerHTML with untrusted input. Why is that risky?', '["It can introduce unwanted HTML or script injection", "It makes objects immutable", "It disables CSS selectors", "It converts numbers to strings"]', 0, 'innerHTML parses markup and can introduce security and rendering issues when input is untrusted.', 'This is one reason textContent is a safer default.', 'hard', 'Safe DOM updates', false, true),

(6, 'What does fetch() return?', '["A number", "A promise", "A DOM node", "A loop"]', 1, 'fetch returns a promise that resolves to a Response object.', 'The result is not immediate.', 'easy', 'Fetch API', false, false),
(6, 'Which keyword pauses inside an async function until a promise resolves?', '["yield", "await", "break", "const"]', 1, 'await pauses until the awaited promise resolves or rejects.', 'It is used with async functions.', 'easy', 'Async/await', false, false),
(6, 'Why should you check response.ok before using response.json()? ', '["Because the server may have returned an error status", "Because json() only works in loops", "Because await becomes optional", "Because fetch already validated everything"]', 0, 'response.ok helps detect failed HTTP responses before treating them as successful data.', 'Think about 404 or 500 responses.', 'normal', 'Fetch API', false, false),
(6, 'What does try/catch provide around awaited code?', '["Automatic retries", "A place to handle runtime failures cleanly", "Faster network requests", "A way to remove promises"]', 1, 'try/catch provides structured error handling for async operations.', 'It is about failure handling.', 'normal', 'Error handling', false, false),
(6, 'When a learner already performs strongly, what is a good advanced follow-up?', '["Only repeat the same easy question set", "Offer harder or bonus API questions", "Remove all explanations", "Skip saving progress"]', 1, 'Strong learners benefit from harder or bonus challenges rather than endless repetition.', 'Think adaptive learning.', 'hard', 'Adaptive learning', false, true),

(1, 'Which browser feature is best for reading console output while learning JavaScript?', '["DevTools console", "Image preview", "Database schema viewer", "Printer settings"]', 0, 'The DevTools console is where console.log output appears.', 'This question reviews the first unit workflow.', 'easy', 'Browser tools', true, false),
(2, 'Which declaration creates a constant binding?', '["let value", "const value", "var value", "value := 1"]', 1, 'const creates a constant binding.', 'Think about the keyword used by default.', 'easy', 'Variables', true, false),
(3, 'Which branch acts as the fallback when no previous condition matched?', '["else", "await", "switch", "return"]', 0, 'else is the fallback branch.', 'It is paired with if.', 'easy', 'Conditionals', true, false),
(4, 'Which array method transforms every item and returns a new array?', '["map()", "push()", "sort()", "pop()"]', 0, 'map transforms each item and returns a new array.', 'This is the transformation method.', 'normal', 'Array methods', true, false),
(5, 'Which selector targets an element with id app?', '[".app", "#app", "app()", "@app"]', 1, 'The # selector targets an id.', 'CSS selector rules apply here.', 'normal', 'DOM selection', true, false),
(6, 'What structure is commonly used to handle errors in async code?', '["for / while", "try / catch", "import / export", "if / switch"]', 1, 'try/catch is commonly used for async error handling.', 'It surrounds risky awaited code.', 'normal', 'Error handling', true, false),
(2, 'If a prompt returns "7", why might 7 + 1 produce "71"?', '["Because the prompt result is a string", "Because await is missing", "Because arrays are zero-indexed", "Because const blocks addition"]', 0, 'Prompt-style input is usually string data, so concatenation can happen without conversion.', 'This revisits input types.', 'normal', 'Data types', true, false),
(5, 'Why is textContent often preferred over innerHTML for beginner DOM updates?', '["It avoids parsing markup and is safer for plain text", "It automatically fetches data", "It converts strings to arrays", "It unlocks the next lesson"]', 0, 'textContent is a safer default for plain text updates.', 'Think safety and simplicity.', 'normal', 'Safe DOM updates', true, false),
(6, 'A strong learner on async topics should probably receive which kind of next activity?', '["An easier retry only", "A bonus fetch challenge", "No more activities", "A CSS puzzle"]', 1, 'Adaptive learning should offer a bonus fetch challenge to strong learners.', 'This connects performance with next-step difficulty.', 'hard', 'Adaptive learning', true, false),
(4, 'Why is filter() useful during review of quiz scores?', '["It keeps only values that match a rule", "It mutates the browser tab", "It prevents loops", "It creates HTML automatically"]', 0, 'filter keeps only the values that satisfy a rule.', 'You are selecting a subset.', 'normal', 'Array methods', true, false);
