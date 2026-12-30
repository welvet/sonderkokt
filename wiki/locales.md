# Locales

The owner, 30 December: "can you translate it to rus for me?" and "I want locales". English and Russian first. Another language must later need only new files, no new code.

## Rules
1. The simulation knows no language. It keeps working on its own English sentences (src/kernel/events.js and src/story.js compare them), so they stay as they are inside. Language is applied where text leaves for the player: told(), play(), voices, screen.
2. Same seed and same answers give the same month in every language. Switching in the middle of a run is possible at any time, and saves do not contain a language.
3. English does not change by a single character. This is tested against the version before.
4. One folder for each language: src/locales/en/, src/locales/ru/. Texts lie there as data, with keys and named places for people, never put together from pieces in code.
5. Grammar belongs to the language, not to the caller. Russian needs: cases of first and last names, gender of verbs and adjectives for speaker, listener and whoever is spoken of, numbers (1, 2 to 4, 5 and more), and ты or вы by age, closeness and rank. A caller only says who is who.
6. Something missing falls back to English and is counted. For a finished language a test over many runs counts zero, and finds no Latin letters except where they are meant.
7. The name Sönderkokt is never translated and never explained.

## Russian
- Not word for word. It has to sound as if it had been written in Russian: short, spoken, dry, each person in their own way of speaking. No bookish words, no English sentence order, no calques.
- What holds in English holds here: a lie and a machine's advice may not be recognised by their wording; nobody explains; nothing about the Capital beyond theme.
- Names are written in Russian letters, one fixed spelling with all its cases. Foreign surnames of women that end in a consonant are not declined, those of men are.
- Words that come back again and again (levy, register, post, block, the Capital, slip, dispenser) have one Russian word each, on the page locale-ru-words.
- Longer than English by a fifth on average: keys, cards and speech must still fit.

## Font
VT323 has no Cyrillic. The Russian letters must look as if they belonged to it: same grid, same stroke, same height, same width.

## Order
1. locale: the framework, the names, and a pilot of about 60 texts of every sort in real runs. design: letters and language choice.
2. The owner reads the pilot.
3. Then all texts, by several translators at once, each with their own files, and one reader who reads whole runs in Russian only.

Stopped by the owner on 30 December, before any code was written: English is enough for now. The plan stays for later.
<!-- lead -->
