import { say, longDate, effort } from './log.js';

/* Everything Learn teaches, apart from the lifts themselves (js/lifts.js).
   by says what kind of statement a card makes: research (a cited study), coaching (a usual way of teaching it),
   heft (a rule this app chose) or log (something you recorded). Keep that honest: a coaching habit is not a finding. */
export const BY = {
  research: 'Based on published research',
  coaching: 'Coaching advice',
  heft: 'One of Heft’s own rules',
  log: 'Based on what you have logged',
};

export const SRC = {
  acsm: [
    'American College of Sports Medicine guidelines for healthy adults, 2026',
    'https://acsm.org/resistance-training-guidelines-update-2026/',
  ],
  order: ['Nunes and colleagues, 2021, a review of 11 studies', 'https://pubmed.ncbi.nlm.nih.gov/32077380/'],
  load: ['Lopez and colleagues, 2021, a review of 28 studies', 'https://pubmed.ncbi.nlm.nih.gov/33433148/'],
  conc: ['Schumann and colleagues, 2022, a review of 43 studies', 'https://pubmed.ncbi.nlm.nih.gov/34757594/'],
  left: ['Halperin and colleagues, 2022, a review of prediction studies', 'https://pubmed.ncbi.nlm.nih.gov/34542869/'],
  reps: [
    'Nuzzo and colleagues, 2024, on how many reps people can do',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC10933212/',
  ],
  thiele: [
    'Thiele and colleagues, 2020, a review of strength training in rowers',
    'https://pubmed.ncbi.nlm.nih.gov/32216524/',
  ],
  lawton: ['Lawton and colleagues, 2011, a review of strength in rowers', 'https://pubmed.ncbi.nlm.nih.gov/21510717/'],
  hex: ['Swinton and colleagues, 2011, a study of 19 powerlifters', 'https://pubmed.ncbi.nlm.nih.gov/21659894/'],
  restreview: [
    'A review of how resistance training variables are chosen, 2022',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC9458289/',
  ],
  rate: ['Concept2 on stroke rate', 'https://www.concept2.com/blog/rowing-stroke-rate-explained'],
  damper: ['Concept2 on damper setting and drag factor', 'https://www.concept2.com/training/articles/damper-setting'],
  stroke: ['Concept2 on rowing technique', 'https://www.concept2.com/technique'],
  def: ['Murphy and Koehler, 2022, a review of lifting while eating less', 'https://pubmed.ncbi.nlm.nih.gov/34623696/'],
  reds: ['International Olympic Committee consensus statement, 2023', 'https://bjsm.bmj.com/content/57/17/1073'],
  can: ['Canadian 24-Hour Movement Guidelines, adults', 'https://csepguidelines.ca/adults-18-64/'],
};

/* g: where a card is filed (form, training, rowing). k: a small label. h: the headline. s: one line for lists. lift: the lift it is about.
   Comparisons have a and b: a lift or a slip from js/figure.js, a caption, and the joint to ring. at: where in the rep they differ most. cue is what Remember this saves. */
export const CARDS = [
  {
    id: 'rdl',
    g: 'form',
    k: 'Check your technique',
    h: 'Is your Romanian deadlift turning into a squat?',
    s: 'How to tell a hinge from a squat',
    lift: 'rdl',
    by: 'coaching',
    a: ['rdl_x', 'Knees bending', 'knR'],
    b: ['rdl', 'Hips moving back'],
    p: [
      'A Romanian deadlift is meant to train the muscles that straighten your hips: the hamstrings and the glutes. To do that, the movement has to happen at the hips. You push them backwards, your upper body tips forward to balance, and your knees stay slightly bent but almost still.',
      'If your knees keep bending as the bar goes down, your hips sink instead of travelling back. The thighs take over much of the work, and the bar has to swing forward to get around your knees, which makes it harder to control. It is an easy habit to fall into, because bending the knees feels like the natural way to reach something low.',
    ],
    try: 'Stand about a foot in front of a wall, facing away from it, and push your hips back until they touch the wall. Then shuffle forward a little and do it again. That backward reach is the movement you are looking for.',
    cue: 'Push your hips back and keep the bar close to your legs.',
  },
  {
    id: 'deadlift',
    g: 'form',
    k: 'Check your technique',
    h: 'Do your hips rise before the bar does?',
    s: 'What should leave the floor together',
    lift: 'deadlift',
    by: 'coaching',
    at: 0.45,
    a: ['deadlift_x', 'Hips rise first', 'pel'],
    b: ['deadlift', 'Hips and chest together'],
    p: [
      'When you lift a bar from the floor, your legs and your back share the job. Your legs push the floor away while your back holds its position, so your hips and shoulders rise at the same rate.',
      'If your hips shoot up first, your legs straighten without lifting very much. By the time the bar leaves the floor, your back is nearly horizontal and has to do most of what remains.',
      'If you row, you have met this problem before. A rower who shoots the slide pushes the seat away without moving the handle, and the legs are spent before the boat has felt them.',
    ],
    try: 'Before you lift, pull up gently on the bar until you feel it resist and your arms are straight. Then think about pushing the floor away, and let your chest rise at the same speed as your hips.',
    cue: 'Let your chest and hips rise at the same speed.',
  },
  {
    id: 'row',
    g: 'form',
    k: 'Check your technique',
    h: 'Are your back muscles doing the row, or is momentum?',
    s: 'What happens when the upper body swings',
    lift: 'bb_row',
    by: 'coaching',
    a: ['bb_row_x', 'Swinging upright', 'neck'],
    b: ['bb_row', 'Holding still'],
    p: [
      'In a barbell row, you lean forward, hold that position and pull the bar towards your lower ribs. The lean matters, because it lines up the pull with the muscles of your upper back.',
      'If you stand up a little with every repetition, you throw the bar upwards and your arms only have to catch up with it. The weight still moves, but your back does less of the work than the number on the bar suggests.',
      'A small amount of movement on the last hard repetition is normal. If you need a swing on every repetition, the weight is probably too heavy for the exercise you meant to do.',
    ],
    try: 'Lean forward into your starting position and hold it for a full second before you pull. If you cannot hold it comfortably, take some weight off the bar.',
    cue: 'Keep your upper body still and pull with your elbows.',
  },
  {
    id: 'arms',
    g: 'rowing',
    k: 'The rowing stroke',
    h: 'Are your arms starting before your legs?',
    s: 'Why the order of the stroke matters',
    lift: 'erg',
    by: 'coaching',
    src: ['stroke'],
    at: 0.3,
    a: ['erg_x', 'Arms bend early', 'elR'],
    b: ['erg', 'Arms stay long'],
    p: [
      'At the start of the drive, your legs are the strongest thing you have. Your arms connect the handle to the rest of your body, and while the legs push, they work best as straight, relaxed links in that chain.',
      'If you bend your elbows straight away, your arms try to move a load that your legs should be moving. They tire quickly, and some of the length of your stroke disappears before your legs have finished their part.',
      'The stroke does not happen in separate, mechanical stages. As your legs approach straight, your upper body begins to swing back, and the arms finish the movement. Each part blends into the next.',
    ],
    try: 'Row for a minute using only your legs, with your arms straight and your body leaning slightly forward. Notice how much of the work they can do. Then add the body swing, and finally the arms.',
    cue: 'Keep your arms long while your legs push.',
  },
  {
    id: 'pushup',
    g: 'form',
    k: 'Check your technique',
    h: 'What are your hips doing during a push-up?',
    s: 'Why a push-up is also a plank',
    lift: 'pushup',
    by: 'coaching',
    a: ['pushup_x', 'Hips sagging', 'pel'],
    b: ['pushup', 'Body in one line'],
    p: [
      'We usually think of the push-up as an exercise for the chest and arms. It is also an exercise for the trunk, because your middle has to hold your body in a straight line while your arms move it up and down.',
      'When the trunk tires, the hips sag towards the floor. Your chest then has less distance to travel, so the repetition feels easier, but both the arms and the trunk are doing less than you intended.',
    ],
    try: 'Place your hands on a bench, which makes the exercise lighter. Tighten your glutes and lower your chest and hips together. When you can do your full set that way, move to a lower surface.',
    cue: 'Move your chest and hips together, as one piece.',
  },
  {
    id: 'plank',
    g: 'form',
    k: 'Check your technique',
    h: 'When does a plank stop being useful?',
    s: 'Why a longer hold is not always better',
    lift: 'plank',
    by: 'coaching',
    a: ['plank_x', 'Hips sagging', 'pel'],
    b: ['plank', 'Hips level'],
    p: [
      'The purpose of a plank is to teach the muscles around your middle to hold your spine steady. As long as your hips stay level with your shoulders, those muscles are doing their job.',
      'Once your hips sink, you tend to hang from your lower back instead. You can stay there for quite a while, and the clock will keep counting, but you are no longer training what you set out to train.',
      'For that reason, how well you hold the position tells you more than how long you hold it.',
    ],
    try: 'Hold for 20 seconds with your hips level, rest, and repeat twice more. End each hold when you feel your hips begin to drop, even if there is time left.',
    cue: 'End the hold when your hips begin to drop.',
  },
  {
    id: 'press',
    g: 'form',
    k: 'Check your technique',
    h: 'Are you leaning back to finish your shoulder press?',
    s: 'How a lean changes the exercise',
    lift: 'db_press',
    by: 'coaching',
    az: 18,
    a: ['db_press_x', 'Leaning back', 'neck'],
    b: ['db_press', 'Sitting tall'],
    p: [
      'The angle of your body decides which muscles do the pressing. When you sit upright and press overhead, your shoulders do most of the work. When you lean back, the press begins to resemble a bench press, and your chest helps much more.',
      'That is why leaning feels stronger. You have not found extra strength in your shoulders. You have switched to a different exercise halfway through the set.',
    ],
    try: 'Keep your back against the pad and your ribs down, as if you were about to cough. If you still need to lean, choose a lighter pair of dumbbells.',
    cue: 'Keep your ribs down and stay upright as you press.',
  },
  {
    id: 'hinge',
    g: 'training',
    k: 'Compare two movements',
    h: 'What is the difference between a squat and a hinge?',
    s: 'Two ways to bend, and what each one trains',
    lift: 'squat',
    by: 'coaching',
    a: ['bw_squat', 'Squat'],
    b: ['rdl', 'Hinge'],
    p: [
      'Most exercises for the lower body belong to one of two families, and it is worth learning to recognize them, because they train different muscles.',
      'In a squat, your knees and hips bend together and you lower yourself between your feet, much as you would sit down on a low stool. This asks a lot of the quadriceps, the large muscles at the front of your thighs.',
      'In a hinge, your hips travel backwards and your upper body tips forward, while your knees stay almost still. Imagine closing a car door with your hips when your hands are full. This asks more of the hamstrings, at the back of your thighs, and of your glutes.',
      'A week that includes both will train your legs more completely than a week that repeats one of them.',
    ],
  },
  {
    id: 'legpress',
    g: 'training',
    k: 'Compare two movements',
    h: 'Should you squat or use the leg press?',
    s: 'What each one asks of you',
    lift: 'leg_press',
    by: 'coaching',
    a: ['squat', 'Squat'],
    b: ['leg_press', 'Leg press'],
    p: [
      'Both exercises train you to push hard with your legs, and either can make them stronger. The difference lies in everything else you have to do at the same time.',
      'In a squat, you also balance the bar, control how far you lean and hold your trunk firm. That makes it a fuller exercise, and a harder one to learn. The leg press supports your back and guides the weight along a fixed path, so you can concentrate on pushing.',
      'Neither is the better exercise in every situation. A squat is a good choice when you have time to practise it and somewhere safe to do it. The leg press is a good choice when you are tired, training alone or still building confidence.',
    ],
  },
  {
    id: 'pulls',
    g: 'training',
    k: 'Compare two movements',
    h: 'Do you need both rows and pulldowns?',
    s: 'Why the direction of a pull matters',
    lift: 'pulldown',
    by: 'coaching',
    a: ['pulldown', 'Pulldown'],
    b: ['cable_row', 'Row'],
    p: [
      'Rows and pulldowns use many of the same muscles, including the lats, the broad muscles that run down the sides of your back. They use them in different positions.',
      'A pulldown brings your upper arms down from overhead. A row brings them back from in front of you, which also asks more of the muscles between your shoulder blades.',
      'One is not a harder version of the other. If you have room for only one pull in a session, choose either. Over the course of a week, it makes sense to include both.',
    ],
  },
  {
    id: 'boxsquat',
    g: 'training',
    k: 'Compare two movements',
    h: 'Do your shins have to stay upright when you squat?',
    s: 'Two good squats that look quite different',
    lift: 'box_squat',
    by: 'coaching',
    a: ['box_squat', 'Box squat'],
    b: ['squat', 'Free squat'],
    p: [
      'You may have been told never to let your knees move past your toes. For most people that is not a useful test, because good squats come in several shapes. The length of your legs, the width of your stance and the kind of squat you choose all affect how it looks.',
      'When you sit back to a box, your shins stay fairly upright and your hips do more of the work. When your knees travel forward, the front of your thighs takes a larger share. You are choosing where to place the effort, and both choices are reasonable.',
      'What matters more is whether you can control the movement from top to bottom, and whether it feels comfortable while you do it.',
    ],
  },

  {
    id: 'rest',
    g: 'training',
    k: 'A question about training',
    h: 'Why should you rest for three minutes between sets?',
    s: 'What your muscles do while you wait',
    lift: 'squat',
    by: 'coaching',
    src: ['restreview'],
    p: [
      'It can feel strange to stand beside a loaded bar doing nothing. If you came to the gym to work, three minutes of waiting seems like a poor use of time.',
      'A demanding set can make it harder to repeat the same effort straight away. Rest gives you time to recover, so that you can do the next set with a similar weight and a similar number of repetitions.',
      'How long that takes depends on the exercise, the set and the person. Coaches usually allow longer rests after heavy lifts that use a lot of muscle, and shorter ones after smaller exercises.',
      'The exact times in Heft are our own choice. Heft allows three minutes for this exercise. Adjust the timer if you need to.',
    ],
    cue: 'Rest until you feel ready to repeat the last set.',
  },
  {
    id: 'failure',
    g: 'training',
    k: 'A question about training',
    h: 'Do you have to push every set to your limit?',
    s: 'Why stopping early still makes you stronger',
    lift: 'bench',
    by: 'research',
    src: ['acsm'],
    p: [
      'There is a popular idea that the last repetition, the one you barely finish or do not finish at all, is the only one that counts. The research does not support it.',
      'In 2026, the American College of Sports Medicine reviewed the evidence on strength training in healthy adults. It found that continuing until you cannot complete another repetition did not consistently lead to better results than stopping a little earlier.',
      'Stopping earlier has practical advantages too. Your technique holds together, you recover sooner, and you have more left for your next set and your next session. The set should still be challenging. You should finish knowing that you could have done perhaps one, two or three more.',
    ],
  },
  {
    id: 'guess',
    g: 'training',
    k: 'A question about training',
    h: 'How well can you judge how many reps you had left?',
    s: 'What happened when researchers checked',
    lift: 'leg_press',
    by: 'research',
    src: ['left'],
    p: [
      'After each set, Heft asks how many more repetitions you could have done. It is a useful question, but you can only answer it with an estimate, so it is worth knowing how good those estimates tend to be.',
      'Researchers have tested this by asking people to predict how many repetitions they could complete and then having them continue until they had to stop. People underestimated by about one rep on average. Individual estimates varied.',
      'The predictions were better when people were closer to their limit. Experienced lifters were not clearly better at it than beginners.',
      'An average cannot tell you how far out any one of your own answers is, so there is no need to correct for it. Record your own best estimate.',
    ],
  },
  {
    id: 'faster',
    g: 'rowing',
    k: 'The gym and the boat',
    h: 'Will getting stronger make you a faster rower?',
    s: 'What the studies on rowers have found',
    lift: 'leg_press',
    by: 'research',
    src: ['thiele', 'lawton'],
    p: [
      'Rowers with stronger legs tend to record faster 2,000 metre times. That is encouraging, but it does not prove that the strength caused the speed. Perhaps people who train more simply become better at both.',
      'A more convincing test is to give rowers strength training and see what happens to their rowing. When researchers combined studies of that kind, they found small improvements in leg strength and in rowing performance. The rowing result was only just clear of chance, so it is likely rather than certain.',
      'This makes sense when you consider what a race demands. Strength affects how hard you can push on a single stroke. A 2,000 metre race asks you to do that around two hundred times, with good timing and sensible pacing. The gym can raise the ceiling, but rowing is still what teaches you to reach it.',
    ],
  },
  {
    id: 'max',
    g: 'training',
    k: 'Reading your results',
    h: 'What does your estimated maximum tell you?',
    s: 'How Heft calculates a weight you have never lifted',
    lift: 'rdl',
    by: 'heft',
    src: ['reps'],
    p: [
      'The number in your Progress chart is an estimate of the heaviest weight you could lift once. You have not lifted it, and you do not need to.',
      'Heft calculates it from sets you have logged. It takes the weight and adds one thirtieth for every repetition, so ten repetitions with 90 lb suggests a maximum of about 120 lb. This is known as the Epley formula. In Progress, you can see which set each estimate came from.',
      'Compare the same exercise at a similar effort. Stopping earlier can lower the estimate even if your strength hasn’t changed. Be careful about comparing one exercise with another too, because people can do many more repetitions close to their maximum on some lifts than on others.',
    ],
  },
  {
    id: 'damper',
    g: 'rowing',
    k: 'On the rowing machine',
    h: 'Does a higher damper setting mean a harder workout?',
    s: 'What the lever on the flywheel really changes',
    lift: 'erg',
    by: 'coaching',
    src: ['damper'],
    p: [
      'The damper is the lever on the side of the flywheel, usually numbered from 1 to 10. It is easy to assume that it works like the weight on a barbell and that a stronger person should choose a higher number.',
      'In fact, it controls how much air reaches the flywheel, and it behaves more like the gears on a bicycle. A high setting feels heavy and slow at the start of each stroke. A low setting feels light and quick. You can work very hard, or very gently, on any of them, because the effort comes from how hard you push.',
      'Concept2, which makes most of these machines, suggests starting somewhere between 3 and 5.',
      'Two machines set to the same number can feel quite different, depending on their age and how much dust they have collected. To compare them, look for the drag factor in the monitor’s menu. It measures how quickly the flywheel is slowing down.',
    ],
  },
  {
    id: 'bar',
    g: 'training',
    k: 'Worth checking',
    h: 'How much does your hex bar weigh?',
    s: 'Why the same plates can add up differently',
    lift: 'hex_squat',
    by: 'heft',
    go: ['sheet', 'hex', 'Set your hex bar weight'],
    p: [
      'When you add up the weight you are lifting, the bar counts too. A standard Olympic barbell weighs 45 lb, or 20 kg, almost everywhere. Hex bars are much less consistent, and two that look alike can differ by a surprising amount.',
      'Heft begins by assuming that yours weighs 55 lb. If that is wrong, the drawing of which plates to load will be wrong as well.',
      'Look for a number stamped or printed on the bar, or ask a member of staff. You only need to find out once.',
    ],
  },
  {
    id: 'hexload',
    g: 'training',
    k: 'A question about training',
    h: 'Is a hex bar easier on your body than a straight bar?',
    s: 'How it moves the effort from one place to another',
    lift: 'hex_squat',
    by: 'research',
    src: ['hex'],
    p: [
      'A hex bar lets you stand inside the weight, with your hands at your sides. Because the load sits closer to your centre, you can stay more upright, and many people find it more comfortable than a straight bar.',
      'Comfortable does not mean that the work has disappeared. In one study, 19 powerlifters deadlifted with both kinds of bar. The hex bar placed less demand on the lower back and hips, and more on the knees. They could also lift more weight with it.',
      'It is an excellent exercise, especially if a straight bar bothers your back. If your knees are the part of you that needs looking after, increase the weight gradually and pay attention to how they respond.',
    ],
  },
  {
    id: 'both',
    g: 'training',
    k: 'A question about training',
    h: 'Will cardio undo your strength training?',
    s: 'Good news for people who row and lift',
    lift: 'erg',
    by: 'research',
    src: ['conc'],
    p: [
      'Lifters have worried for decades that endurance training interferes with getting stronger. If you want to row well and lift well, it would be an awkward problem to have.',
      'A review published in 2022 brought together 43 studies that compared people who only lifted with people who did both. Across those studies, researchers found no clear difference in gains in maximum strength or muscle size.',
      'Explosive strength, the ability to produce force very quickly, improved a little less, especially when both types of training took place in one session.',
      'So there is no need to choose between them. If you are working on sprints, starts or jumps, it may be worth giving that work a session of its own.',
    ],
  },
  {
    id: 'order',
    g: 'training',
    k: 'A question about training',
    h: 'Which exercise should you do first?',
    s: 'Why the beginning of a session is valuable',
    lift: 'deadlift',
    by: 'research',
    src: ['order'],
    p: [
      'You arrive at the gym with a limited supply of energy and concentration, and you spend some of it on every exercise. Whatever you do first gets the best of you.',
      'Researchers have looked at whether this matters in the long run. Across 11 studies, people gained the most strength in the exercises they did at the beginning of their sessions. The order made no clear difference to how much muscle they built.',
      'So there is no rule that legs must come first, or that large muscles must come before small ones. A better approach is to decide what you most want to improve and to begin with that.',
    ],
  },
  {
    id: 'light',
    g: 'training',
    k: 'A question about training',
    h: 'Can you build muscle with light weights?',
    s: 'How strength and muscle size respond differently',
    lift: 'lat_raise',
    by: 'research',
    src: ['load'],
    p: [
      'You can, provided that you work hard enough. A review of 28 studies compared training with light, moderate and heavy weights. When people continued each set until they could not do another repetition, all three built similar amounts of muscle.',
      'Strength was a different matter. People who used moderate or heavy weights became stronger than people who used light ones. Lifting something heavy is partly a skill, and you become better at it by practising it.',
      'That is why Heft keeps your main lifts fairly heavy. For small exercises such as the lateral raise, where a heavy weight is awkward to control, lighter weights and more repetitions work perfectly well.',
    ],
  },
  {
    id: 'same',
    g: 'training',
    k: 'A question about training',
    h: 'Why repeat the same exercises every week?',
    s: 'What you gain from staying with a lift',
    lift: 'bb_row',
    by: 'coaching',
    p: [
      'A new workout every week sounds more interesting, and there is nothing harmful about it. It does make two things more difficult.',
      'The first is learning. A barbell row is a skill, and in the early weeks much of your improvement comes from getting better at the movement itself. If you change the exercise each time, you keep starting again.',
      'The second is knowing whether you are improving. If you did rows last week and rows this week, you can compare them. If you did rows last week and pull-ups this week, you cannot.',
      'If you become bored, you do not have to choose between variety and progress. Look in Swap for an exercise listed as the same movement. You will keep most of what you have learned while doing something that feels new.',
    ],
  },
  {
    id: 'rate',
    g: 'rowing',
    k: 'On the rowing machine',
    h: 'Is a slow stroke rate always easy?',
    s: 'The difference between how often and how hard',
    lift: 'erg',
    by: 'coaching',
    src: ['rate'],
    p: [
      'Your stroke rate is the number of strokes you take each minute. Because a higher number looks busier, it is natural to think of 20 strokes a minute as gentle and 30 as hard.',
      'Stroke rate tells you how often you take a stroke. It doesn’t tell you how hard you push. Twenty light strokes a minute can be a relaxing way to warm up. Twenty strokes with a powerful leg drive can be among the most demanding work you do on the machine.',
      'It helps to think of rate and pressure as two separate controls. You can raise or lower either one while the other stays the same.',
    ],
  },
  {
    id: 'warm',
    g: 'training',
    k: 'A question about training',
    h: 'What are warm-up sets for?',
    s: 'Why you begin with less than you can lift',
    lift: 'bench',
    by: 'coaching',
    p: [
      'A warm-up set is a rehearsal. You do the same movement you are about to train, with a weight light enough that you can pay attention to how you are doing it.',
      'It gives you a chance to find your position, settle into the movement and notice anything that feels stiff or uncomfortable while there is little at stake. By the time you reach your working weight, it should feel like the next step rather than a sudden jump.',
      'Warm-up sets should not tire you. Use fewer repetitions as the weight increases, and move on when you feel ready.',
    ],
  },
  {
    id: 'eat',
    g: 'training',
    k: 'Outside the gym',
    h: 'Can eating too little hold back your training?',
    s: 'Why food is part of getting fitter',
    lift: 'erg',
    by: 'research',
    src: ['reds', 'def'],
    p: [
      'It can, and it happens to people with excellent intentions. You decide to get fitter and lose weight at the same time, so you train more and eat less. For a while, both seem to be working.',
      'Your body needs energy for training, and it also needs energy for everything else it does, including repairing itself. If there is not enough for both, something has to give. A panel convened by the International Olympic Committee has described how a long period of eating too little for the training you do can reduce endurance and power and can affect your health. It happens to men as well as women.',
      'If you want to lose weight, lose it slowly enough that you can still train well. Your weight alone cannot tell you whether you are eating enough. Feeling worn out for weeks can have many causes, and food is only one of them. If it goes on, speak with a doctor.',
    ],
  },
  {
    id: 'eightsix',
    g: 'training',
    k: 'What would you do?',
    h: 'You planned three sets of eight, and managed 8, 6 and 5. What would you look at first?',
    s: 'A problem to think through',
    lift: 'db_bench',
    by: 'coaching',
    ask: [
      [
        'Use a lighter weight straight away',
        'That may turn out to be the answer, but one session does not tell you very much. There is something simpler to check first.',
      ],
      [
        'Check how long you rested',
        'This is a good place to start. Short rests are one of the most common reasons for a drop like this, and they are the easiest to change.',
      ],
      [
        'Add another set to make up for it',
        'It is tempting, but you were already running out of energy. A fourth set would probably be weaker still.',
      ],
    ],
    best: 1,
    p: [
      'It is normal to lose a repetition or two as you go from one set to the next. A larger drop usually has an ordinary explanation. Perhaps you rested for less time than you thought, pushed the first set too close to your limit or came to the gym after a long day.',
      'Try the simple changes first. Rest a little longer next time and see whether the later sets improve. If the same thing happens two or three times in a row, it is reasonable to reduce the weight.',
    ],
  },
  {
    id: 'spot',
    g: 'form',
    k: 'What do you notice?',
    h: 'Which of these two is using the body to start the row?',
    s: 'Practise spotting it in someone else',
    lift: 'bb_row',
    by: 'coaching',
    a: ['bb_row', 'Left'],
    b: ['bb_row_x', 'Right'],
    ask: [
      [
        'The one on the left',
        'Take another look at the shoulders. On the left, they stay at the same height for the whole repetition.',
      ],
      [
        'The one on the right',
        'That is right. The shoulders rise as the bar comes up, so the hips and back are helping to throw it.',
      ],
    ],
    best: 1,
    p: [
      'It is much easier to see this in someone else than to feel it in yourself. When you are concentrating on a heavy bar, a small swing can go unnoticed.',
      'If you would like to check your own row, prop up your phone and film a set from the side. Watch your shoulders rather than the bar. If they rise and fall with every repetition, try a lighter weight.',
    ],
    cue: 'Keep your shoulders at the same height throughout.',
  },
  {
    id: 'pallof',
    g: 'training',
    k: 'Get to know a movement',
    h: 'Why would you do an exercise where nothing seems to happen?',
    s: 'The Pallof press',
    lift: 'pallof',
    by: 'coaching',
    see: 1,
    p: [
      'From across the gym, the Pallof press looks like a chest press done with far too little weight. You stand side-on to a cable machine, hold the handle at your chest, press it straight out and bring it back.',
      'The interesting part is what you cannot see. The cable is trying to turn you towards the machine, and the further you reach, the harder it pulls. The muscles around your middle have to work to keep you facing forward.',
      'Much of what your trunk does in daily life, and in a boat, is to stay still while your arms and legs move. This exercise lets you practise exactly that.',
    ],
  },
  {
    id: 'carry',
    g: 'training',
    k: 'Get to know a movement',
    h: 'Can picking something up and walking be a real exercise?',
    s: 'The farmer carry',
    lift: 'carry',
    by: 'coaching',
    see: 1,
    p: [
      'It can, and it may be the easiest one in the gym to learn. You pick up a heavy dumbbell in each hand, stand up straight and walk.',
      'Your hands have to hold on, your shoulders have to stay steady, and your trunk has to keep you upright while your legs move. None of this is complicated, but after half a minute with a challenging weight you will feel how much of you is involved.',
      'It works well at the end of a session, when you still have some energy but not enough concentration for anything technical.',
    ],
  },
  {
    id: 'stepup',
    g: 'form',
    k: 'Get to know a movement',
    h: 'Which leg is really doing the work in a step-up?',
    s: 'How the back foot can take over',
    lift: 'step_up',
    by: 'coaching',
    see: 1,
    p: [
      'The leg on the step is the one you are trying to train. The foot on the floor, however, is in a very good position to help, and it usually does.',
      'Watch what happens just before your back foot leaves the ground. If you bounce off your toes, you have given yourself a push, and the working leg has less to do.',
      'A lower step makes this easier to control. Place your whole foot on it, lean forward slightly and stand up using that leg. Then lower yourself slowly. If your back foot lands quietly, your front leg was in charge.',
    ],
    cue: 'Stand up using the leg that is on the step.',
  },
  {
    id: 'half',
    g: 'training',
    k: 'A question about training',
    h: 'Is a half-hour workout worth doing?',
    s: 'What matters most when time is short',
    lift: 'goblet',
    by: 'research',
    src: ['acsm'],
    p: [
      'Very much so. It is easy to skip a session because there is not enough time to do it properly. The evidence suggests that this is the wrong way to think about it.',
      'When the American College of Sports Medicine updated its strength training guidelines in 2026, the authors emphasized that training regularly matters far more than finding the perfect programme. They suggest working all of your major muscle groups at least twice a week.',
      'Four exercises that cover your legs, hips, back and chest, with two sets of each, will fit into half an hour. Do that twice in a week and you will have covered most of what they recommend.',
    ],
  },
];

/* finished sessions to browse. ex: lift and sets. Your own weights are used when you do them. */
export const WORKOUTS = [
  {
    id: 'half',
    t: 'The half-hour',
    s: 'A complete session with one pair of dumbbells and a bench.',
    type: 'whole',
    ex: [
      ['goblet', 2],
      ['db_rdl', 2],
      ['db_row', 2],
      ['db_bench', 2],
    ],
    why: 'These four exercises cover the main things your body does: squatting, bending at the hips, pulling and pressing. Because each one trains a different area, you will not be held back by the one before it. Two sets of each will give you a worthwhile session without taking up your evening.',
  },
  {
    id: 'busy',
    t: 'When the racks are busy',
    s: 'Machines and cables, for the days when everyone else is squatting.',
    type: 'whole',
    ex: [
      ['leg_press', 2],
      ['cable_row', 2],
      ['chest_press', 2],
      ['leg_curl', 2],
    ],
    why: 'You can train your whole body without going near a barbell. The machines guide the weight along a fixed path, so there is less to balance and it is easy to train on your own. Take a moment to adjust each seat before you start.',
  },
  {
    id: 'drive',
    t: 'The leg drive',
    s: 'A lower-body session that begins with the heaviest work.',
    type: 'legs',
    ex: [
      ['hex_squat', 3],
      ['rdl', 3],
      ['step_up', 2],
      ['calf_raise', 2],
    ],
    why: 'The heaviest lift comes first, while you are fresh. The Romanian deadlift then trains the back of your legs, which the squat leaves relatively untouched. Step-ups work one leg at a time, so a stronger leg cannot quietly help a weaker one.',
  },
  {
    id: 'back',
    t: 'Hips and back',
    s: 'One hinge, then pulls from two directions.',
    type: 'back',
    ex: [
      ['rdl', 3],
      ['cable_row', 3],
      ['pulldown', 2],
      ['side_plank', 2],
    ],
    why: 'In the second half of a rowing stroke, your hips open and your back and arms finish the pull. This session trains those same areas. The row pulls from in front of you and the pulldown pulls from above, so between them they cover the back thoroughly.',
  },
  {
    id: 'between',
    t: 'Between rows',
    s: 'A lighter session to fit beside hard work on the rowing machine.',
    type: 'whole',
    ex: [
      ['db_row', 2],
      ['db_press', 2],
      ['pallof', 2],
      ['deadbug', 2],
    ],
    why: 'Rowing already asks a great deal of your legs. This session leaves them alone and trains your upper body and trunk instead, so you can recover for your next row and still have done something useful.',
  },
  {
    id: 'again',
    t: 'Back after a break',
    s: 'Familiar exercises, and not too many of them.',
    type: 'whole',
    ex: [
      ['leg_press', 2],
      ['pulldown', 2],
      ['chest_press', 2],
      ['glute_bridge', 2],
    ],
    why: 'After a few weeks away, your muscles are less used to the work, and it is easy to do too much on the first day. Use weights that feel almost too light, and leave the gym feeling that you could have done more. You can build up again from there.',
  },
  {
    id: 'nokit',
    t: 'No equipment at all',
    s: 'For a hotel room, or your own living room.',
    type: 'core',
    ex: [
      ['bw_squat', 3],
      ['pushup', 3],
      ['glute_bridge', 3],
      ['side_plank', 2],
      ['bird_dog', 2],
    ],
    why: 'Your own body weight is enough to train squatting, pressing and the muscles around your middle. Pulling is the exception, because it is difficult to pull without something to pull on. Make a point of including a row or a pulldown the next time you are at the gym.',
  },
  {
    id: 'partner',
    t: 'One rack and a partner',
    s: 'Take turns on three classic barbell lifts.',
    type: 'whole',
    ex: [
      ['squat', 3],
      ['bench', 3],
      ['bb_row', 3],
      ['plank', 2],
    ],
    why: 'The squat and the bench press are more reassuring with someone standing by to help, so it makes sense to do them on the days you have company. If you take turns, your partner’s set becomes your rest.',
  },
];

/* longer reads */
export const LESSONS = [
  {
    t: 'How to build a workout',
    s: 'Choosing exercises that belong together',
    src: ['order'],
    go: ['build', 'Build one now'],
    b: '<p>A good workout begins with a decision: what would you most like to improve today? It might be your squat, your pulling strength or simply getting back into the habit. Once you know the answer, the rest of the session has something to be organized around.</p><h2>Begin with what matters most</h2><p>You are strongest and most attentive at the beginning of a session. Studies have found that people gain the most strength in the exercises they do first, so give that place to your priority.</p><h2>Then balance it</h2><p>Follow it with something that trains a different part of the body. If you began with a squat, which works mainly the front of the thighs, add a hinge for the back of them. If you began with a press, add a pull. One muscle group can then recover while another is working.</p><h2>Finish with the smaller things</h2><p>Exercises for the trunk usually come last. If you tire those muscles early, they will be less able to support you when you lift something heavy.</p><h2>How much is enough</h2><p>Four or five exercises, with two or three sets of each, will fill about 45 minutes. When you are short of time, leave out an exercise rather than rushing your rests.</p><h2>Think about the whole week</h2><p>A single workout does not have to include everything. It is enough if your legs, hips, back, chest and trunk each receive some attention over the course of a week.</p>',
  },
  {
    t: 'Sets, reps and weight',
    s: 'What the numbers mean and how to choose them',
    src: ['acsm', 'load'],
    b: '<p>If a plan says “3 × 8”, it is asking you to lift a weight eight times, rest, and do the same twice more. Each lift is a repetition, or rep, and each group of eight is a set. The weight, the reps and the sets are the three things you can adjust, and they affect one another.</p><h2>Weight and reps</h2><p>The heavier the weight, the fewer times you can lift it. The ranges below are a helpful guide, although they overlap a good deal in practice.</p><div class="week"><div><b>3–6</b><span>Heavy weights. These are the most effective for building strength, and they need the longest rests.</span></div><div><b>6–12</b><span>Moderate weights. These build both strength and muscle, and most of your plan uses them.</span></div><div><b>12–20</b><span>Lighter weights. These suit smaller exercises. A long set can still be very demanding.</span></div></div><h2>How hard to work</h2><p>A set should feel challenging, but you do not need to continue until you fail. Heft suggests finishing when you think you could have done one to three more reps. Research supports stopping short of your limit. The exact number is our own choice.</p><h2>How many sets in a week</h2><p>If your main aim is larger muscles, doing more sets tends to help, and around ten a week for each muscle group is a common recommendation. You can become considerably stronger with fewer than that, especially in your first few years.</p>',
  },
  {
    t: 'Combining cardio and strength',
    s: 'How to fit both into one week',
    src: ['conc', 'can'],
    week: 1,
    b: '<p>If you row and lift, you may wonder whether one gets in the way of the other. Across 43 studies, researchers found no clear difference in gains in maximum strength or muscle size. Explosive strength improved a little less, especially when both types of training took place in one session.</p><p>The harder question is a practical one: how do you arrange a week so that you are not always tired? Try some combinations below.</p>',
    b2: '<h2>Some habits that help</h2><p class="s mute">These come from coaching practice rather than from the review.</p><ul><li><b>Keep most of your cardio easy.</b> You should be able to hold a conversation. Easy work builds endurance without leaving you too tired to lift.</li><li><b>Begin with one hard row a week.</b> You can add another later if you are recovering well.</li><li><b>If you do both on the same day,</b> start with whichever matters more to you.</li><li><b>Allow a day between heavy leg work and a rowing test,</b> so that you find out how fast you are and not how tired you are.</li></ul><p>For general health, Canadian guidelines suggest that adults aim for 150 minutes of moderate to vigorous activity each week, with muscle-strengthening work at least twice.</p>',
  },
  {
    t: 'Strength training for rowers',
    s: 'What the gym can do for your rowing',
    src: ['thiele', 'lawton'],
    go: ['ergMove', 'Watch the stroke'],
    b: '<p>Rowing looks like an exercise for the arms, but most of the work in a stroke is done by the legs and the hips. The arms and upper back finish what the legs began. This is why strength programmes for rowers give so much time to squats and hinges.</p><h2>Does it help?</h2><p>It appears to. When studies gave rowers strength training, their leg strength and their rowing performance both improved, although the gains in performance were small. No single exercise has been shown to be the best one for making a boat go faster.</p><h2>Three abilities that are easy to confuse</h2><ul><li><b>Strength</b> is how much force you can produce.</li><li><b>Power</b> is how quickly you can produce it.</li><li><b>Rowing fitness</b> is how many times you can do it before you slow down.</li></ul><p>Your plan in Heft works mainly on the first. The winter is a good time for it, because greater strength gives the other two more to work with.</p><h2>Keep rowing</h2><p>The gym can increase what you are capable of. You learn to use it in the boat, or on the machine, one stroke at a time.</p>',
  },
  {
    t: 'Getting stronger over months',
    s: 'How small increases add up',
    src: ['acsm'],
    b: '<p>When you ask your body to do something slightly harder than it is used to, it adapts. Once it has adapted, the same workout no longer gives it a reason to change. To keep getting stronger, you have to keep raising the challenge, a little at a time.</p><h2>How Heft does it</h2><p>Each exercise has a range, such as 8 to 10 reps. You stay at one weight and try to add reps until you can do 10 on every set. Then the weight goes up by the smallest step, you return to 8, and you begin again. Many coaches use this method because it is simple and tells you exactly what to aim for.</p><h2>When progress stops</h2><p>It will, sooner or later, and one disappointing session is nothing to worry about. You may have slept badly, rested too briefly or had a difficult week. If it continues for several sessions, work through these in order:</p><ol><li>Look at your sleep, your meals and the length of your rests.</li><li>Repeat the same weight and see whether it improves.</li><li>Reduce the weight by about 10% and build up again.</li><li>Try a similar exercise for a few weeks.</li></ol><p>Most of your progress will come from training regularly over a long time. The details matter much less than that.</p>',
  },
  {
    t: 'Eating for training',
    s: 'Including how to lose weight sensibly',
    src: ['reds', 'def'],
    b: '<p>Food does two jobs when you train. It provides the energy to do the work, and it supplies what your body needs to recover and adapt afterwards. If you neglect it, you can train very hard and have surprisingly little to show for it.</p><h2>On an ordinary day</h2><p>Eat regular meals that include some protein and some carbohydrate. Try not to arrive at a hard session hungry, and eat something afterwards, particularly if you are training again the next day. Drink enough to replace what you lose in sweat.</p><h2>If you want to lose weight</h2><p>Take your time. In a review of studies, people who lifted weights while eating less continued to get stronger, but they built less muscle than people who were eating enough. The larger the shortfall, the greater the cost.</p><p>Continue lifting while you lose weight, because it helps you to keep the muscle you have. Eat a little less on your easier days, and eat properly before your hard ones. Your weight will move up and down from day to day, so pay attention to the direction over several weeks.</p><h2>When something seems wrong</h2><p>Eating too little for a long time can harm both your health and your performance, whether you are a man or a woman. It is hard to recognize from the outside. A change in weight cannot show it, and tiredness, frequent illness and poor sleep can all have other causes. If any of these continue, see a doctor or a dietitian who works with athletes instead of trying to work out the reason alone.</p>',
  },
  {
    t: 'Warming up',
    s: 'How to prepare for your first heavy set',
    go: ['warm', 'Start a warm-up'],
    b: '<p>The purpose of a warm-up is to make your first hard set feel familiar. It does not need to be long, and it should not leave you tired.</p><h2>Raise your temperature</h2><p>Row or cycle easily for a few minutes, until you feel warm and are breathing slightly harder than usual.</p><h2>Move the joints you are about to use</h2><p>Some easy leg swings, hinges and squats will loosen your hips, back and shoulders. If you would like some guidance, the button below will take you through a short routine.</p><h2>Practise the lift</h2><p>Begin with an empty bar or a light weight, then do two or three more sets, each a little heavier and with fewer repetitions than the last. Heft suggests weights for your barbell lifts. Do an extra set if you feel stiff or are about to try something new.</p><p>You are ready when your working weight feels like the obvious next step.</p>',
  },
  {
    t: 'If your knee hurts',
    s: 'What to do during a workout, and afterwards',
    by: 'coaching',
    b: '<p>A knee can hurt for many different reasons, and an app cannot tell you which one applies to you. There are, however, some sensible things that you can do at the time.</p><h2>During the exercise</h2><ol><li><b>Stop the set.</b> There is nothing to be gained by finishing it.</li><li><b>Check how you are set up.</b> Look at the seat, the box, the position of your feet and the weight.</li><li><b>Change to something comfortable</b> that you already know well, or leave your legs alone for the day.</li></ol><p>Do not train through pain that is sharp or getting worse.</p><h2>When you come back to it</h2><p>Start with a light weight and pay attention to how the knee feels that evening and the next morning, as well as during the exercise. If you report your knee in Heft, it will show you that report before every session with this exercise, and will not suggest a weight, until you say that something has changed.</p><h2>When to have it examined</h2><p>See a physiotherapist or a doctor if the pain keeps returning. Go promptly if the knee locks, gives way, swells badly or will not take your weight.</p>',
  },
  {
    t: 'How Heft chooses your weights',
    s: 'The rules behind the numbers',
    by: 'heft',
    b: '<p>Every suggestion in Heft comes from a small set of rules, and you should know what they are. They are sensible, but they are our own choices. Nobody has shown that they are better than every alternative, and you can change any weight whenever you like.</p><ul><li><b>If you reach the top of the range in every set,</b> the weight goes up by one step. If you told Heft that you couldn’t do another rep on any of those sets, it stays the same.</li><li><b>If you are inside the range,</b> Heft takes your lowest set and adds one repetition. That becomes the target for each set.</li><li><b>If you fall short of the range in two sessions in a row,</b> it suggests about 10% less weight.</li><li><b>If you have not done the exercise for three weeks,</b> it also suggests about 10% less, so that you can ease back in.</li></ul><h2>When it leaves the choice to you</h2><p>Sometimes your log does not show which sets were your main ones. You may have used several weights, stopped early, changed exercise partway through or done the same exercise twice. Heft then shows you what you did and asks you to choose. It does the same while you have an open knee report.</p><h2>What it does with your answers</h2><p>The number of reps you had left is used only when you enter it. If you leave it blank, Heft goes by the reps you completed and tells you so. The only answer that changes a target is zero.</p><p>The muscles shown for each exercise are the ones it is generally known to train. Heft is not measuring yours.</p>',
  },
  {
    t: 'Rest and sleep',
    s: 'Why you get stronger between sessions',
    src: ['can'],
    b: '<p>A workout does not make you stronger while you are doing it. When you leave the gym you are, if anything, a little weaker than when you arrived. The improvement comes over the following days, as your body recovers and adapts.</p><h2>Sleep</h2><p>Canadian guidelines suggest seven to nine hours a night for adults up to the age of 64, with fairly consistent times for going to bed and getting up. If you are training hard and sleeping five hours, more sleep will probably help you more than another workout would.</p><h2>Days between sessions</h2><p>Try to leave at least a day before you train the same area hard again. You do not have to spend it on the sofa. A walk or some easy movement is a good way to use it.</p><h2>Lighter weeks</h2><p>Many people occasionally plan a week of easier training. There is no fixed schedule for this. Take one when you have felt tired for a while, or when the rest of your life is demanding enough already.</p>',
  },
];

/* cards made from your own log. They give the date and what was recorded, and never guess at the cause.
   Sample training is never used. */
export function logCards(S, L, wt) {
  const out = [],
    DAY = 864e5,
    own = (x) => !x.sample && !(S.sample && /^s\d{1,2}$/.test(x.id)),
    mine = S.log.filter((s) => own(s) && s.ex.some((x) => x.sets.me?.length)).sort((a, b) => b.t - a.t),
    latest = mine[0],
    k = 'From your log',
    fresh = (t) => Date.now() - t < 21 * DAY;
  if (!latest) return out;
  /* only the latest session, so a newer one always replaces what an older one showed */
  const drop = latest.ex.find((x) => {
    const q = x.sets.me || [];
    return (
      q.length >= 3 &&
      q.length >= (x.of ?? x.n) &&
      !L[x.id].u &&
      q.every((v) => v.w === q[0].w) &&
      q[0].r - q.at(-1).r >= 3
    );
  });
  if (drop && fresh(latest.t)) {
    const q = drop.sets.me;
    out.push({
      id: 'log-drop',
      g: 'log',
      k: k + ': ' + L[drop.id].n,
      h: `On ${longDate(latest.t)}, you completed ${say(q[0].r)} reps in your first set and ${say(q.at(-1).r)} in your last.`,
      s: L[drop.id].n + '. What might explain the difference?',
      lift: drop.id,
      by: 'log',
      p: [
        `What might explain the difference? You logged ${q.map((v) => say(v.r)).join(', ')} reps${q[0].w ? ', all at ' + wt(q[0].w) + ' ' + S.unit : ''}.`,
        'Your log shows what happened, but it cannot say why. You may remember something that does, such as how long you rested or how hard the first set was.',
      ],
    });
  }
  const rated = mine
    .filter((s) => fresh(s.t))
    .map((s) => s.ex.flatMap((x) => (x.sets.me || []).map((v) => effort(v.e)).filter((v) => v !== null)))
    .filter((a) => a.length);
  const all = rated.flat(),
    zero = all.filter((v) => v === 0).length;
  if (all.length >= 6 && zero >= 3 && rated[0].includes(0))
    out.push({
      id: 'log-zero',
      g: 'log',
      k,
      h: `You rated ${say(all.length)} sets in the past three weeks. ${say(zero)[0].toUpperCase() + say(zero).slice(1)} felt like the most you could manage.`,
      s: 'What you recorded about reps left',
      by: 'log',
      p: [
        'This counts only the sets you rated, across every exercise. Sets you left blank are not included.',
        'An occasional set like that is a normal part of training. If you would like to know what research says about stopping earlier, there is a short read about it.',
      ],
      go: ['lcard', 'failure', 'Do you have to push every set to your limit?'],
    });
  if (mine.length >= 4 && Date.now() - latest.t < 10 * DAY) {
    const area = {
      legs: 'a squat or leg press',
      hinge: 'a hip hinge',
      pull: 'a pulling exercise',
      push: 'a pressing exercise',
      trunk: 'a trunk exercise',
    };
    for (const a in area) {
      const t = mine.find((s) => s.ex.some((x) => L[x.id].a === a && x.sets.me?.length))?.t,
        days = t ? Math.floor((Date.now() - t) / DAY) : 0;
      if (days < 14) continue;
      out.push({
        id: 'log-gap-' + a,
        g: 'log',
        k,
        h: `You haven’t logged ${area[a]} in ${days} days.`,
        s: 'You can check it against your plan',
        lift: Object.keys(L).find((i) => L[i].a === a),
        by: 'log',
        p: [
          `The last one in your log was on ${longDate(t)}. Heft can only see what you record here, so it does not know about anything you did elsewhere.`,
          'If you left it out on purpose, there is nothing to change.',
        ],
        go: ['lplan', '', 'Review my plan'],
      });
      break;
    }
  }
  return out;
}
