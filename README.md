I designed the registration as a multi-step React component to reduce cognitive load on the user. The logic relies on three core concepts:"

"State Management: I used a single useState object to hold the entire form payload, rather than creating 7 different state variables for each input. This makes sending the final JSON to the backend much cleaner."

"Client-Side Validation: Before moving from Step 1 to Step 2, or before hitting the backend, I run a synchronous validation function. This prevents unnecessary network requests if the user just forgot an '@' in their email."

"Asynchronous Data Flow: On the final submit, I use axios to send the payload to my Node.js backend. I wrapped this in a try/catch block so that if the backend throws a 400 error (like 'Email already in use'), my React component catches it and sets the local errors state to display that exact message to the user.