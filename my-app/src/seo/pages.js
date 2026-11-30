import { isLaunched } from '../utils/launch.js';
import { gameInstructions } from '../components/gameInstructions.js';

const entries = [
  ['chess', 'Skeetmate', 'Daily Chess Puzzle', 'Find the best move in a new chess puzzle every day: forks, pins, sacrifices and checkmates, rated Mild to Picante.', 'Look at checks, captures and threats first. Your opponent replies to each move, so the best move is the one that still works after their best answer.'],
  ['slitherlink', 'Skeeterlink', 'Daily Slitherlink Puzzle', 'Draw one closed loop through the dotted grid so every number counts the sides of its square the loop uses, in this daily Slitherlink logic puzzle.', 'A 0 means the loop skips all four sides of that square. A 3 next to a 0 uses its other three sides, since the side it shares with the 0 is out.'],
  ['kakurasu', 'Add ’em Up', 'Daily Kakurasu Puzzle', 'Shade squares so every row and column adds up to its clue, counting each square by its position, in this daily Kakurasu logic puzzle.', 'On a 5 × 5 board a row clue of 15 shades the whole row, since 1 + 2 + 3 + 4 + 5 = 15. A clue of 2 can only be the square in column 2, because each square counts once.'],
  ['pepper-placer', 'Pepper Placer', 'Daily Star Battle Puzzle', 'Place 1 or 2 peppers in every row, column and patch, with no two peppers touching, in this daily Star Battle logic puzzle.', 'If a patch lies entirely inside one row on a 1-pepper board, that row\'s pepper must be in the patch, so every other square in the row stays empty.'],
  ['skeedle-beadle', 'Skeedle Beadle', 'Daily Bead Sort Puzzle', 'Slide shaped beads between sticks until every stick holds one kind of bead in this daily sorting logic puzzle.', 'If one stick has a star bead on top and another stick ends in a star with room to spare, slide the star across. Keep an empty stick free for beads you need to move out of the way.'],
  ['skeeter-feeder', 'Skeeter Feeder', 'Daily Tents Puzzle', 'Give every hungry kid an ice cream cone right beside them, keep the cones apart, and match the row and column counts in this daily Tents logic puzzle.', 'A row marked 0 gets no cones at all. A square with no kid above, below, left or right of it can never hold a cone.'],
  ['akari', 'Skeeluminate', 'Daily Light Up Puzzle', 'Place bulbs, light every white square, and satisfy numbered walls in this daily Akari (Light Up) logic puzzle.', 'A wall marked 0 forbids bulbs in its neighboring squares. A bulb lights every square along its row and column until it reaches a wall.'],
  ['parshle', 'Parshle', 'Word Puzzle with Hidden Clues', 'Guess a five-letter word in six tries with 5–12 hidden-feedback cells spread across the first five guesses.', 'A black tile hides its color, not its letter. Use the visible colors and earlier guesses to narrow down the answer.'],
  ['stitches', 'Skitches', 'Daily Stitches Puzzle', 'Connect jagged blocks with stitches while matching the hole counts around the grid.', 'If two neighboring blocks share three boundary edges, choose just one stitch between them. That stitch adds one hole at each endpoint.'],
  ['nonograms', 'Skeedograms', 'Daily Nonogram Puzzles', 'Use row and column clues to reveal a hidden pixel pattern in this nonogram logic game.', 'In a five-cell row, the clue 3, 1 fills the first three cells, leaves one empty, then fills the last cell.'],
  ['hashi', 'Hashkeet', 'Hashi Bridges Puzzles', 'Connect numbered islands into one network in this online Hashi logic puzzle.', 'An island marked 3 with only two possible neighbors needs a double bridge to one and a single bridge to the other.'],
  ['shikaku', 'Shikaku', 'Rectangle Logic Puzzles', 'Partition the grid into rectangles, each containing one clue equal to its area.', 'A clue of 6 can occupy a 1 × 6 or 2 × 3 rectangle, including rotated versions. Eliminate shapes that contain another clue.'],
  ['sudoku', 'Skeedoku', 'Free Online Sudoku', 'Play number-placement puzzles using row, column, and box logic, with notes for possible values.', 'If a standard row contains every digit except 7, its remaining empty cell must be 7. Check the column and box too.'],
  ['2048', '2048', 'Number Tile Puzzle', 'Slide and combine matching numbered tiles to build a 2048 tile.', 'Sliding a row of 2, 2, 4, empty to the left produces 4, 4, empty, empty before the new tile appears. The new 4 does not merge again on that move.'],
  ['minesweeper', 'Mineskeeter', 'Online Minesweeper', 'Use nearby mine counts to uncover safe cells and clear the board.', 'If a revealed 1 touches exactly one unopened cell, that cell contains a mine. Flag it before considering nearby safe moves.'],
  ['pipes', 'Skeeter Piper', 'Pipe Connection Puzzle', 'Rotate pipes to connect every tile to the server with no unmatched openings.', 'A corner pipe at the top-left of the board must face right and down: the other orientations point outside the board.'],
  ['skeedlemath', 'Skeedle+', 'Daily Math Equation Puzzle', 'Discover a hidden equation using arithmetic and colored feedback from your guesses.', 'A yellow equals sign means your equation needs the equals sign in a different position. Every new guess must still be a valid equation.'],
  ['quordle', 'Ske4dle', 'Four Word Puzzle', 'Solve four five-letter words together using shared guesses and separate feedback.', 'A letter may be green on one board and absent on another. Track each word separately while choosing guesses that help several boards.'],
  ['word500', 'Skeedle500', 'Word Deduction Puzzle', 'Find a five-letter word from totals of matching letters rather than individual letter colors.', 'Two green matches mean two letters have the right positions, but the feedback does not say which two. Compare guesses to work them out.'],
  ['skeedle-marathon', 'Skeedle Marathon', '26 Word Puzzle Challenge', 'Solve 26 five-letter words with a shared pool of guesses in this extended word challenge.', 'A guess that solves one board also gives feedback on every unsolved board. Use that feedback before spending another guess.'],
  ['map', 'Cartograskeet', 'Daily Four Color Map Puzzle', 'Play a new daily map or practice with four colors so that regions sharing an edge have different colors.', 'If a region borders fixed red, blue, and green regions, choose the fourth color. A neighbor touching only at a corner does not restrict it.'],
];
// Games not launched yet (utils/launch.js) get no page, sitemap entry or links.
export const pages = Object.fromEntries(entries.filter(([id]) => isLaunched(id)).map(([id, name, topic, description, example]) => [`/${id}`, {
  path: `/${id}`, name, title: `${name} — ${topic} | Skeeter Games`, topic, description, example, rules: gameInstructions[id],
}]));
pages['/'] = { path: '/', name: 'Skeeter Games', title: 'Free Logic, Word & Number Puzzles | Skeeter Games', topic: 'Free online logic, word, and number puzzles', description: 'Play Sudoku, nonograms, Hashi, Stitches, word puzzles, and more at Skeeter Games. Explore daily challenges and sharpen your puzzle-solving skills.' };
pages['/gauntlet'] = { path: '/gauntlet', name: 'Skeeter Gauntlet', title: 'Skeeter Gauntlet — Daily Six-Puzzle Challenge | Skeeter Games', topic: 'Daily Six-Puzzle Challenge',
  description: 'Race through six logic and word puzzles back to back on one clock. A new Skeeter Gauntlet every day, one attempt each.',
  example: 'If today’s lineup starts with Skitches, Ske4dle and Hashkeet, solve each in turn. If Ske4dle’s average solve time is five minutes, giving up after two minutes adds a three-minute penalty; after five minutes there is no penalty left.',
  rules: gameInstructions.gauntlet };
// Site information pages. kind: 'info' keeps them out of the game lists.
pages['/about'] = { path: '/about', kind: 'info', name: 'About Skeeter Games', title: 'About | Skeeter Games', topic: 'About the site', description: 'Skeeter Games is a free puzzle site with new daily logic, word and number puzzles, archives, difficulty ratings and practice modes.' };
pages['/privacy'] = { path: '/privacy', kind: 'info', name: 'Privacy Policy', title: 'Privacy Policy | Skeeter Games', topic: 'Privacy policy', description: 'How Skeeter Games uses local storage, anonymous puzzle results, analytics and advertising cookies, and the privacy choices available to you.' };
// Unlisted pages (the invite-only EPL pool): their own title and link
// preview, but kept out of search results, the sitemap and the game lists.
export const privatePages = {
  '/eplpool': { path: '/eplpool', title: 'EPL Pool | Skeeter Games', description: 'Make your picks in an invite-only Premier League pick pool.' },
  '/eplpool/standings': { path: '/eplpool/standings', title: 'Standings | EPL Pool', description: 'Standings, Survivor and every player’s season in the EPL pool.' },
  '/eplpool/admin': { path: '/eplpool/admin', title: 'Pool admin | EPL Pool', description: 'Admin for the EPL pick pool.' },
};
export const privatePageFor = pathname => privatePages[pathname.replace(/\/+$/, '') || '/'];
export const gamePages = () => Object.values(pages).filter(page => page.path !== '/' && page.kind !== 'info');
export function pageFor(pathname) { return pages[pathname.replace(/\/+$/, '') || '/']; }
