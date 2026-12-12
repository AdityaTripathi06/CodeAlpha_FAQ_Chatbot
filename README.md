# AskAI - AI & ML FAQ Chatbot

A chatbot that answers questions about artificial intelligence and machine learning from a built-in knowledge base of 120+ FAQs. It runs entirely in the browser with plain HTML, CSS and JavaScript, with no server and no API.

## Features
- 120+ answers across 12 categories (basics, ML, data, evaluation, neural networks, NLP, vision, generative AI, ethics, applications, learning)
- Smart matching: abbreviations expanded (ML, NLP, CNN...), light stemming, and TF-IDF-style weighting
- Related-question buttons after each answer
- Browsable topic sidebar, light/dark theme, mobile friendly

## How matching works
1. Lowercase the question, remove punctuation, split into tokens
2. Drop filler words, expand abbreviations (`ml` becomes `machine learning`) and stem words
3. Score each FAQ by how many rare (high IDF) words overlap with its question, keywords and answer
4. Return the best match if the score passes a threshold, otherwise suggest related questions

## Run
Open `index.html` in any modern browser.

## Files
`index.html` page · `style.css` styles · `faq.js` knowledge base · `utils.js` matching · `script.js` chat UI

## Author
Built by **Aditya Tripathi**. Licensed under MIT.
