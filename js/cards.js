/* Everything Learn teaches, apart from the lifts themselves (js/lifts.js).
   by says what kind of statement a card makes: research (a cited study), coaching (a usual way of teaching it),
   heft (a rule this app chose) or log (something you recorded). Keep that honest: a coaching habit is not a finding. */
export const BY = { research: 'Research', coaching: 'Coaching advice', heft: "Heft's own rule", log: 'From your log' };

export const SRC = {
  acsm: [
    'ACSM resistance training guidelines, 2026. Healthy adults',
    'https://acsm.org/resistance-training-guidelines-update-2026/',
  ],
  order: ['Nunes and others, 2021, 11 studies of exercise order', 'https://pubmed.ncbi.nlm.nih.gov/32077380/'],
  load: ['Lopez and others, 2021, 28 studies of light and heavy loads', 'https://pubmed.ncbi.nlm.nih.gov/33433148/'],
  conc: ['Schumann and others, 2022, 43 studies of cardio with strength', 'https://pubmed.ncbi.nlm.nih.gov/34757594/'],
  left: ['Halperin and others, 2022, on guessing reps left', 'https://pubmed.ncbi.nlm.nih.gov/34542869/'],
  reps: ['Nuzzo and others, 2024, on reps at a given weight', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10933212/'],
  thiele: ['Thiele and others, 2020, strength training in rowers', 'https://pubmed.ncbi.nlm.nih.gov/32216524/'],
  lawton: [
    'Lawton and others, 2011, strength testing and training of rowers',
    'https://pubmed.ncbi.nlm.nih.gov/21510717/',
  ],
  hex: ['Swinton and others, 2011, 19 powerlifters', 'https://pubmed.ncbi.nlm.nih.gov/21659894/'],
  damper: ['Concept2 on damper setting and drag factor', 'https://www.concept2.com/training/articles/damper-setting'],
  stroke: ['Concept2 on rowing technique', 'https://www.concept2.com/technique'],
  def: ['Murphy and Koehler, 2022, lifting while eating less', 'https://pubmed.ncbi.nlm.nih.gov/34623696/'],
  reds: ['IOC consensus on low energy availability, 2023', 'https://pubmed.ncbi.nlm.nih.gov/37752011/'],
  can: ['Canadian 24-Hour Movement Guidelines, adults', 'https://csepguidelines.ca/adults-18-64/'],
};

/* g: where a card is filed (form, training, rowing). k: a small label. h: the headline. s: one line for lists. lift: the lift it is about.
   Comparisons have a and b: a lift or a slip from js/figure.js, a caption, and the joint to ring. at: where in the rep they differ most. cue is what Remember this saves. */
export const CARDS = [
  {
    id: 'rdl',
    g: 'form',
    k: 'Check your form',
    h: 'Are you squatting your deadlift?',
    s: 'Hips back, or knees forward?',
    lift: 'rdl',
    by: 'coaching',
    a: ['rdl_x', 'Squatting it', 'knR'],
    b: ['rdl', 'Hinging it'],
    p: [
      'A Romanian deadlift starts at the hips. If your knees keep bending as the bar comes down, you are drifting towards a squat, and the bar swings away from you.',
    ],
    try: 'Stand a short step in front of a wall, facing away. Reach back with your hips until they touch it. That is the movement.',
    cue: 'Hips back. Bar close.',
  },
  {
    id: 'deadlift',
    at: 0.45,
    g: 'form',
    k: 'Check your form',
    h: 'Do your hips get there first?',
    s: 'What leaves the floor first',
    lift: 'deadlift',
    by: 'coaching',
    a: ['deadlift_x', 'Hips shoot up', 'pel'],
    b: ['deadlift', 'Rising together'],
    p: [
      'Off the floor, the hips and shoulders should rise at the same speed. When the hips jump ahead, the legs have finished early and the back is left to do the rest.',
      'Rowers know this one. It is the same slip as shooting the slide.',
    ],
    try: 'Take the slack out of the bar first. Then push the floor away, and keep your chest rising with your hips.',
    cue: 'Chest and hips rise together.',
  },
  {
    id: 'row',
    g: 'form',
    k: 'Check your form',
    h: 'Who is doing the rowing?',
    s: 'Arms and back, or a heave',
    lift: 'bb_row',
    by: 'coaching',
    a: ['bb_row_x', 'Heaving it', 'neck'],
    b: ['bb_row', 'Holding the hinge'],
    p: [
      'Standing up as you pull adds momentum. The bar moves, but the back and arms do less of it.',
      'A little movement on a hard last rep is normal. A big swing on every rep means the weight has chosen a different exercise.',
    ],
    try: 'Hold the hinge for one second before the first rep. If you cannot stay there, take some weight off.',
    cue: 'Hold the hinge. Pull with the elbows.',
  },
  {
    id: 'arms',
    at: 0.3,
    g: 'rowing',
    k: 'The rowing stroke',
    h: 'Are your arms getting there first?',
    s: 'Watch the first part of the drive',
    lift: 'erg',
    by: 'coaching',
    src: ['stroke'],
    a: ['erg_x', 'Arms bend early', 'elR'],
    b: ['erg', 'Arms stay long'],
    p: [
      'At the catch, your arms connect the handle to the rest of you. Bend them early and you start the arm draw before the legs have had a chance to work.',
    ],
    try: 'Push against the footplate and let the seat and handle move together. Let the body swing and the arm draw blend in as the legs go down.',
    cue: 'Long arms while the legs push.',
  },
  {
    id: 'pushup',
    g: 'form',
    k: 'Check your form',
    h: 'Is it still a push-up?',
    s: 'What happens at the hips',
    lift: 'pushup',
    by: 'coaching',
    a: ['pushup_x', 'Hips sag', 'pel'],
    b: ['pushup', 'One straight line'],
    p: [
      'A push-up is a plank that moves. When the hips drop, the trunk has let go and the shortened range makes the rep look easier than it is.',
    ],
    try: 'Put your hands on a bench. Squeeze your backside, then lower your chest and hips together.',
    cue: 'Chest and hips move as one.',
  },
  {
    id: 'plank',
    g: 'form',
    k: 'Check your form',
    h: 'When does a plank stop working?',
    s: 'Longer is not always better',
    lift: 'plank',
    by: 'coaching',
    a: ['plank_x', 'Hips sag', 'pel'],
    b: ['plank', 'Held level'],
    p: [
      'Once the hips sink, you are hanging on your lower back instead of holding with your trunk. The clock keeps counting, but the exercise has finished.',
    ],
    try: 'Stop the moment you sag. Three good 20 second holds beat one long one that droops.',
    cue: 'Stop when the hips drop.',
  },
  {
    id: 'press',
    g: 'form',
    k: 'Check your form',
    h: 'Is your shoulder press turning into a bench press?',
    s: 'Watch the lean',
    lift: 'db_press',
    by: 'coaching',
    az: 18,
    a: ['db_press_x', 'Leaning back', 'neck'],
    b: ['db_press', 'Staying tall'],
    p: [
      'Lean back far enough and the chest takes over from the shoulders. It feels stronger because it is a different lift.',
    ],
    try: 'Keep your ribs down and your back on the pad. If you have to lean, use a lighter pair.',
    cue: 'Ribs down. Stay tall.',
  },
  {
    id: 'hinge',
    g: 'training',
    k: 'One movement, two jobs',
    h: 'What makes a squat different from a hinge?',
    s: 'Both bend. Only one sits.',
    lift: 'squat',
    by: 'coaching',
    a: ['bw_squat', 'Squat'],
    b: ['rdl', 'Hinge'],
    p: [
      'In a squat the knees and hips bend together and you sit down between your feet. In a hinge the hips travel back and the knees hardly change.',
      'Squats ask more of the front of the thigh. Hinges ask more of the hamstrings and hips. A good week has both.',
    ],
  },
  {
    id: 'legpress',
    g: 'training',
    k: 'Which one?',
    h: 'Squat or leg press?',
    s: 'Same push, different demands',
    lift: 'leg_press',
    by: 'coaching',
    a: ['squat', 'Squat'],
    b: ['leg_press', 'Leg press'],
    p: [
      'Both ask you to push through your legs. In the squat you also balance the load and hold your trunk. The leg press supports your back and guides the path.',
      'You can build leg strength with either. Pick the one you can set up well, do comfortably and repeat.',
    ],
  },
  {
    id: 'pulls',
    g: 'training',
    k: 'Which one?',
    h: 'Is a pulldown just a row turned sideways?',
    s: 'Two directions of pull',
    lift: 'pulldown',
    by: 'coaching',
    a: ['pulldown', 'Pulldown'],
    b: ['cable_row', 'Row'],
    p: [
      'The pulldown draws your upper arms down from overhead. The row draws them back from in front. They share muscles but use them through different ranges.',
      'Neither is a harder version of the other. Doing one of each in a week covers both directions.',
    ],
  },
  {
    id: 'boxsquat',
    g: 'training',
    k: 'Which one?',
    h: 'Must your shins stay upright?',
    s: 'Two squats, both fine',
    lift: 'box_squat',
    by: 'coaching',
    a: ['box_squat', 'To a box'],
    b: ['squat', 'Free squat'],
    p: [
      'Not every good squat looks the same. Leg length, stance and the kind of squat all change the picture.',
      'Sitting back to a box keeps the shins more upright and leans on the hips. Letting the knees travel shares more of the work with the thighs. Neither is a test of good form.',
    ],
  },

  {
    id: 'rest',
    g: 'training',
    k: 'Good question',
    h: 'Why am I waiting three minutes?',
    s: 'What rest buys you',
    lift: 'squat',
    by: 'coaching',
    p: [
      'A hard set leaves you less able to repeat it for a while. A longer rest gives you a better chance of lifting the same weight, with the same control, next time.',
      'For a big lift that is time well spent. Smaller lifts need less, so Heft gives them shorter timers.',
      'The timer is a starting point. If you are not ready when it ends, wait.',
    ],
    cue: 'Rest until you could repeat it.',
  },
  {
    id: 'failure',
    g: 'training',
    k: 'Good question',
    h: 'Do I have to do every rep I possibly can?',
    s: 'The case for stopping early',
    lift: 'bench',
    by: 'research',
    src: ['acsm'],
    p: [
      'No. A 2026 review of the research found that lifting until you cannot do another rep did not reliably give better results in healthy adults.',
      'Stopping with one to three left keeps your reps tidy and leaves more for the next set.',
    ],
  },
  {
    id: 'guess',
    g: 'training',
    k: 'Good question',
    h: 'How good is your guess at reps left?',
    s: 'Most people sell themselves short',
    lift: 'leg_press',
    by: 'research',
    src: ['left'],
    p: [
      'Reps left is an estimate, and people are a little pessimistic. Across many studies, lifters guessed about one rep fewer than they really had.',
      'Guesses get better close to the limit. Experience did not seem to help much.',
      'So if you finish a set thinking you had one left, it may well have been two.',
    ],
  },
  {
    id: 'faster',
    g: 'rowing',
    k: 'Gym and boat',
    h: 'Stronger in the gym. Faster on the water?',
    s: 'What the studies found',
    lift: 'leg_press',
    by: 'research',
    src: ['thiele', 'lawton'],
    p: [
      'Rowers with stronger legs tend to post better 2k times. That is a link, not proof.',
      'Better evidence comes from studies that gave rowers strength training. They found improvements in leg strength and in rowing performance. The gains were small.',
      'Technique, fitness and pacing still decide most of a 2k.',
    ],
  },
  {
    id: 'max',
    g: 'training',
    k: 'Read your results',
    h: 'Did you really lift that much?',
    s: 'What the estimated max means',
    lift: 'rdl',
    by: 'heft',
    src: ['reps'],
    p: [
      'The estimated max in Progress is worked out from sets you logged. Heft takes the weight, adds a thirtieth of it for each rep, and shows the best of the day. You never lifted that number.',
      'It is a better guide to direction than to size. People manage more reps on some lifts than others at the same share of their max, so do not compare one lift with another.',
    ],
  },
  {
    id: 'damper',
    g: 'rowing',
    k: 'On the erg',
    h: 'Ten does not mean harder',
    s: 'What the damper really does',
    lift: 'erg',
    by: 'coaching',
    src: ['damper'],
    p: [
      'The damper controls how much air reaches the flywheel. It changes how the stroke feels, much like a gear on a bike. How hard you work is still up to you.',
      'Concept2 suggests starting between 3 and 5. Two machines on the same number can feel different, so to compare them use the drag factor in the monitor menu.',
    ],
  },
  {
    id: 'bar',
    g: 'training',
    k: 'Easy to miss',
    h: 'Same plates. Different weight.',
    s: 'How heavy is your hex bar?',
    lift: 'hex_squat',
    by: 'heft',
    go: ['sheet', 'hex', 'Set your hex bar weight'],
    p: [
      'The plates are only part of the weight. Hex bars vary a good deal from one gym to the next.',
      'Heft starts with 55 lb. Look for a number stamped on yours, or ask at the desk, then set it here so the plate drawing is right.',
    ],
  },
  {
    id: 'hexload',
    g: 'training',
    k: 'Good question',
    h: 'Is the hex bar easier on you?',
    s: 'It moves the work, not removes it',
    lift: 'hex_squat',
    by: 'research',
    src: ['hex'],
    p: [
      'It shifts the work. When 19 powerlifters used both bars, the hex bar asked less of the lower back and hips and more of the knees.',
      'They could lift more with it, too. So it is a fine choice, but if your knees are the part you look after, build it up slowly.',
    ],
  },
  {
    id: 'both',
    g: 'training',
    k: 'Good question',
    h: 'Does cardio cancel out lifting?',
    s: 'Good news for rowers',
    lift: 'erg',
    by: 'research',
    src: ['conc'],
    p: [
      'Mostly not. A review of 43 studies found that doing both did not hold back strength or muscle.',
      'Explosive power was the exception, mainly when cardio and lifting were packed into the same session.',
      'If a session is about speed or power, give it its own day.',
    ],
  },
  {
    id: 'order',
    g: 'training',
    k: 'Good question',
    h: 'Which lift should go first?',
    s: 'The one you care about most',
    lift: 'deadlift',
    by: 'research',
    src: ['order'],
    p: [
      'The one you most want to improve. Across 11 studies, strength grew most in the lifts done first in the session.',
      'Muscle size did not seem to care about the order. So there is no rule that legs must come first, only that your priority should.',
    ],
  },
  {
    id: 'light',
    g: 'training',
    k: 'Good question',
    h: 'Can light weights build muscle?',
    s: 'Yes, with one catch',
    lift: 'lat_raise',
    by: 'research',
    src: ['load'],
    p: [
      'Yes. In 28 studies where people worked to their limit, light, moderate and heavy weights built similar amounts of muscle.',
      'Strength was different. Heavier weights won. That is why Heft keeps your main lifts fairly heavy and your small ones light.',
    ],
  },
  {
    id: 'same',
    g: 'training',
    k: 'Good question',
    h: 'Why the same lifts every week?',
    s: 'Boring is useful',
    lift: 'bb_row',
    by: 'coaching',
    p: [
      'Two reasons. You get better at a lift by practising it, and you can only see progress if you compare like with like.',
      'If you are bored, swap for a lift marked Same movement. You keep the practice and most of the comparison.',
    ],
  },
  {
    id: 'rate',
    g: 'rowing',
    k: 'On the erg',
    h: 'Slow strokes are not always easy',
    s: 'Rate and effort are different dials',
    lift: 'erg',
    by: 'coaching',
    p: [
      'Stroke rate is how often you row. It says nothing about how hard you push. Twenty strokes a minute can be a gentle paddle or very heavy work.',
      'When you want an easy row, ease the push as well as the rate. When you want to get stronger on the erg, a low rate with a firm push is a classic session.',
    ],
  },
  {
    id: 'warm',
    g: 'training',
    k: 'Good question',
    h: 'What is a warm-up set for?',
    s: 'Practice, not exercise',
    lift: 'bench',
    by: 'coaching',
    p: [
      'It is a rehearsal. A few lighter sets let you find your position and notice if something feels off while the weight is still small.',
      'Keep them short. If your warm-up tires you, it has become part of the workout.',
    ],
  },
  {
    id: 'eat',
    g: 'training',
    k: 'Beyond the gym',
    h: 'Can you eat too little to get fitter?',
    s: 'Fuel is part of training',
    lift: 'erg',
    by: 'research',
    src: ['reds', 'def'],
    p: [
      'Yes. Training hard on too little food for a long time can cost you endurance, power and health. An Olympic committee review describes it in men as well as women.',
      'If you want to lose weight, a small, slow deficit leaves room for training. Feeling flat for weeks, getting ill often or getting weaker are signs to eat more and, if it lasts, to talk to a doctor or dietitian.',
    ],
  },
  {
    id: 'eightsix',
    g: 'training',
    k: 'What would you do?',
    h: 'You planned 8, 8, 8. You got 8, 6, 5.',
    s: 'Pick what to check first',
    lift: 'db_bench',
    by: 'coaching',
    ask: [
      ['Drop the weight straight away', 'Maybe, but not yet. One session is not much to go on.'],
      [
        'Look at how long you rested',
        'A good first check. Short rests are the simplest reason for a drop like this, and the easiest to fix.',
      ],
      ['Add another set', 'That adds tiredness to a session that already ran out of steam.'],
    ],
    best: 1,
    p: [
      'A drop across sets is normal. A steep one usually has a dull cause: short rest, a first set taken too far, or a long day. Fix the dull things first.',
    ],
  },
  {
    id: 'spot',
    g: 'form',
    k: 'What would you do?',
    h: 'Which one is starting the row with the body?',
    s: 'Watch both, then choose',
    lift: 'bb_row',
    by: 'coaching',
    a: ['bb_row', 'Left'],
    b: ['bb_row_x', 'Right'],
    ask: [
      ['Left', 'Look again. The left figure holds the same lean all the way through.'],
      ['Right', 'Yes. The chest rises before the elbows do much, so the body is lifting the bar.'],
    ],
    best: 1,
    p: [
      'Film yourself from the side and look at your shoulders. If they rise and fall with every rep, take some weight off.',
    ],
    cue: 'Shoulders stay at one height.',
  },
  {
    id: 'pallof',
    g: 'training',
    k: 'Meet a movement',
    h: 'The press where nothing should happen',
    s: 'Pallof press',
    lift: 'pallof',
    by: 'coaching',
    see: 1,
    p: [
      'The cable pulls you sideways. You press your hands out in front and refuse to turn.',
      'It looks like a chest press, but the chest is hardly involved. The work is in the trunk, holding still.',
    ],
  },
  {
    id: 'carry',
    g: 'training',
    k: 'Meet a movement',
    h: 'Pick it up and walk',
    s: 'Farmer carry',
    lift: 'carry',
    by: 'coaching',
    see: 1,
    p: [
      'Two heavy dumbbells, a clear lane and good posture. That is the whole exercise.',
      'It trains grip, trunk and legs together, and you cannot rush it. Try it at the end of a session.',
    ],
  },
  {
    id: 'stepup',
    g: 'form',
    k: 'Meet a movement',
    h: 'Which leg does the step-up?',
    s: 'The one that should',
    lift: 'step_up',
    by: 'coaching',
    see: 1,
    p: [
      'The top one, in theory. In practice the foot on the floor loves to help. Watch for a spring off the toes just before you leave the ground.',
      'Use a lower step, put your whole foot on it, and come down slowly. If you land softly, the top leg did the work.',
    ],
    cue: 'Stand up through the top foot.',
  },
  {
    id: 'half',
    g: 'training',
    k: 'Good question',
    h: 'Is half an hour worth it?',
    s: 'What matters most',
    lift: 'goblet',
    by: 'research',
    src: ['acsm'],
    p: [
      'Yes. The authors of the 2026 guidelines put turning up regularly ahead of finding the perfect plan, and suggest working every main muscle group about twice a week.',
      'Two short sessions do that. Four lifts, two sets each, is a real workout.',
    ],
  },
];

/* finished sessions to browse. ex: lift and sets. Your own weights are used when you do them. */
export const WORKOUTS = [
  {
    id: 'half',
    t: 'The half-hour',
    s: 'A whole-body session with dumbbells and a bench.',
    type: 'whole',
    ex: [
      ['goblet', 2],
      ['db_rdl', 2],
      ['db_row', 2],
      ['db_bench', 2],
    ],
    why: 'A squat, a hinge, a pull and a press cover a lot of ground with very little kit. Two sets of each keep it short.',
  },
  {
    id: 'busy',
    t: 'When the racks are busy',
    s: 'Machines and cables, no waiting.',
    type: 'whole',
    ex: [
      ['leg_press', 2],
      ['cable_row', 2],
      ['chest_press', 2],
      ['leg_curl', 2],
    ],
    why: 'Everything is on the other side of the gym. The machines guide the path, so you can work steadily on your own.',
  },
  {
    id: 'drive',
    t: 'The leg drive',
    s: 'Lower body, heavy first.',
    type: 'legs',
    ex: [
      ['hex_squat', 3],
      ['rdl', 3],
      ['step_up', 2],
      ['calf_raise', 2],
    ],
    why: 'The heavy push comes first while you are fresh. The hinge balances it, and the step-up checks that both legs are pulling their weight.',
  },
  {
    id: 'back',
    t: 'Hips and back',
    s: 'Hinge, then pull from two directions.',
    type: 'back',
    ex: [
      ['rdl', 3],
      ['cable_row', 3],
      ['pulldown', 2],
      ['side_plank', 2],
    ],
    why: 'The back half of the stroke in gym form: hips open, then the pull. One row and one pulldown cover both directions.',
  },
  {
    id: 'between',
    t: 'Between rows',
    s: 'A lighter day beside hard erging.',
    type: 'whole',
    ex: [
      ['db_row', 2],
      ['db_press', 2],
      ['pallof', 2],
      ['deadbug', 2],
    ],
    why: 'Nothing here is heavy on the legs, so it should not spoil your next hard row.',
  },
  {
    id: 'again',
    t: 'Back after a break',
    s: 'Familiar moves, low volume.',
    type: 'whole',
    ex: [
      ['leg_press', 2],
      ['pulldown', 2],
      ['chest_press', 2],
      ['glute_bridge', 2],
    ],
    why: 'Two easy sets of simple lifts. The aim is to finish wanting more, and to be only a little sore tomorrow.',
  },
  {
    id: 'nokit',
    t: 'No kit at all',
    s: 'A hotel room or your living room.',
    type: 'core',
    ex: [
      ['bw_squat', 3],
      ['pushup', 3],
      ['glute_bridge', 3],
      ['side_plank', 2],
      ['bird_dog', 2],
    ],
    why: 'Bodyweight covers squatting, pushing and the trunk. There is no good pull here, so do your rows next time you are at the gym.',
  },
  {
    id: 'partner',
    t: 'Rack and a partner',
    s: 'Take turns on the big three.',
    type: 'whole',
    ex: [
      ['squat', 3],
      ['bench', 3],
      ['bb_row', 3],
      ['plank', 2],
    ],
    why: 'Someone to spot you is the best reason to squat and bench. Your partner lifting is your rest.',
  },
];

/* longer reads */
export const LESSONS = [
  {
    t: 'How to build a workout',
    s: 'A few choices that matter',
    src: ['order'],
    go: ['build', 'Build one now'],
    b: '<p>A good session is short and has a point. Decide what you most want to improve today and put it first. In studies, strength grew most in the lifts done first.</p><h2>A simple shape</h2><ol><li><b>Your priority lift,</b> while you are fresh.</li><li><b>Something for the other half.</b> If you squatted, add a hinge. If you pressed, add a pull.</li><li><b>One or two more</b> for areas this week has missed.</li><li><b>Trunk work,</b> usually last, so it is not tired when you lift heavy.</li></ol><h2>How much</h2><p>Four or five lifts of two or three sets is plenty for 45 minutes. If time is short, cut lifts before you cut rest.</p><h2>Think in weeks</h2><p>One session does not need everything. Legs, hips, pulling, pushing and trunk should each turn up somewhere in the week.</p>',
  },
  {
    t: 'Sets, reps and weight',
    s: 'What each number is for',
    src: ['acsm', 'load'],
    b: '<p>Heavier weights are best for strength. Muscle can be built with a wide range of weights. The zones below overlap, so treat them as a guide.</p><div class="week"><div><b>3–6</b><span>Heavy. Best suited to strength. Rest longer.</span></div><div><b>6–12</b><span>Moderate. Strength and muscle together. Most of your plan lives here.</span></div><div><b>12–20</b><span>Lighter, with more reps. Handy for small lifts. A long set can still be hard.</span></div></div><h2>How hard</h2><p>You do not need to reach your limit. Heft suggests stopping with one to three reps left. The exact number is our choice, not a finding.</p><h2>How many each week</h2><p>Higher weekly volume helps when muscle size is the goal, and about ten sets per muscle is a common suggestion. You can make progress with fewer.</p>',
  },
  {
    t: 'Cardio and strength in one week',
    s: 'Fit them together',
    src: ['conc', 'can'],
    week: 1,
    b: '<p>You can do both. A 2022 review of 43 studies found that adding cardio did not hold back strength or muscle size. Explosive power was the exception, mostly when both were done in the same session.</p>',
    b2: '<h2>Habits that help</h2><p class="s mute">Coaching advice, not findings from the review.</p><ul><li><b>Keep most cardio easy.</b> You should be able to talk in sentences.</li><li><b>One hard row a week</b> is a sensible start beside lifting.</li><li><b>Same day?</b> Do the one that matters most first.</li><li><b>Leave a day</b> between heavy legs and a test.</li></ul><p>Canadian guidelines for adults suggest 150 minutes of moderate to vigorous activity a week, and strength work at least twice.</p>',
  },
  {
    t: 'Strength for rowing',
    s: 'What the gym can and cannot do',
    src: ['thiele', 'lawton'],
    go: ['ergMove', 'Watch the stroke'],
    b: '<p>Rowers with stronger legs tend to have faster 2k times, and studies that gave rowers strength training found small gains in leg strength and rowing performance.</p><h2>Three different things</h2><ul><li><b>Strength</b> is how much force you can make.</li><li><b>Power</b> is how quickly you can make it.</li><li><b>Rowing</b> is making it again and again, in the right order.</li></ul><p>Your plan is mostly strength work, a base for the other two. No single lift has been shown to be the best route to boat speed.</p><h2>Rowing still comes first</h2><p>The gym raises what you could do. Time on the erg or water teaches you to use it.</p>',
  },
  {
    t: 'Getting stronger over months',
    s: 'How to keep progress coming',
    src: ['acsm'],
    b: '<p>Your body adapts to what you ask of it, so the ask has to grow a little at a time.</p><h2>The method</h2><p>Add reps until you reach the top of the range on every set. Then add a small step of weight and start the range again. This is a common way to train, and it is the one Heft uses.</p><h2>When it stalls</h2><p>One poor session means little. Sleep, food, a hard week or a different machine can all do it. If it keeps happening:</p><ol><li>Check your rest between sets, your sleep and your meals.</li><li>Repeat the weight.</li><li>Step back about 10% and build again.</li><li>Try a lift marked Same movement for a few weeks.</li></ol><p>Turning up beats a clever plan.</p>',
  },
  {
    t: 'Eating for training',
    s: 'And losing weight without losing ground',
    src: ['reds', 'def'],
    b: '<p>Training is work. Food is what you do it with, and what you recover with.</p><h2>Through the day</h2><ul><li><b>Eat regular meals</b> with some protein and some carbohydrate.</li><li><b>Arrive fuelled</b> for hard sessions, and eat afterwards.</li><li><b>Drink</b> enough to replace what you sweat.</li></ul><h2>If you want to lose weight</h2><p>Go slowly. In a review of trials, people who lifted while eating less still got stronger but built less muscle, and the authors advise against large daily deficits. Keep lifting, trim easy days before hard ones, and judge the trend over weeks.</p><h2>Signs you have gone too far</h2><p>Tired for weeks, getting weaker, ill often, sleeping badly. Eating too little for too long harms health and performance in men and women. Eat more, and see a doctor or sports dietitian if it does not lift.</p>',
  },
  {
    t: 'Warming up',
    s: 'Get warm, then rehearse',
    go: ['warm', 'Start a warm-up'],
    b: '<h2>1. Get warm</h2><p>A few minutes of easy rowing or cycling.</p><h2>2. Move the joints you will use</h2><p>Easy swings, hinges and squats. The button below runs you through it.</p><h2>3. Rehearse the first lift</h2><p>Do a few lighter sets, each heavier and shorter than the last. Heft suggests some for barbell lifts. Take more if you feel stiff or the weight is new, and fewer if you are ready.</p><p>There is no magic length. You are done when the working weight no longer feels like a surprise.</p>',
  },
  {
    t: 'If a knee complains',
    s: 'What to do in the moment',
    by: 'coaching',
    b: '<h2>During a lift</h2><ol><li><b>Stop the set.</b></li><li><b>Check the setup.</b> Seat, box, foot position, weight.</li><li><b>Try something comfortable</b> that you already know, or leave it for today.</li></ol><p>Do not push through sharp or worsening pain. There is no order of fixes that suits every knee, so go by how it feels.</p><h2>Coming back to it</h2><p>Start light and see how it feels that evening and the next day. Heft will remind you that you flagged it.</p><h2>Get it looked at</h2><p>See a doctor or physiotherapist if it keeps coming back. Do not wait if the knee locks, gives way, swells badly or cannot take your weight.</p>',
  },
  {
    t: 'How Heft decides',
    s: 'The rules behind your targets',
    by: 'heft',
    b: '<p>These are choices made for this app. They are sensible, but nobody has proved they are the best ones. You can always change the weight.</p><ul><li><b>Hit the top of the range on every set,</b> with at least one rep left if you said so, and the weight goes up one step.</li><li><b>In the range,</b> you are asked for one more rep.</li><li><b>Short twice running,</b> and it suggests about 10% less.</li><li><b>Three weeks away,</b> and it suggests about 10% less.</li><li><b>A knee you flagged</b> holds the weight and reminds you to check.</li><li><b>Reps left</b> is only used when you enter it.</li></ul><p>Main and helping muscles are what each lift is known for. Nothing is measured on you.</p>',
  },
  {
    t: 'Rest and sleep',
    s: 'Where the gains happen',
    src: ['can'],
    b: '<p>Training is the request. Recovery is when your body answers it.</p><ul><li><b>Sleep.</b> Canadian guidelines suggest seven to nine hours for adults up to 64, with regular bed and wake times.</li><li><b>Leave a day</b> between sessions that work the same area hard.</li><li><b>Walk on rest days.</b> Easy movement is welcome.</li><li><b>Take a lighter week when you need one.</b> Many people plan them in. There is no fixed timetable.</li></ul>',
  },
];

/* cards made from your own log. They describe what was recorded and never guess at the cause. */
export function logCards(S, L, wt) {
  const out = [],
    DAY = 864e5,
    mine = S.log.filter((s) => s.who.includes('me')).sort((a, b) => b.t - a.t);
  const last = mine
    .slice(0, 3)
    .flatMap((s) => s.ex)
    .find((x) => {
      const q = x.sets.me || [];
      return q.length >= 3 && !L[x.id].u && q.every((v) => v.w === q[0].w) && q[0].r - q.at(-1).r >= 3;
    });
  if (last) {
    const q = last.sets.me;
    out.push({
      id: 'log-drop',
      g: 'log',
      k: 'From your log',
      h: `${q.map((v) => v.r).join(', ')}. What happened?`,
      s: 'Your ' + L[last.id].n.toLowerCase(),
      lift: last.id,
      by: 'log',
      p: [
        `That was your last ${L[last.id].n.toLowerCase()}${q[0].w ? ' at ' + wt(q[0].w) + ' ' + S.unit : ''}. Reps usually fall a little from set to set, and these fell more.`,
        'The log cannot say why. How long did you rest? How many did you have left after the first set?',
      ],
      cue: 'Save something on the first set.',
    });
  }
  const recent = mine
    .filter((s) => Date.now() - s.t < 21 * DAY)
    .flatMap((s) => s.ex)
    .flatMap((x) => (x.sets.me || []).filter((v) => v.e != null).map((v) => ({ id: x.id, e: v.e })));
  const zero = recent.filter((v) => v.e === 0);
  if (recent.length >= 6 && zero.length / recent.length > 0.4)
    out.push({
      id: 'log-zero',
      g: 'log',
      k: 'From your log',
      h: `${zero.length} of ${recent.length} sets with nothing left`,
      s: 'The last three weeks',
      lift: zero[0].id,
      by: 'log',
      p: [
        `You marked ${zero.length} of your last ${recent.length} rated sets as all out.`,
        'You can get stronger without that. Try stopping one rep sooner this week and see whether your later sets hold up better.',
      ],
      cue: 'Stop with one or two left.',
    });
  if (mine.length >= 4) {
    const area = {
      legs: 'squats or leg presses',
      hinge: 'hinges',
      pull: 'pulls',
      push: 'presses',
      trunk: 'trunk work',
    };
    for (const a in area) {
      const t = mine.find((s) => s.ex.some((x) => L[x.id].a === a && x.sets.me?.length))?.t;
      const days = t ? Math.floor((Date.now() - t) / DAY) : null;
      if (days >= 14 && Date.now() - mine[0].t < 10 * DAY) {
        out.push({
          id: 'log-gap-' + a,
          g: 'log',
          k: 'From your log',
          h: `${days} days since any ${area[a]}`,
          s: 'A gap in the record',
          lift: Object.keys(L).find((i) => L[i].a === a),
          by: 'log',
          p: [
            `You have trained since then, but none of it was ${area[a]}.`,
            'That may be on purpose. If not, one set of lifts in your next session closes the gap.',
          ],
        });
        break;
      }
    }
  }
  return out;
}
