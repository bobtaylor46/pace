/* CPEPACE // PAST-EXAM DATA
 * Source: the official CPE archive, https://cpe.mcu.edu.tw/cpe/test_data/problems (fetched 2026-12-09).
 * 64 exams, 2010-06-09 → 2026-10-06 (2021-05-25 was cancelled). Every problem is a UVa Online Judge problem.
 *
 * REPEATS: problems that were set in 2+ exams, with every exam date.
 * SINGLES: problems set once, by exam date.
 * Exams before 2015-05-26 were read from a summary of the archive, not word for word: they are
 * flagged UNVERIFIED in the app. Check them against https://cpe.mcu.edu.tw/cpe/test_data/<date>.
 * To add a new exam: add its date to SINGLES, and move any problem that repeats into REPEATS.
 */
(function () {
  const VERIFIED_FROM = '2015-05-26';

  const REPEATS = [
    [10035, 'Primary Arithmetic', ['2010-12-23', '2011-05-25', '2023-03-21']],
    [10242, 'Fourth Point!!', ['2010-12-23', '2016-12-20', '2023-12-12']],
    [10415, 'Eb Alto Saxophone Player', ['2010-10-11', '2016-10-04', '2020-12-22']],
    [10908, 'Largest Squares', ['2012-03-27', '2015-05-26', '2024-05-21']],
    [118, 'Mutant Flatworld Explorers', ['2012-05-29', '2018-03-27', '2021-12-21']],
    [11332, 'Summing Digits', ['2012-12-18', '2015-12-22', '2022-10-18']],
    [437, 'The Tower of Babylon', ['2017-12-19', '2021-10-19', '2022-10-18']],
    [100, 'The 3n + 1 problem', ['2010-06-09', '2025-09-30']],
    [151, 'Power Crisis', ['2011-09-27', '2013-10-01']],
    [299, 'Train Swapping', ['2011-12-20', '2017-09-26']],
    [382, 'Perfection', ['2013-03-26', '2024-12-10']],
    [406, 'Prime Cuts', ['2014-03-25', '2016-03-22']],
    [494, 'Kindergarten Counting Game', ['2013-03-26', '2014-12-23']],
    [532, 'Dungeon Master', ['2011-05-25', '2017-09-26']],
    [706, 'LC-Display', ['2015-12-22', '2025-12-09']],
    [1101, 'addmul', ['2014-05-27', '2022-05-24']],
    [10008, "What's Cryptanalysis?", ['2011-09-27', '2024-10-15']],
    [10010, "Where's Waldorf?", ['2019-12-17', '2026-03-24']],
    [10038, 'Jolly Jumpers', ['2012-12-18', '2017-03-28']],
    [10050, 'Hartals', ['2012-09-25', '2020-10-20']],
    [10107, 'What is the Median?', ['2010-10-11', '2024-10-15']],
    [10125, 'Sumsets', ['2010-12-23', '2026-10-06']],
    [10189, 'Minesweeper', ['2020-06-09', '2026-05-26']],
    [10190, 'Divide, But Not Quite Conquer!', ['2013-10-01', '2022-05-24']],
    [10268, '498-bis', ['2020-05-26', '2024-12-10']],
    [10409, 'Die Game', ['2014-09-23', '2018-10-02']],
    [10591, 'Happy Number', ['2017-12-19', '2026-03-24']],
    [10633, 'Rare Easy Problem', ['2013-03-26', '2018-03-27']],
    [10642, 'Can You Solve It', ['2011-09-27', '2022-03-22']],
    [10664, 'Luggage', ['2010-06-09', '2018-03-27']],
    [10721, 'Bar Codes', ['2016-12-20', '2023-12-12']],
    [10931, 'Parity', ['2014-03-25', '2022-12-13']],
    [11005, 'Cheapest Base', ['2012-03-27', '2014-12-23']],
    [11039, 'Building designing', ['2014-05-27', '2026-03-24']],
    [11063, 'B2-sequence', ['2012-05-29', '2025-05-20']],
    [11233, 'Deli Deli', ['2017-12-19', '2024-04-23']],
    [11286, 'Conformity', ['2010-10-11', '2012-09-25']],
    [11321, 'Sort! Sort!! And Sort!!!', ['2018-05-29', '2025-12-09']],
    [11349, 'Symmetric Matrix', ['2019-09-24', '2023-05-23']],
    [11624, 'Fire!', ['2016-10-04', '2023-03-21']],
    [11639, 'Guard the Land', ['2013-05-28', '2026-05-26']],
    [12019, "Doom's Day Algorithm", ['2011-12-20', '2021-03-23']]
  ];

  const SINGLES = {
    '2026-10-06': [[10696, 'f91'], [10252, 'Common Permutation'], [10935, 'Even Parity'], [10665, 'Highways'], [10436, 'Dog and Gopher'], [10154, 'Weights and Measures']],
    '2026-05-26': [[11956, 'Brainfuck'], [665, 'False coin'], [1062, 'Containers'], [297, 'Quadtrees'], [11481, 'Square Sums']],
    '2026-03-24': [[10226, 'Hardwood Species'], [10365, 'Blocks'], [11526, 'H(n)'], [12063, 'Zeros and Ones']],
    '2025-12-09': [[10079, 'Pizza Cutting'], [1203, 'Argus'], [10405, 'Longest Common Subsequence'], [11806, 'Cheerleaders'], [1660, 'Cable TV Network']],
    '2025-09-30': [[483, 'Word Scramble'], [673, 'Parentheses Balance'], [417, 'Word Index'], [907, 'Winterim Backpacking Trip'], [111, 'History Grading'], [13211, 'Geonosis']],
    '2025-05-20': [[541, 'Error Correction'], [441, 'Lotto'], [543, "Goldbach's Conjecture"], [357, 'Let Me Count The Ways'], [10740, 'First Love!!!'], [1234, 'RACING']],
    '2025-03-25': [[11461, 'Square Numbers'], [10327, 'Flip Sort'], [10815, "Andy's First Dictionary"], [13242, 'Pool Filling'], [12442, 'Forwarding Emails'], [10690, 'Expression Again'], [13204, 'Count these Permutations']],
    '2024-12-10': [[12250, 'Language Detection'], [10273, 'Eat or Not to Eat?'], [10150, 'Doublets'], [10626, 'Buying Coke'], [1657, 'Game']],
    '2024-10-15': [[10110, 'Light, more light'], [10539, 'Almost Prime Numbers'], [10355, 'Superman'], [12882, 'City Park'], [1371, 'Period']],
    '2024-05-21': [[11634, 'Generate random numbers'], [12015, 'Google is Feeling Lucky'], [10858, 'Unique Factorization'], [11518, 'Dominos 2'], [941, 'Permutations'], [1292, 'Strategic game']],
    '2024-04-23': [[10041, "Vito's family"], [573, 'The Snail'], [1118, 'Binary Stirling Numbers'], [340, 'Master-Mind Hints'], [580, 'Critical Mass'], [10229, 'Modular Fibonacci']],
    '2023-12-12': [[392, 'Polynomial Showdown'], [10443, 'Rock, Scissors, Paper'], [12546, 'LCM Pair Sum'], [11121, 'Base -2'], [12428, 'Enemy at the Gates']],
    '2023-10-17': [[11576, 'Scrolling Sign'], [10093, 'An Easy Problem!'], [10161, 'Ant on a Chessboard'], [442, 'Matrix Chain Multiplication'], [1193, 'Radar Installation'], [10672, 'Marbles on a tree'], [11175, 'From D to E and Back']],
    '2023-05-23': [[11934, 'Magic Formula'], [834, 'Continued Fractions'], [12455, 'Bars'], [512, 'Spreadsheet Tracking'], [828, 'Deciphering Messages'], [1714, 'Keyboarding']],
    '2023-03-21': [[11824, 'A Minimum Land Price'], [13055, 'Inception'], [11240, 'Antimonotonicity'], [160, 'Factors and Factorials'], [1366, 'Martian Mining']],
    '2022-12-13': [[10789, 'Prime Frequency'], [10903, 'Playing War'], [10336, 'Rank the Languages'], [300, 'Maya Calendar'], [11584, 'Partitioning by Palindromes'], [10635, 'The Art Gallery']],
    '2022-10-18': [[11219, 'Basic wall maze'], [1339, 'Ancient Cipher'], [11957, 'Checkers'], [815, 'Flooded!'], [10397, 'Connect the Campus']],
    '2022-05-24': [[11000, 'The Four in One Stadium'], [12592, 'Slogan Learning of Princess'], [1640, 'The Counting Problem'], [108, 'Maximum Sum'], [674, 'Coin Change']],
    '2022-03-22': [[12908, 'The book thief'], [13171, 'Pixel Art'], [11360, 'Having Fun with Matrices'], [10326, 'The Polynomial Equation'], [12627, 'Erratic Expansion'], [11659, 'Informants']],
    '2021-12-21': [[1260, 'Sales'], [11728, 'Alternate Task'], [11078, 'Open Credit System'], [10800, 'Not That Kind of Graph'], [11792, 'Krochanska is Here!'], [12911, 'Subset sum']],
    '2021-10-19': [[12959, 'Strategy Game'], [10222, 'Decode the Mad man'], [12970, 'Alcoholic Pilots'], [12869, 'Zeroes'], [380, 'Call Forwarding'], [11258, 'String Partition']],
    '2021-03-23': [[10921, 'Find the Telephone'], [725, 'Division'], [11489, 'Integer Game'], [12218, 'An Industrial Spy'], [11495, 'Bubbles and Buckets'], [709, 'Formatting Text']],
    '2020-12-22': [[11689, 'Soda Surpler'], [10188, 'Automated Judge Script'], [11536, 'Smallest Sub-Array'], [11960, 'Divisor Game'], [12319, "Edgetown's Traffic Jams"], [11633, 'Food portion size']],
    '2020-10-20': [[458, 'The Decoder'], [389, 'Basically Speaking'], [10267, 'Graphical Editor'], [615, 'Is It A Tree?'], [1746, 'String Theory'], [165, 'Stamps']],
    '2020-06-09': [[11498, 'Division of Nlogonia'], [1368, 'DNA Consensus String'], [855, 'Lunch in Grid City'], [10191, 'Longest Nap'], [10130, 'SuperSale'], [10583, 'Ubiquitous Religions']],
    '2020-05-26': [[263, 'Number Chains'], [1237, 'Expert Enough?'], [12918, 'Lucky Thief'], [1316, 'Supermarket'], [11730, 'Number Transformation'], [11284, 'Shopping Trip']],
    '2019-12-17': [[11677, 'Alarm Clock'], [11417, 'GCD'], [12820, 'Cool Word'], [13257, 'License Plates'], [544, 'Heavy Cargo'], [11987, 'Almost Union-Find']],
    '2019-09-24': [[11541, 'Decoding'], [10813, 'Traditional BINGO'], [255, 'Correct Move'], [679, 'Dropping Balls'], [10036, 'Divisibility'], [11456, 'Trainsorting']],
    '2019-05-28': [[1594, 'Ducci Sequence'], [11220, 'Decoding the message.'], [10221, 'Satellites'], [846, 'Steps'], [1056, 'Degrees of Separation'], [10810, 'Ultra-QuickSort'], [12096, 'The SetStack Computer']],
    '2019-03-26': [[11678, "Cards' Exchange"], [1583, 'Digit Generator'], [10420, 'List of Conquests'], [10530, 'Guessing Game'], [1207, 'AGTC'], [11747, 'Heavy Cycle Edges'], [10603, 'Fill']],
    '2018-12-18': [[11636, 'Hello World!'], [10550, 'Combination Lock'], [10101, 'Bangla Numbers'], [294, 'Divisors'], [1262, 'Password'], [12385, 'Interesting Sequences'], [12041, 'BFS (Binary Fibonacci String)']],
    '2018-10-02': [[12650, 'Dangerous Dive'], [145, 'Gondwanaland Telecom'], [11157, 'Dynamic Frog'], [13185, 'DPA Numbers I'], [12208, 'How Many Ones Needed?'], [10364, 'Square']],
    '2018-05-29': [[11455, 'Behold My Quadrangle'], [913, 'Joana and the Odd Numbers'], [686, "Goldbach's Conjecture (II)"], [514, 'Rails'], [11908, 'Skyscraper'], [12532, 'Interval Product']],
    '2018-03-27': [[488, 'Triangle Wave'], [1730, 'Sum of MSLCM'], [10004, 'Bicoloring'], [11085, 'Back to the 8-Queens']],
    '2017-12-19': [[10071, 'Back to High School Physics'], [10142, 'Australian Voting'], [12382, 'Grid of Lamps'], [10074, 'Take the Land']],
    '2017-09-26': [[11743, 'Credit Check'], [13190, 'Rockabye Tobby'], [696, 'How Many Knights'], [11264, 'Coin Collector'], [12223, 'Moving to Nuremberg']],
    '2017-05-23': [[1225, 'Digit Counting'], [12195, 'Jingle Composing'], [10056, 'What is the Probability?'], [1200, 'A DP Problem'], [12797, 'Letters'], [1208, 'Oreon'], [1513, 'Movie collection']],
    '2017-03-28': [[482, 'Permutation Arrays'], [496, 'Simply Subsets'], [993, 'Product of Digits'], [11067, 'Little Red Riding Hood'], [122, 'Trees on the level'], [1650, 'Number String']],
    '2016-12-20': [[11364, 'Parking'], [865, 'Substitution Cypher'], [1644, 'Prime Gap'], [10066, 'The Twin Towers'], [11401, 'Triangle Counting']],
    '2016-10-04': [[11192, 'Group Reverse'], [1587, 'Box'], [11344, 'The Huge One'], [12694, 'Meeting Room Arrangement'], [439, 'Knight Moves']],
    '2016-05-24': [[11942, 'Lumberjack Sequencing'], [499, "What's The Frequency, Kenneth?"], [948, 'Fibonaccimal Base'], [10200, 'Prime Time'], [11995, 'I Can Guess the Data Structure!'], [10025, 'The ? 1 ? 2 ? ... ? n = k problem'], [11472, 'Beautiful Numbers']],
    '2016-03-22': [[11764, 'Cricket Field'], [10082, 'WERTYU'], [10062, 'Tell me the frequencies!'], [10106, 'Product'], [10026, "Shoemaker's Problem"], [10032, 'Tug of War']],
    '2015-12-22': [[10487, 'Closest Sums'], [10382, 'Watering Grass'], [748, 'Exponentiation'], [10533, 'Digit Primes'], [11003, 'Boxes']],
    '2015-10-06': [[455, 'Periodic Strings'], [490, 'Rotating Sentences'], [11389, 'The Bus Driver Problem'], [967, 'Circular'], [378, 'Intersecting Lines'], [1632, 'Alibaba'], [240, 'Variable Radix Huffman Encoding']],
    '2015-05-26': [[1585, 'Score'], [10474, 'Where is the marble'], [540, 'Team Queue'], [536, 'Tree Recovery'], [10369, 'Arctic Network'], [714, 'Copying Books']],
    '2015-03-24': [[591, 'Box of Bricks'], [10922, '2 the 9s'], [409, 'Excuses, Excuses!'], [11538, 'Chess Queen'], [534, 'Frogger'], [242, 'Stamps and Envelope Size'], [302, "John's trip"]],
    '2014-12-23': [[11054, 'Wine trading in Gergovia'], [337, 'Interpreting Control Sequences'], [397, 'Equation Elation'], [798, 'Tile Puzzle'], [820, 'Internet Bandwidth']],
    '2014-09-23': [[579, 'ClockHands'], [630, 'Anagrams (II)'], [10763, 'Foreign Exchange'], [10407, 'Simple division'], [501, 'Black Box'], [753, 'A Plug for UNIX']],
    '2014-05-27': [[10783, 'Odd Sum'], [141, 'The Spot Game'], [105, 'The Skyline Problem'], [516, 'Prime Land'], [10099, 'The Tourist Guide']],
    '2014-03-25': [[401, 'Palindromes'], [11040, 'Add bricks in the wall'], [11094, 'Continents'], [929, 'Number Maze'], [315, 'Network']],
    '2013-12-17': [[12602, 'Nice Licence Plates'], [10235, 'Simply Emirp'], [11917, 'Do Your Own Homework!'], [10666, 'The Eurocup is Here!'], [657, 'The die is cast'], [12654, 'Patches'], [288, 'Arithmetic Operations With Large Integers']],
    '2013-10-01': [[264, 'Count on Cantor'], [10018, 'Reverse and Add'], [612, 'DNA Sorting'], [11336, 'DRM'], [10309, 'Turn the Lights Off']],
    '2013-05-28': [[10019, 'Funny Encryption Method'], [12503, 'Robot Instructions'], [11475, 'Extend to Palindrome'], [245, 'Uncompress'], [10954, 'Add All'], [10090, 'Marbles']],
    '2013-03-26': [[737, 'Gleaming the Cubes'], [722, 'Lakes'], [10308, 'Roads in the North'], [10296, 'Jogging Trails']],
    '2012-12-18': [[12439, 'February 29'], [821, 'Page Hopping'], [1210, 'Sum of Consecutive Prime Numbers'], [10905, "Children's Game"], [10162, 'Last Digit']],
    '2012-09-25': [[11713, 'Abstract Names'], [10170, 'The Hotel with Infinite Rooms'], [10193, 'All You Need Is Love'], [12335, 'Lexicographic Order'], [166, 'Making Change']],
    '2012-05-29': [[12149, 'Feynman'], [10684, 'The jackpot'], [10718, 'Bit Mask'], [10700, 'Camel trading'], [10404, "Bachet's Game"]],
    '2012-03-27': [[11001, 'Necklace'], [10020, 'Minimal Coverage'], [495, 'Fibonacci Freeze'], [10042, 'Smith Numbers'], [719, 'Glass Beads']],
    '2011-12-20': [[10994, 'Simple Addition'], [10929, 'You can say 11'], [572, 'Oil Deposits'], [11030, 'Predator II'], [10254, 'The Priest Mathematician']],
    '2011-09-27': [[256, 'Quirksome Squares'], [10137, 'The Trip'], [10177, '(2/3/4)-D Sqr/Rects/Cubes/Boxes?'], [10534, 'Wavio Sequence']],
    '2011-05-25': [[272, 'TEX Quotes'], [476, 'Points in Figures: Rectangles'], [374, 'Big Mod'], [10104, 'Euclid Problem'], [147, 'Dollars']],
    '2010-12-23': [[11150, 'Cola'], [10465, 'Homer Simpson'], [10856, 'Recover Factorial']],
    '2010-10-11': [[10176, 'Ocean Deep! - Make it shallow!!'], [10617, 'Again Palindrome']],
    '2010-06-09': [[10012, 'How Big Is It?'], [10015, "Joseph's Cousin"], [10085, 'The Most Distant State'], [10579, 'Fibonacci Numbers']]
  };

  // One entry per problem: { uva, title, dates (newest first), count, last }
  const byId = new Map();
  REPEATS.forEach(([uva, title, dates]) => byId.set(uva, { uva, title, dates: dates.slice() }));
  Object.entries(SINGLES).forEach(([date, list]) => list.forEach(([uva, title]) => {
    if (byId.has(uva)) byId.get(uva).dates.push(date);
    else byId.set(uva, { uva, title, dates: [date] });
  }));
  const problems = Array.from(byId.values()).map((p) => {
    const dates = Array.from(new Set(p.dates)).sort().reverse();
    return Object.assign(p, { dates, count: dates.length, last: dates[0] });
  });
  // Most repeated first; ties: most recently set first, then UVa number.
  problems.sort((a, b) => b.count - a.count || (a.last < b.last ? 1 : a.last > b.last ? -1 : 0) || a.uva - b.uva);

  const exams = Array.from(new Set(problems.flatMap((p) => p.dates))).sort();

  window.CPE_DATA = { problems, exams, VERIFIED_FROM, source: 'https://cpe.mcu.edu.tw/cpe/test_data/problems' };
})();
