export type Clue = {
  /** Shown once decoded, e.g. "Movie". */
  category: string;
  /** The emoji riddle. Emoji are 4-byte UTF-8, so they turn into wild gibberish when mangled. */
  text: string;
  /** The English question shown with the decoded riddle. */
  prompt: string;
  /** Offered after the first wrong answer. */
  hint: string;
  /** Accepted answers. The first one is the canonical English answer and drives the letter and word-count hints. */
  answers: string[];
};

const movie = (text: string, hint: string, ...answers: string[]): Clue => ({ category: "Movie", text, prompt: "Which movie is this?", hint, answers });
const place = (text: string, hint: string, ...answers: string[]): Clue => ({ category: "Place", text, prompt: "Which place is this?", hint, answers });

/** Original emoji riddles. Titles and places are plain facts, no copyrighted text. */
export const CLUES: Clue[] = [
  movie("🦁👑🌅", "Animated, set on the African savanna. A young prince must take his throne.", "The Lion King", "Lion King"),
  movie("🚢🧊💔", "A doomed ocean liner and a love story, 1997.", "Titanic"),
  movie("🕷️🕸️🏙️", "A teenager gets bitten and swings through New York.", "Spider-Man", "Spiderman", "Spider Man"),
  movie("🧙💍🌋", "One ring, one volcano, a very long walk.", "The Lord of the Rings", "Lord of the Rings", "LOTR"),
  movie("🦈🌊🏖️", "A beach town and a very big fish, 1975.", "Jaws"),
  movie("🤖🌱🗑️", "A lonely robot tidies up an abandoned Earth.", "WALL-E", "Wall E", "Walle"),
  movie("🐠🔍🌊", "A clownfish crosses the ocean to find his son.", "Finding Nemo", "Nemo"),
  movie("❄️👸⛄", "Let it go.", "Frozen"),
  movie("🦖🌴🧬", "Dinosaurs brought back to life on an island.", "Jurassic Park", "Jurassic World"),
  movie("👻🚫📞", "Who you gonna call?", "Ghostbusters"),
  movie("🚀⭐⚔️", "A galaxy far, far away.", "Star Wars"),
  movie("🧞🪔🐒", "Three wishes and a street rat in Agrabah.", "Aladdin"),
  movie("🐀🍳🇫🇷", "A rat who dreams of being a Paris chef.", "Ratatouille"),
  movie("🦇🌃🃏", "A billionaire in a cape protects Gotham.", "Batman", "The Dark Knight", "Dark Knight"),
  movie("☠️🦜🌊", "Captain Jack Sparrow sets sail.", "Pirates of the Caribbean", "Pirates"),
  movie("🧸🤠🚀", "Toys come alive when no one is watching.", "Toy Story"),
  movie("🐼🥋🍜", "A noodle-loving panda becomes a martial arts hero.", "Kung Fu Panda"),
  movie("🍫🏭🎫", "A golden ticket opens a sweet factory.", "Charlie and the Chocolate Factory", "Willy Wonka", "Chocolate Factory"),
  place("🗼🥖🇫🇷", "The City of Light.", "Paris", "Eiffel Tower", "France"),
  place("🗽🍎🚕", "The city that never sleeps.", "New York", "New York City", "NYC", "Statue of Liberty"),
  place("🗻🌸🍣", "Land of the rising sun.", "Japan", "Tokyo", "Mount Fuji"),
  place("🐨🦘🏄", "Down under.", "Australia"),
  place("🍕🍝🛵", "Shaped like a boot.", "Italy"),
  place("🕌🤍🐘", "Home of the Taj Mahal.", "India", "Taj Mahal", "Agra"),
  place("🏔️🧀⌚", "Neutral, with chocolate, cheese and watches.", "Switzerland"),
  place("🏜️🐪🔺", "Pyramids on the Nile.", "Egypt"),
  { category: "Holiday", text: "🎅🦌🎄", prompt: "Which holiday is this?", hint: "Celebrated on December 25.", answers: ["Christmas", "Santa Claus", "Santa", "Xmas"] },
  { category: "Holiday", text: "🎃👻🍬", prompt: "Which holiday is this?", hint: "Trick or treat.", answers: ["Halloween"] },
  { category: "Monster", text: "🧛🦇🏰", prompt: "Which monster is this?", hint: "A famous count from Transylvania.", answers: ["Dracula", "Vampire"] },
  { category: "Creature", text: "🌈🦄✨", prompt: "Which mythical creature is this?", hint: "A magical horse with a single horn.", answers: ["Unicorn"] },
];
