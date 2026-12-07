// Strategy guides shown under each game (and on the static pages search
// engines and ad reviewers read): how to think about the puzzle, the
// techniques that solve it, and the mistakes to avoid.
// { pageId: [[heading, [paragraph, ...]], ...] }

export const strategyGuides = {
  '': [
    ['A puzzle site built around daily habits', [
      'Skeeter Games is a collection of logic, word and number puzzles that refresh every day. Each daily puzzle is the same for every player, so you can compare times with friends, see how the rest of the community did, and come back tomorrow for a new one. Nothing needs to be installed and there is no account required to play: your progress is saved in your browser, and signing in is only needed if you want a nickname on the leaderboards.',
      'The puzzles fall into three families. Grid logic puzzles such as Skeeluminate (Light Up), Skeeterlink (Slitherlink), Pepper Placer (Star Battle), Skeeter Feeder (Tents), Add ’em Up (Kakurasu), Hashkeet (Hashi), Shikaku, Skitches, Skeedograms (nonograms) and Skeedoku (Sudoku) are pure deduction: every puzzle has exactly one solution, and it can always be reached without guessing. Word puzzles such as Parshle, Ske4dle, Skeedle500 and Skeedle Marathon reward careful use of feedback. Number and strategy games such as 2048, Mineskeeter, Skeedle+ and Skeetmate (daily chess) mix calculation with planning.',
    ]],
    ['Peppers: how difficulty works', [
      'Every daily puzzle carries a spice rating of one, two or three peppers: Mild, Medium or Picante. Mild puzzles can be finished with the basic rules of the game alone, which makes them the best place to learn. Medium puzzles need one or two standard techniques, and Picante puzzles ask you to combine several deductions or look further ahead. The rating changes through the week, so most games have a mix of easy and hard days. Solving a daily puzzle earns its peppers for the weekly pepper board on the home page.',
      'If you are new to a game, open its Learn to play walkthrough first, where one is offered. The walkthroughs solve a small board one move at a time and explain why each move is forced, which is the fastest way to pick up the patterns that every larger puzzle is built from. After that, most games have a practice mode for extra boards that don’t affect the daily leaderboard.',
    ]],
    ['Getting better at logic puzzles', [
      'Almost every logic puzzle on the site is solved the same way: look for the place where the rules leave only one option, make that move, and then look again, because each move creates new forced moves nearby. Strong solvers rarely guess. When they get stuck, they scan systematically, checking each row, each column and each clue in turn rather than staring at one spot, and they use marks to record what can’t go in a square, since ruling things out is often what reveals the next placement.',
      'Speed comes from recognizing patterns rather than reasoning everything out from scratch. The strategy guides on each game page collect the most useful patterns for that game, from simple openings to the techniques that crack Picante days. The Skeeter Gauntlet then puts your skills together by asking you to solve six different puzzles back to back on a single clock.',
    ]],
  ],

  chess: [
    ['How to approach a chess puzzle', [
      'A Skeetmate puzzle starts from a position where one side has a winning idea. Your job is to find the best move, and then keep finding the best move after each of your opponent’s replies until the combination is complete. Every puzzle ends either in checkmate or in a clear material gain, so if your idea only wins a pawn or leaves the position unclear, it probably isn’t the solution.',
      'Before moving anything, take stock of the position. Which of your opponent’s pieces are undefended? Is their king short of escape squares? Are any of their pieces lined up on the same file, rank or diagonal? These features are what tactics feed on. A useful habit is to say out loud what your opponent is threatening, too: sometimes the winning move is also the only move that stops their attack.',
    ]],
    ['Checks, captures and threats', [
      'Experienced players look at forcing moves first: checks, then captures, then moves that make a direct threat. Forcing moves limit your opponent’s replies, which makes the position easier to calculate. A queen sacrifice that gives check may look impossible at first glance, but if every reply leads to mate, it is the strongest move on the board.',
      'Learn to recognize the common tactical patterns. A fork attacks two pieces at once, often with a knight or a queen. A pin traps a piece in front of a more valuable one, so moving it would lose material. A skewer is the reverse, forcing a valuable piece to move and exposing the piece behind it. Discovered attacks, deflection (luring a defender away) and overloaded defenders appear in a large share of puzzles at every difficulty.',
    ]],
    ['Avoiding wrong moves', [
      'The daily leaderboard ranks players by wrong moves first and time second, so accuracy matters more than speed. When you think you have found the move, check your opponent’s best defence before you play it: what if they don’t take the bait, interpose a piece, or give a check of their own? If one reply refutes your idea, look again.',
      'Mild puzzles usually need one or two moves and a single tactical idea. Medium puzzles combine two ideas or ask you to find a quiet move in the middle of the sequence. Picante puzzles are longer and often begin with a sacrifice, so be willing to give up material if the follow-up is forced.',
    ]],
  ],

  slitherlink: [
    ['The goal', [
      'In Skeeterlink you draw a single loop along the edges of a grid of dots. The loop can’t branch or cross itself, and it must close up on itself at the end. Each number tells you how many of the four sides of its square the loop uses. Squares without numbers can use any number of sides. Every puzzle has one solution, and it can be found by logic alone.',
      'The most useful habit is marking edges you know are empty with an ×, not just drawing the edges you know are used. Most deductions in Slitherlink come from the dots: every dot on the loop has exactly two loop edges, and every other dot has none. When a dot already has two lines, cross out its remaining edges; when it has one line and only one open edge left, the loop must continue through that edge.',
    ]],
    ['Opening patterns', [
      'Zeros are the easiest place to start: all four sides of a 0 square are empty. A 3 next to a 0 must use the three sides it does not share with the 0. Two 3s side by side always use the line between them, and the two sides parallel to it at either end. Two 3s touching diagonally have their two outer corners filled in. A 1 in a corner of the grid can’t use either of the corner edges, because the loop would have nowhere to go from the corner dot.',
      'Corners in general are strong: a 3 in a corner uses both outside edges, and a 2 in a corner forces the loop to run along the edges leading away from that corner. Scanning every corner and every 0 before doing anything else will usually give you a dozen moves for free.',
    ]],
    ['Thinking about the whole loop', [
      'Later in a puzzle, think about the loop as a whole. Because it is a single closed loop, any line segment that would close into a small separate loop before covering everything is wrong. If two loose ends are about to meet and other loop pieces are still elsewhere on the board, the edge joining them must be empty.',
      'Another global rule is parity: any straight cut across the grid is crossed by the loop an even number of times, because the loop has to come back. On harder Picante boards, combine this with the inside/outside idea. Every square is either inside or outside the loop, and neighbors on opposite sides of a loop edge are on opposite sides. A 3 square inside the loop is surrounded mostly by outside squares, which can settle edges far away from any number.',
    ]],
  ],

  kakurasu: [
    ['How the counting works', [
      'Add ’em Up is a Kakurasu puzzle. Each shaded square is worth its position: in a row, a square in column 1 counts 1, column 2 counts 2, and so on; in a column, a square in row 3 counts 3. The clue beside each row is the total of the column positions of its shaded squares, and the clue under each column is the total of the row positions of its shaded squares. Every square counts once, so the job is to find the one set of shaded squares that adds up correctly in every direction.',
      'Start by listing what each clue can be made of. On a 5 × 5 board, a clue of 1 can only be the first square, a clue of 2 can only be the second, and a clue of 15 shades the whole line. A clue of 3 is either the third square alone or the first and second together, and those two choices often get settled by the crossing clues.',
    ]],
    ['Useful techniques', [
      'Think in terms of what is missing as well as what is present. The total of a full line on an n × n board is n(n+1)/2, which is 15 on a 5 × 5 board and 21 on a 6 × 6. A row clue of 13 on a 5 × 5 board is two short of 15, so exactly the square worth 2 is unshaded. Large clues are often easier to read this way.',
      'Large numbers in a line have to come from the high squares, and they restrict small clues crossing them. If column 5 has a clue of 1, only row 1 can be shaded in that column, so no other row can use the 5. That instantly removes options from every row clue that needed a 5.',
      'Use marks for squares you know are empty. As in most grid puzzles, ruling squares out is what makes the remaining options obvious. When a line has one combination left, fill it in and then revisit every crossing line, because each newly shaded or crossed-out square changes their possibilities.',
    ]],
    ['On harder boards', [
      'Picante boards have more clues with several possible combinations. Write down, or keep in mind, every combination that is still possible for a line, and look for squares that are shaded in all of them or empty in all of them. Those squares are settled even before you know which combination is correct, and filling them in often decides the crossing line.',
    ]],
  ],

  'pepper-placer': [
    ['The rules', [
      'Pepper Placer is a Star Battle puzzle. The grid is divided into colored patches, and you place peppers so that every row, every column and every patch contains the same number of peppers: one on smaller boards and two on larger ones. Peppers can never touch, not even diagonally. Each puzzle has exactly one solution.',
      'Because peppers can’t touch, placing a pepper immediately rules out the eight squares around it. Get into the habit of marking those squares with an × straight away. On two-pepper boards, also remember that a row with two peppers already placed is full, so everything else in it can be crossed out.',
    ]],
    ['Starting moves', [
      'Begin with the smallest patches. A patch made of a single square must hold a pepper. A patch of two squares in a line can’t hold two peppers, since they would touch, so on a two-pepper board it is impossible; on a one-pepper board its pepper is in one of two squares, and anything touching both squares can be crossed out.',
      'Next look for patches that lie entirely inside one row or one column. If a patch sits completely within a row on a one-pepper board, the row’s pepper has to be in that patch, so every other square in that row is empty. The same idea works in reverse: if a row’s remaining open squares all belong to one patch, that patch’s pepper is in that row, and the patch’s squares in other rows are empty.',
    ]],
    ['Counting groups of lines', [
      'The most powerful Star Battle technique is counting several lines together. If three patches are completely contained within three rows, those patches must use up all of those rows’ peppers, so any other patch’s squares in those rows are empty. This works for any number of lines: whenever n patches fit inside n rows or n columns, everything else in those lines can be crossed out.',
      'On two-pepper boards, think in 2 × 2 blocks as well. A 2 × 2 block can hold at most one pepper, because any two of its squares touch. Splitting a row pair into 2 × 2 blocks shows how many peppers can fit, and when the count is tight, each block must hold exactly one.',
    ]],
  ],

  'skeedle-beadle': [
    ['The goal', [
      'Skeedle Beadle is a sorting puzzle. Beads of different shapes are stacked on sticks, and you move the top bead of one stick onto another stick to sort them. A bead can only go onto an empty stick or onto a bead of the same shape, and each stick has a limited height. The puzzle is solved when every stick holds a single kind of bead, or nothing at all.',
      'The challenge is that you can only reach the top bead of each stack. Beads buried near the bottom often need several other beads moved out of the way first, so the puzzle is really about planning the order of your moves and keeping enough space free to make them.',
    ]],
    ['Planning moves', [
      'Before you move, look at the bottom of each stick. The bead at the bottom is the one that is hardest to change, so it usually decides what that stick will end up holding. Sticks that already have several matching beads at the bottom are natural homes for that shape; aim to collect each shape on the stick where it is already deepest.',
      'An empty stick is your most valuable resource. Use it as temporary storage, but try not to fill it with a mix of shapes, or you will lose your only workspace. A good rule is to move beads onto an empty stick only when that lets you finish uncovering something you need, and to empty it again as soon as possible.',
      'Look for moves that combine beads: sliding a bead onto a matching bead frees space without using up an empty stick. Those moves are almost always safe. Moves that split a run of matching beads, or bury a bead you will need soon, are the ones that lead to dead ends.',
    ]],
    ['Hints and undos', [
      'If you get stuck, undo back to the last point where you had an empty stick and try a different order. Hints show a good next move, but they count against your place on the daily leaderboard, which ranks players by hints used before time. On Picante days it pays to think several moves ahead before touching anything, especially when every stick is close to full.',
    ]],
  ],

  'skeeter-feeder': [
    ['The rules', [
      'Skeeter Feeder is the classic Tents puzzle with hungry kids instead of trees and ice cream cones instead of tents. Every kid needs exactly one cone right beside them, above, below, left or right, and each cone belongs to exactly one kid. Cones may never touch each other, not even diagonally. The numbers beside each row and above each column say how many cones are in that line.',
      'A common mistake is to think of the puzzle only in terms of the numbers. The pairing rule matters just as much: two kids can never share one cone, so a cone wedged between two kids still only feeds one of them, and the other kid needs a cone of their own.',
    ]],
    ['The basic moves', [
      'Start by marking every square with no kid beside it. A cone always sits next to its kid, so those squares can never hold a cone. Then mark every row and column with a 0. On most boards those two steps clear a large part of the grid immediately.',
      'Every time you place a cone, mark the eight squares around it, since no other cone can touch it. When a row or column has all of its cones, mark the rest of the line. And when a line still needs as many cones as it has open squares left, all of those squares are cones.',
      'Watch for kids with only one open square left beside them. If that kid doesn’t have a cone yet, the cone must go in that square. This is the move that drives most of the solving once the board starts to fill up.',
    ]],
    ['Harder deductions', [
      'On larger boards, look at pairs of open squares in a line. Two open squares next to each other can hold at most one cone between them, because cones can’t touch. If a row needs three cones and its open squares form two adjacent pairs and one single square, the single square must be a cone and each pair holds exactly one.',
      'Pairing gives another strong clue. If two kids share the only open squares around them, and there are just two such squares, each kid takes one; any third kid nearby can’t use them. Thinking about which cone feeds which kid often unlocks Picante boards when the numbers alone seem stuck.',
    ]],
  ],

  akari: [
    ['The rules', [
      'Skeeluminate is the Light Up puzzle, also known as Akari. You place bulbs in white squares so that every white square is lit. A bulb lights its own square and every square in its row and column until the light hits a black wall. Two bulbs may never shine on each other, and a numbered wall must have exactly that many bulbs in the squares directly above, below, left and right of it.',
      'Use the Mark tool to put a dot in squares that can’t hold a bulb. Most of the solving in Light Up is ruling squares out, and marked squares make the remaining choices obvious.',
    ]],
    ['Opening moves', [
      'Walls marked 0 are the first thing to look at: none of their neighbors can hold a bulb, so mark them all. Walls marked 4 need bulbs on all four sides. A 3 next to the edge of the board, or next to another wall, has exactly three open neighbors and needs a bulb in each. In general, whenever a number equals the count of its open neighbors, fill them all with bulbs.',
      'Once a bulb is placed, every square it lights can’t hold another bulb, so check which numbered walls just lost options. A 1 with a bulb already next to it can have no others, so its remaining neighbors are marked.',
    ]],
    ['Lighting the whole board', [
      'Look for squares that can only be lit one way. If a white square is surrounded by walls and marked squares so that no possible bulb can see it, the bulb has to go in that square itself. Similarly, if an unlit square can only be reached by one possible bulb position, place the bulb there.',
      'On Picante boards, test candidate bulbs. Pick a square where a bulb might go, imagine the squares it would light, and check whether that would leave some other white square with no possible bulb to light it, or a numbered wall unable to reach its count. If so, the square can be marked. A square diagonal to a 3, for example, often can’t hold a bulb, because it would light two of the 3’s neighbors and leave too few places for its bulbs.',
    ]],
  ],

  parshle: [
    ['How Parshle differs', [
      'Parshle is a five-letter word puzzle with six guesses, like the classic daily word game, but with a twist: across your first five guesses, between five and twelve tiles are hidden. A hidden tile shows its letter but not its color, so you don’t know whether that letter was green, yellow or gray. Your sixth guess always shows its colors in full.',
      'Because some feedback is missing, Parshle rewards careful bookkeeping. A hidden tile still tells you something: you know which letter you played there, and later guesses can reveal what its color must have been.',
    ]],
    ['Choosing guesses', [
      'Open with a word that tests common letters, such as words built from E, A, R, S, T, O, L and N. Avoid repeating letters early, since a repeated letter tests fewer possibilities. If a key tile is hidden, consider testing that letter again in a different position in your next guess; the new tile’s color will often tell you what the hidden one meant.',
      'Use the colors you can see as hard constraints. A visible green fixes a letter in place. A visible yellow means the letter is in the word but not in that spot. A visible gray means the letter is absent, unless the same letter appears elsewhere in the word as green or yellow, which happens with double letters.',
    ]],
    ['Reasoning about hidden tiles', [
      'When a hidden tile is the only unknown in a guess, compare it with what you already know. If you have already confirmed that its letter is not in the word, the hidden tile was gray. If the letter is confirmed green in that same position from another guess, it was green. Filling in hidden colors this way turns a partial clue into a complete one.',
      'Save at least one guess for safety. On hard days with many hidden tiles, it is better to play a word that rules out several candidate answers than to gamble on one, because the sixth guess is the only one guaranteed to show everything.',
    ]],
  ],

  stitches: [
    ['The rules', [
      'Skitches is a Stitches puzzle. The grid is divided into jagged blocks, and you place stitches across block boundaries. A stitch joins two neighboring squares in different blocks, and each pair of neighboring blocks must be joined by exactly one stitch. Each end of a stitch makes a hole, and the numbers around the edge of the grid tell you how many holes are in each row and column.',
      'Every square can hold at most one hole, which means each square can be the end of only one stitch. Keeping that in mind rules out a lot of options quickly.',
    ]],
    ['Where to start', [
      'Look at block pairs that share only one boundary edge. Their stitch has nowhere else to go, so place it immediately. Then look at rows and columns with a clue of 0, which can’t contain any holes, and cross out every stitch that would end in them.',
      'Next check lines where the clue equals the number of squares that could still hold a hole. Every one of those squares gets a hole, which often decides the stitches crossing that line. A stitch that crosses between two rows puts one hole in each row, while a stitch inside one row puts both holes in it, so count carefully.',
    ]],
    ['Pairs of blocks', [
      'When two blocks share a long boundary, list the stitch positions they allow and see which ones are compatible with the row and column clues. Often only one position survives. Remember that a block is usually next to several other blocks, and each connection uses up one of the block’s squares, so a small block with many neighbors has very little freedom.',
      'On harder boards, count holes block by block as well as line by line. If a row needs two holes and only one block pair can still put stitches there, both of that row’s holes come from that pair. Combining the edge clues with the one-stitch-per-pair rule is what solves Picante puzzles.',
    ]],
  ],

  nonograms: [
    ['Reading the clues', [
      'Skeedograms are nonograms: picture logic puzzles where you fill squares to reveal a hidden image. Each row and column has a clue listing the lengths of its blocks of filled squares, in order. A clue of 3 1 means a block of three filled squares, at least one empty square, then a single filled square. There can be any number of empty squares before, between and after the blocks, as long as there is at least one between blocks.',
      'Use the cross mark for squares you know are empty. In nonograms, empty squares are just as important as filled ones, because they split a line into segments and tell you where blocks can’t go.',
    ]],
    ['The overlap technique', [
      'The core technique is overlap. Imagine pushing all of a line’s blocks as far left as they can go, then as far right. Any square that is covered by the same block in both positions must be filled. For example, a block of 7 in a 10-square row covers squares 1 to 7 when pushed left and 4 to 10 when pushed right, so squares 4 to 7 are filled for certain.',
      'A quick way to check: add up the clue numbers plus one space between each block, and subtract that from the line length. Any block longer than that difference has an overlap. A line whose clue total plus gaps equals its length is completely determined.',
    ]],
    ['Working between rows and columns', [
      'Once you have filled or crossed some squares, return to the crossing lines. A filled square near the edge of a line often fixes where its block starts. If a row’s first block is 3 and square 2 is filled, square 5 or later can’t be part of that first block, and squares beyond it may be crossed out.',
      'When a block is complete, put crosses on both ends. When every block in a line is placed, cross out the rest. Solvers who work back and forth between rows and columns, applying one small deduction at a time, rarely need to guess, even on large puzzles.',
    ]],
  ],

  hashi: [
    ['The rules', [
      'Hashkeet is Hashi, also called Bridges. Each circle is an island with a number, and you connect the islands with bridges that run straight horizontally or vertically. Every island must have exactly as many bridges as its number. Between any two islands there can be one or two bridges, bridges may not cross each other, and when you are done all islands must be connected into a single network.',
      'Because bridges only go in straight lines, each island has at most four possible neighbors: the nearest island in each direction. Listing those neighbors is the first step for every island you look at.',
    ]],
    ['Forced bridges', [
      'Compare each island’s number with the maximum it could get. An island with one neighbor and the number 2 needs a double bridge to that neighbor. An island with two neighbors needing 4 needs double bridges to both. An island with three neighbors and a 6, or four neighbors and an 8, is also fully determined.',
      'One step down from that, an island with two neighbors and the number 3 must have at least one bridge to each neighbor, since two bridges to one side is not enough. An island with three neighbors and a 5, or four neighbors and a 7, likewise gets at least one bridge in every direction. Draw those single bridges straight away.',
    ]],
    ['Keeping everything connected', [
      'Use the connection rule to rule out bridges. Two islands marked 1 can never be joined to each other, because they would form a closed pair cut off from the rest. Likewise two islands marked 2 can’t share a double bridge. In general, any set of bridges that would complete a small group with no remaining capacity, while other islands are still unconnected, is wrong.',
      'Also watch for bridges that block others. A bridge running between two islands cuts every possible bridge crossing it, which can leave an island elsewhere with only one way to reach its number.',
    ]],
  ],

  shikaku: [
    ['The rules', [
      'In Shikaku you divide the grid into rectangles. Every rectangle contains exactly one number, and that number equals the rectangle’s area, the count of squares inside it. Every square of the grid belongs to exactly one rectangle. Squares are rectangles too, so a 4 could be a 2 × 2 block as well as a line of four.',
      'The key question for every clue is: what shapes could this be, and where could they sit? A clue of 5 can only be a 1 × 5 line, horizontal or vertical. A clue of 6 could be 1 × 6 or 2 × 3 in either orientation. Prime numbers have the fewest shapes, which makes them good places to start.',
    ]],
    ['Ruling out shapes', [
      'A rectangle can’t contain a second number, and it can’t run off the edge of the board. Check each possible placement of a clue against those two rules; often only one survives. Large clues near the edges or crowded by other numbers usually have very few options.',
      'Look at the empty squares as well as the clues. Every square must belong to some rectangle, so a square that only one clue could possibly reach must belong to that clue. Corners and narrow gaps between clues are where this happens most.',
    ]],
    ['Building from what is fixed', [
      'Each time you draw a rectangle, the squares it covers are gone for every other clue, which removes options for its neighbors. Work outward from the rectangles you are sure of. On harder puzzles, look for squares that are covered by every remaining option for one clue; those squares belong to that clue even before you know its exact shape, and they may block other clues’ options.',
      'Clues of 1 and 2 are easy to overlook. A 1 is its own square. A 2 must take one neighboring square, and if only one neighbor is free, that settles it and often frees the next deduction.',
    ]],
  ],

  sudoku: [
    ['The rules', [
      'Skeedoku is classic Sudoku: fill the 9 × 9 grid so that every row, every column and every 3 × 3 box contains the digits 1 to 9 once each. Some digits are given at the start, and every puzzle has exactly one solution that can be found without guessing.',
      'Notes are your best friend. Writing the possible digits in small print in each empty cell (sometimes called pencil marks) turns hidden patterns into visible ones. Many solvers fill in notes only when they get stuck, but the techniques below are much easier to spot with notes in place.',
    ]],
    ['Singles', [
      'The two basic techniques solve most Mild puzzles. A naked single is a cell where only one digit is possible after checking its row, column and box. A hidden single is a digit that has only one possible cell left in a row, column or box, even if that cell has other candidates too. Scan each digit from 1 to 9 across the boxes to find hidden singles quickly; this is called cross-hatching.',
      'Whenever you place a digit, remove it from the notes in the same row, column and box. Each placement usually creates another single nearby.',
    ]],
    ['Intermediate techniques', [
      'Pointing pairs: if all the possible cells for a digit inside a box lie in one row, that digit can be removed from the rest of that row outside the box. Box–line reduction works the other way: if a digit’s possible cells in a row all lie in one box, it can be removed from the rest of that box.',
      'Naked pairs and triples: if two cells in a unit both have exactly the same two candidates, those two digits must go in those two cells, so they can be removed from every other cell in the unit. Hidden pairs are the mirror image: two digits that can only go in the same two cells of a unit claim those cells, and other candidates there can be cleared.',
      'Picante puzzles may need patterns such as the X-wing: when a digit can go in only two cells in each of two rows, and those cells line up in the same two columns, the digit can be removed from the rest of those columns. Look for these only after the simpler techniques run dry.',
    ]],
  ],

  2048: [
    ['How the game works', [
      'In 2048 every move slides all the tiles on the board in one direction. When two tiles with the same number collide, they merge into one tile worth their sum. After every move a new 2 or 4 appears in an empty square. The goal is to build a 2048 tile, and the game ends when the board is full and no merge is possible.',
      'Each merge only happens once per move: sliding a row of 2, 2, 4 to the left gives 4, 4, not 8. Understanding that rule helps you predict what a move will do before you make it.',
    ]],
    ['The corner strategy', [
      'The most reliable strategy is to keep your largest tile in one corner and build a chain of decreasing tiles along one edge, such as 512, 256, 128 and 64 along the bottom row. Pick two main directions, for example down and left, and use them almost all the time. A third direction, such as right, is the occasional helper. Avoid the fourth direction (here, up) unless you have no other choice, because it pulls your big tile out of its corner.',
      'Keep the row with your large tiles full. If that row has a gap, a new tile can appear there and break your chain. Merge small tiles toward the chain so they feed into it in order: two 32s become a 64 that joins the 64 next to it, and so on.',
    ]],
    ['Avoiding dead ends', [
      'Think one move ahead about where the new tile might appear. Moves that leave many empty squares are safer than moves that leave only one or two. When the board is getting crowded, look for moves that create merges in several places at once.',
      'Undos let you take back a move, but on the daily leaderboard they count against you, and players are ranked by undos before time. Use them sparingly and learn from the moves you undo, since most game-ending positions trace back to a single move that pulled the largest tile out of its corner.',
    ]],
  ],

  minesweeper: [
    ['Reading the numbers', [
      'In Mineskeeter you uncover squares on a grid that hides a set number of mines. Each uncovered square shows how many mines touch it, including diagonally. A square with no number has no neighboring mines, and opening it automatically reveals its neighbors. The goal is to uncover every safe square without hitting a mine.',
      'Flags are for squares you know contain mines. Flagging carefully lets you see at a glance which numbers are already satisfied, which is what reveals safe squares.',
    ]],
    ['The two basic deductions', [
      'If a number touches exactly as many unopened squares as its value, all of those squares are mines. A 1 touching only one unopened square has found its mine; a 3 in a corner touching three unopened squares has found all three.',
      'If a number already has that many flagged mines around it, every other unopened neighbor is safe. These two rules, applied over and over, clear most of the board.',
    ]],
    ['Patterns for harder spots', [
      'Some combinations of numbers always mean the same thing. Along a straight edge, the pattern 1–2–1 means the two squares opposite the 1s are mines and the square opposite the 2 is safe. The pattern 1–2–2–1 means the two squares opposite the 2s are mines. The 1–1 pattern starting at a wall tells you the third square along is safe.',
      'When the basic rules stop working, compare two neighboring numbers. Their shared unopened squares hold some of the same mines, so subtracting one number’s mines from the other’s often shows that a particular square must be safe or must be a mine. Only guess when the numbers truly leave two equal options, and when you must guess, choose squares that would give you the most new information.',
    ]],
  ],

  pipes: [
    ['The goal', [
      'In Skeeter Piper every tile holds a piece of pipe: an end, a straight piece, a corner or a T-junction. You rotate the tiles until every pipe connects to the server and no pipe opening points at an empty edge or at a tile that doesn’t connect back. When you are done, the pipes form a single network with no loops and no loose ends.',
      'Rotating changes which sides a tile opens toward, but never what kind of tile it is. So the question for every tile is: which of its possible orientations is consistent with its neighbors?',
    ]],
    ['Start at the edges', [
      'Tiles on the border can’t point off the board, which removes orientations immediately. A corner tile in a board corner has only one valid orientation, facing inward along both edges. A T-junction on an edge must have its flat side against the edge. A straight piece on an edge must run parallel to that edge.',
      'Once a tile is fixed, its neighbors know whether the shared side is open or closed. Then move to the neighbors and apply the same reasoning.',
    ]],
    ['Avoiding loops and dead ends', [
      'Two end pieces next to each other can’t point at each other, because they would form a tiny closed network cut off from the server. More generally, any orientation that would close a loop or isolate a group of tiles is wrong. Thinking in terms of connection to the server helps: every tile needs a path back to it.',
      'In the middle of the board, look for tiles whose neighbors are already decided on two or three sides; their remaining orientation is usually forced. Work steadily from the solved areas inward rather than jumping around the board.',
    ]],
  ],

  skeedlemath: [
    ['How it works', [
      'Skeedle+ is an equation-guessing puzzle. The answer is a hidden arithmetic equation that fills every square of the row, such as 12+35=47. Each guess must itself be a correct equation. After you guess, each square turns green if that symbol is in the right place, yellow if it appears elsewhere in the answer, and gray if it isn’t in the answer at all.',
      'Because every guess has to be valid arithmetic, the challenge is choosing equations that test many useful digits and operators while still adding up correctly.',
    ]],
    ['A good opening', [
      'Use your first two guesses to cover as many different digits and operators as possible. An opening that includes +, − or × and six or seven different digits gives a lot of information. Pay attention to the position of the equals sign: once it turns green you know how long the answer’s result is, which narrows down the arithmetic considerably.',
      'Think about what the result can be. If the equals sign sits in the second-to-last position, the answer ends in a single digit; if it sits earlier, the result has two or three digits, and large results usually mean multiplication.',
    ]],
    ['Working out the rest', [
      'Treat the equation as a small logic puzzle. Fix the green symbols, then try placing the yellow ones in positions where they could go, and check which arrangements produce a correct equation. Often only one or two arrangements work.',
      'Remember that the same digit can appear more than once in the answer. A gray digit means it isn’t in the answer at all, unless another copy of that digit in the same guess was marked green or yellow, in which case the answer simply contains fewer copies than you guessed.',
    ]],
  ],

  quordle: [
    ['Four words at once', [
      'Ske4dle asks you to solve four five-letter words at the same time, with a shared set of guesses. Every guess you type is played on all four boards at once, and each board gives its own green, yellow and gray feedback. When you solve one board, it stops taking guesses, and the rest continue.',
      'Because every guess counts four times, the best guesses are the ones that help several boards together rather than chasing one word.',
    ]],
    ['Opening guesses', [
      'Start with two or three words that cover different common letters, for example one word heavy in vowels and another with common consonants such as R, S, T, L and N. Across three openers you can test fifteen different letters, which usually gives every board a few greens or yellows to work with.',
      'Keep each board’s information separate. A letter can be green on one board and gray on another; the feedback on one word says nothing about the others.',
    ]],
    ['Finishing efficiently', [
      'Once a board has only one possible answer, solve it, because it costs a guess anyway and the guess gives information on the remaining boards. When a board has several possible answers that differ by one letter, such as words ending in -IGHT or -ATCH, consider a guess that tests those letters even if it can’t be the answer, so you don’t spend a guess on each candidate.',
      'Count your remaining guesses against the boards left. If you have more boards than spare guesses, prioritize the board whose answer you are most sure of and use its guess to gather clues for the others.',
    ]],
  ],

  word500: [
    ['How the feedback works', [
      'Skeedle500 is a word deduction puzzle with a twist: you don’t see which letters were right. After each guess you get three totals: how many letters are in the right place (green), how many are in the word but in the wrong place (yellow), and how many aren’t in the word at all (red). You have to work out which letters those totals refer to.',
      'That makes the game closer to a logic puzzle than a typical word game. Keep track of each guess and its totals, and think of them as equations that the answer has to satisfy.',
    ]],
    ['Learning from totals', [
      'Change one or two letters at a time between guesses. If you change a single letter and the totals shift, you know exactly which letter caused the change. Swapping two letters’ positions is a good way to test whether a yellow letter is really green in another spot.',
      'A guess with zero greens and zero yellows is extremely valuable: every letter in it is absent. Using a word made of letters you suspect are missing can clear many candidates at once.',
    ]],
    ['Combining guesses', [
      'Compare guesses that share letters. If two guesses share three letters and one has two greens while the other has none, the shared letters can’t be green in both positions, which narrows down where they belong.',
      'Keep notes to record what you know about each letter: definitely in, definitely out, or unknown, and which positions are ruled out. Most puzzles become straightforward once five or six letters are fully understood.',
    ]],
  ],

  'skeedle-marathon': [
    ['The challenge', [
      'Skeedle Marathon is a long-form word puzzle: twenty-six five-letter words, solved with a shared pool of guesses. Each guess is played on every unsolved board at once, and every board gives its own feedback. It is a test of stamina and organization as much as vocabulary.',
      'Since every guess lands on all unsolved boards, the most important habit is reading the feedback on every board before typing the next word, not just the board you are focused on.',
    ]],
    ['Pacing yourself', [
      'Use your first few guesses to cover as many common letters as possible. With twenty-six boards in play, a broad opening gives every word a starting point, and many boards will already be down to a handful of possibilities.',
      'Then go after the easiest boards first. A board with three or four greens is usually solvable in one guess, and that guess also adds information on every other board. Solving boards early means more of each later guess lands on boards that still need help.',
    ]],
    ['Staying organized', [
      'Keep a rhythm: after each guess, scan the boards in order and note any that now have a single possible answer. Solve those before experimenting with new letters. When several boards are stuck on the same letter pattern, choose a guess that tests the differing letters, so one word resolves several boards at once.',
      'Don’t panic if a few boards are hard. With a shared pool, efficiency on the easy words is what buys the extra guesses for the difficult ones at the end.',
    ]],
  ],

  map: [
    ['The rules', [
      'Cartograskeet is a map-coloring puzzle. You color every region of the map with one of four colors so that no two regions that share a border have the same color. Regions that only touch at a corner don’t count as neighbors. The four color theorem guarantees that every map can be colored this way, and each daily map comes with a few regions already colored to set the puzzle.',
      'The challenge is that the fixed regions limit your choices, so the same map can be easy or hard depending on which colors are given.',
    ]],
    ['Where to start', [
      'Look for regions that already border three fixed colors. They have only one color left, so fill it in. Regions that touch many other regions are the most constrained, so work on them before small regions on the edge of the map, which usually have plenty of options at the end.',
      'Each time you color a region, check its neighbors: some of them may now be down to one color. Solving the map is mostly a chain of these forced moves.',
    ]],
    ['When it gets tight', [
      'When no region is forced, look for a region with two possible colors and think through each choice. Often one choice quickly leaves a neighbor with no color at all, which proves the other choice is right.',
      'Also look for groups of regions that all touch each other. Three regions that border each other in a triangle must all have different colors, and four regions that all touch each other use all four colors. Recognizing these groups tells you which colors are left for the regions around them.',
    ]],
  ],

  gauntlet: [
    ['How the Skeeter Gauntlet works', [
      'The Skeeter Gauntlet is a daily challenge of six different puzzles solved back to back on a single clock. Everyone gets the same lineup, and you have one attempt each day. Your total time is what goes on the gauntlet leaderboard, so the goal is to solve every puzzle as quickly and cleanly as you can.',
      'The lineup changes every day and mixes logic, word and number games at different spice levels, so the gauntlet rewards all-round solvers rather than specialists.',
    ]],
    ['Giving up and penalties', [
      'If a puzzle has you stuck, you can give up and move on, but giving up adds a time penalty based on how long that puzzle usually takes. If a puzzle’s average solve time is five minutes and you give up after two, three minutes are added to your clock; after five minutes there is no extra penalty. That makes giving up early a poor trade, while giving up late costs little.',
      'A good rule: keep working on a puzzle as long as you are making progress, and consider giving up only once you have spent roughly the typical solve time without finding a way forward.',
    ]],
    ['Preparing for the gauntlet', [
      'The best preparation is solving each game’s daily puzzle regularly and learning its standard techniques from the strategy guides on its page. In the gauntlet, warm up mentally before you start the clock, because there is no pause once it is running.',
      'Treat each puzzle as a fresh start. A slow first puzzle doesn’t decide the day, and the clean, steady solves in the middle of the lineup are usually what separate the top of the leaderboard from the rest.',
    ]],
  ],
};
