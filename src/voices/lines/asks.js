// What people bring to the player through the day (contracts, "the district asks"). One block for each kind, without "ask-".
//   #  who x, y and z are, and what the other slots hold. The one who asks is "I" in a request and {w} in what is seen.
//   ?  the request, with the letter of the way of speaking (ways.js; a is anybody)
//   !  the option as a key: what is done, five words at most
//   >  what the asker says to the answer; with "x:" or "y:" in front that person says it
//   .  what is seen of it soon after
//   +  what became of it, as option.how. Every one of these says what the player answered then.
// People have their names here, also when their own children speak: the keys name them too.
export default {
  // THE FIRST DAYS
  'queue-old': `
# x the old one, y a young neighbour
? a {x} has been out there since before light. {He} can hardly stay up. {y} could fetch {his} bread.
? a It's {x} in the queue again, holding on to the wall. {y} lives next door and has young legs.
? a {x} is too old for this queue. If I call one up, they'll all want it. Or {y} goes for {him}.
? q Can {x} come to the front? {He}'s shaking. Or could {y} stand in for {him}?
? r {x} nearly fell in the queue just now, {he} says it's nothing, and {y} stands there looking.
? o Tell me what to do with {x}. {He} can't queue that long. {y} could do it for {him}.
? t One queue. Thirty people. {x} is at the end with a stick. {y} is in front, with two good legs.
? p I'm sorry to ask so early. {x} finds it hard to stand. Perhaps {y} could help?
? w {x} says {he} likes the fresh air. {He}'s holding on to my wall. {y} is pretending not to see.
? k I can't watch {x} standing in that cold. {He} won't ask. Not even {y}. So I'm asking.
! front {x} goes first
! fetch {y} fetches it for {him}
! stand Everybody waits their turn
> front I'll call {him} up. They'll grumble.
> front Right. I'll keep the first bowl for {him}.
> fetch I'll tell {y}. {yHe} won't be pleased.
> fetch Two bowls for {y}, then. I'll write it down.
> stand Then {he} waits. I'll have a stool brought out.
> stand All right. I'll tell {him} it isn't long now.
. front {x} walks past the whole queue. Nobody says anything until {he}'s inside.
. front {x} eats first. A man behind {him} says he's got a bad back too.
. fetch {y} carries two bowls across the square and tries not to spill.
. fetch {y} knocks at {x}'s door with a bowl under a cloth.
. stand {x} stays where {he} is. The queue moves up one.
. stand {x} gets {his} bowl among the last. The soup is thin by then.
+ front.sour You let {x} go first. Today four others came with a stick.
+ fetch.friends You had {y} fetch {x}'s bread. Now {y} stays there until the lamp goes out.
+ fetch.tired You had {y} fetch {x}'s bread. {yHe} hasn't had an evening to {yhimself} since.
+ stand.fall You let {x} wait {his} turn. This morning {he} fell in the queue.
+ stand.neighbour You let {x} wait. Now somebody holds a place for {him} every morning.`,
  'child-work': `
# the child asks (x), y a grown-up at home, n the child's age, job the place
? a I'm {n}. I don't need any more school. If I work we get more bread.
? a Can I work at the {job}? I'm {n}. {y} says I have to ask you.
? a They let me carry things at the {job} yesterday. I want to do it properly. For bread.
? q What do I have to do to get a worker's card? I'm {n}. Is that enough?
? r I'm strong, I'm {n}, I can start today, {y} doesn't eat so I can, please.
? o Give me a post. I'm {n} and I can lift what {y} lifts.
? t I'm {n}. School gives no bread. The {job} does.
? p Excuse me. I'm {n}. I'd like to work instead of going to school, if that's allowed.
? w I'm {n}. I can count to a hundred. That's enough for the {job}, isn't it?
? k {y} gives me half of {yhis} bread and thinks I don't see it. I'm {n}. Let me work.
! work {x} starts work
! learn {x} stays at school
! half Only after school
> work I'll be there before they open.
> work Thank you. I'll tell {y} tonight. Maybe tomorrow.
> learn But I already know how to read.
> learn Then what do I say at home?
> half After school. Then I'll run there.
> half Both, then. I can do both.
. work {x} stands at the {job} in a coat with the sleeves turned up twice.
. work {x} brings home a worker's loaf and puts it in the middle of the table.
. learn {x} sits at the back of the hall and looks out at the {job}.
. learn {x} goes to school. {y} cuts the bread at home into uneven halves.
. half {x} comes to the {job} with chalk on {his} sleeve.
+ work.good You let {x} work. The others at the {job} have begun to ask {him} how it's done.
+ work.silent You let {x} work. {He} comes home, eats and doesn't say a word to anybody.
+ work.hurt You let {x} work. Today {he} came home with a hand wrapped in a cloth.
+ learn.reads You kept {x} at school. {He} reads the notices to half the stairs now.
+ learn.hungry You kept {x} at school. {y} has fainted at work.
+ half.asleep You let {x} work after school. {He} fell asleep over the slate.`,
  near: `
# the one who asks is posted far from home. x is ill or small and at home, y has the post near home, post the asker's post, ypost y's post
? a {x} is alone at home all day. If I had {y}'s post in the {ypost}, I could look in at noon.
? a I'm at the {post}, right at the other end. {x} is alone. Could I change with {y}?
? a {y} works five minutes from my door. I work at the {post}. And {x} is on {his} own.
? q Would {y} swap with me? {x} is alone until dark, and who hears if something happens?
? r {x} is alone, I hear {him} all day at the {post}, {y} is so near, couldn't {y} and I swap?
? o Put me in the {ypost} and {y} at the {post}. {x} can't be left alone all day.
? t {x}: at home, alone. Me: at the {post}. {y}: five minutes from my door. Can we swap?
? p I hope it isn't too much. Might {y} and I exchange posts? {x} is alone all day.
? w {x} has the whole flat to {himself} all day. {He}'d rather not. Could {y} and I swap posts?
? k I put a cup of water by {x} and I go. Every morning. Let me swap with {y}.
! swap Swap with {y}
! stay Everybody keeps their post
! days Swap every other day
> swap I'll tell {y} myself. It ought to come from me.
> swap Thank you. I'll run home and tell {x}.
> stay Then I'll ask on the stairs. Somebody might listen out.
> stay I see. Then {x} stays alone.
> days Every other day. I'll write it on the door.
> days Half is better than nothing. I'll tell {y}.
. swap {w} hangs up {whis} coat in the {ypost}. {y} walks to the {post} without a word.
. swap At noon {w} runs home with a cup of soup and a lid on it.
. stay {w} looks back once at the window and goes to the {post}.
. stay {w} leaves the key with the neighbours.
. days {w} and {y} pass each other on the way, both in a hurry.
+ swap.sour You sent {y} to the {post} so that {w} could be near home. {y} no longer greets {whim}.
+ swap.better You let {w} work near home. {x} was up today, for the first time in days.
+ stay.worse You left {w} at the {post}. {x} was found on the floor at dusk.
+ stay.stairs You left {w} at the {post}. Now the stairs take turns looking in on {x}.
+ days.turns You had them take turns. {y} looks in on {x} too now, on {whis} days.`,
  'new-hand': `
# the foreman asks. x the new one, y the one who could teach, post the place
? a {x} doesn't know one end of it from the other. {y} could show {him}. Or {he} sweeps.
? a I've got {x} standing about. Shall {y} teach {him}, or do I give {him} a broom?
? a {x} broke another handle today. {He} needs {y} beside {him}, or a broom.
? q What do I do with {x}? {y} could teach {him}, but who does {y}'s work?
? r {x} has to learn it or go, no, not go, sweep, I don't know, {y} hasn't got the time.
? o Decide about {x}. Either {y} teaches {him} or {he} gets the broom.
? t Broken this week: two handles, one lamp. All {x}. {y} could teach {him}.
? p {x} does try, I must say. {y} could teach {him}, if you can spare them both for a while.
? w {x} hides when {he} sees a tool. {y} says {yhe} could teach a chair. Shall we try?
? k {x} looks at me like a dog that's been shouted at. {y} would be patient with {him}.
! teach {y} teaches {x}
! sweep {x} sweeps the floor
! try {x} tries it alone
> teach {y} will curse me. Then {yhe}'ll do it.
> teach Good. I'll put them at the same bench.
> sweep I'll give {him} the broom. It's a job as well.
> sweep Fine. Then at least things stay whole.
> try Alone. Then I'll put away what can break.
> try All right. I'll stand where {he} can't see me.
. teach {y} puts {yhis} hand over {x}'s and does it slowly, twice.
. teach {y} and {x} are the last to leave. The lamp is still on.
. sweep {x} sweeps round everybody's feet. Somebody lifts theirs without looking.
. sweep {x} sweeps the same corner for an hour.
. try {x} spoils eleven pieces. The twelfth is good.
+ teach.alone You had {y} teach {x}. Today {x} did it alone, and {y} went and sat down.
+ teach.worn You had {y} teach {x}. {y} does two people's work and has begun to cough.
+ sweep.name You gave {x} the broom. They call {him} Broom now. {He} answers to it.
+ sweep.short You gave {x} the broom. Now {y} is ill and nobody else knows how it's done.
+ try.alone You let {x} try it alone. Today {he} did the whole shift.`,
  noise: `
# the one who asks cannot sleep. x the neighbour, thing: accordion or sewing machine.
? a {x} is at it every night with that {thing}. I get up at five.
? a I can hear {x}'s {thing} through the wall. Until midnight. Can you do something?
? a I haven't slept since Sunday. It's {x} and the {thing}.
? q Do I have to listen to {x}'s {thing} every night? When am I meant to sleep?
? r It starts at ten, the {thing}, it's {x}, and I lie there waiting for it to start.
? o Tell {x} to put that {thing} away. I've got a shift at six.
? t One wall. {x} with the {thing} on one side. My bed on the other.
? p I don't want to make trouble for {x}. But the {thing} does go on until midnight.
? w I know everything {x} can do with the {thing}. It isn't much, and {he} does it twice.
? k I like {x}, I do. I even like the {thing}. But I cried this morning, I was so tired.
! early Only until eight
! stop No {thing} at night
! let {x} may carry on
> early Eight. I can live with eight.
> early I'll tell {x}. Quietly.
> stop Not at all? Well. All right.
> stop Good. Then tonight I'll sleep.
> let Then I'll put wool in my ears.
> let I might as well learn to like it.
. early At eight {x} shuts the {thing}. The whole stairs hears the lid.
. early {x} starts straight after supper and keeps looking at the clock.
. stop {x} puts a cloth over the {thing}.
. stop It's quiet at {x}'s. {w} is asleep before nine.
. let The {thing} again, through the wall. {w} knocks once and gives up.
. let {w} sits on the stairs in a blanket until {x} is finished.
+ early.evening You said until eight. Now half the stairs sits at {x}'s until then.
+ stop.silent You forbade {x} the {thing} at night. {w} asked {him} why it was so quiet.
+ let.asleep You let {x} carry on. {w} fell asleep standing up today.
+ let.sings You let {x} carry on. Yesterday {w} was heard humming the tune.`,
  'last-loaf': `
# the cook asks. x and y are from two homes
? a There's one loaf left. {x} hasn't had any, and neither has {y}. Who gets it?
? a I miscounted. One loaf, and {x} and {y} are both still waiting.
? a I've got {x} on the left and {y} on the right and one loaf in my hand.
? q One loaf, two people. {x} or {y}? I can't be the one who says it, can I?
? r There's only one loaf left, I counted twice, and {x} is looking at me, and {y} too.
? o One loaf left. {x} or {y}. Say it now, they're both standing there.
? t Loaves: one. People at the hatch: {x} and {y}.
? p I'm ashamed to have to ask. One loaf is left, and both {x} and {y} have come for it.
? w I've got one loaf, and {x} and {y} are being polite to each other. It won't last.
? k {x} and {y} have both got someone waiting at home. I've got one loaf. I hate this.
! a {x} gets it
! b {y} gets it
! half Cut it in half
> a I'll give it to {x}. And I'll tell {y} there's none.
> a {x}, then. I won't look at {y}.
> b I'll give it to {y}. And I'll tell {x} there's none.
> b {y}, then. I won't look at {x}.
> half Two halves. Neither of them will be full.
> half I'll get the knife. They can both watch.
. a {x} takes the loaf under {his} coat. {y} is still standing at the hatch.
. a {x} goes home quickly. {y} goes home slowly.
. b {y} takes the loaf under {yhis} coat. {x} is still standing at the hatch.
. b {y} goes home quickly. {x} goes home slowly.
. half {x} and {y} watch the knife. Both of them look at the other half.
. half {x} and {y} walk across the square, each with half a loaf.
+ a.grudge You gave the last loaf to {x}. {y} has not said a word to {him} since.
+ a.thanks You gave {x} the last loaf. Today {he} brought {y} a jar of beets.
+ b.grudge You gave the last loaf to {y}. {x} has not said a word to {yhim} since.
+ b.thanks You gave {y} the last loaf. Today {yhe} brought {x} a jar of beets.
+ half.both You had the last loaf cut in half. {x} and {y} have shared a table since.`,
  'old-hand': `
# the old one asks. n the asker's age, post the place, x somebody in the same crew
? a I'm {n}. I've still got the hands for it, but not the legs. What do you want to do with me?
? a I had to sit down twice today at the {post}. I'm {n}. I'm only telling you so you know.
? a I'm {n} and I'm still at it. {x} has started lifting things for me. How much longer?
? q How long do I have to go on? I'm {n}. Does anybody actually decide that?
? r I'm {n}, I dropped it today, nobody was under it, but somebody could've been.
? o Decide what happens to me. I'm {n}. I won't lie down on my own account.
? t I'm {n}. Forty stairs down, a whole shift, forty stairs up. I can't do all of it any more.
? p I don't like to ask at {n}. Others are worse off. But the {post} is getting hard for me.
? w I'm {n}. I sat down twice before noon. The {post} got on quite well without me.
? k I love the {post}, I do. But I'm {n}, and in the evening I can't close my hands.
! rest Stay at home and rest
! half Half days from now on
! stay Stay at your post
> rest At home? And what do I do there?
> rest Then I'll hand in my key.
> half Half a day. I can manage half a day.
> half Mornings, then. My knees are better in the morning.
> stay As long as I'm some use.
> stay All right. Then I'll be there tomorrow at six.
. rest {w} hangs {whis} key on the hook at the {post} and looks at it.
. rest At six {w} is standing at the window, dressed for work.
. half At noon {w} goes home. {x} watches {whim} go.
. half {w} leaves at noon and forgets {whis} cup on purpose.
. stay {w} is the first at the {post} again. {x} takes the heavy end.
. stay {w} sits down behind the {post}, where {whe} thinks nobody looks.
+ rest.missed You sent {w} home to rest. Today nobody at the {post} knew how {whe} always did it.
+ rest.better You sent {w} home to rest. {wHe} tells the children stories on the stairs now.
+ half.taught You gave {w} half days. {wHe} spends them showing {x} everything.
+ stay.fall You kept {w} at the {post}. {wHe} fell there this morning.
+ stay.saved You kept {w} at the {post}. Today {whe} heard the crack before anybody saw it.`,
  room: `
# the asker's whole home would move in. x lives alone in two rooms in the same block, n people in the asker's home
? a There are {n} of us in two rooms. {x} has two rooms alone. Could we move in with {him}?
? a We're {n} in two rooms. {x} has a stove going for one person. Is there space for us there?
? a We sleep in turns. We're {n} in two rooms, and {x} has two rooms alone.
? q {n} of us in two rooms, and {x} alone in two. Can we go over to {him}?
? r We're {n}, nobody can turn over, somebody always wakes up, and {x} has two rooms alone.
? o Let us move in with {x}. We're {n} in two rooms. {He}'s alone in two.
? t Our two rooms: {n} people. {x}'s two rooms: {x}.
? p I know {x} likes {his} peace. But we're {n} in two rooms. Might we move in with {him}?
? w We're {n} in two rooms. If somebody sneezes, we all change places. {x} has two rooms alone.
? k {x} walks about alone in two rooms at night. We're {n} in ours. We could keep {him} company.
! share Move in with {x}
! table Evenings only, at {x}'s
! leave {x} keeps the rooms
> share I'll carry the beds over now. Before {he} bolts the door.
> share Thank you. We'll be quiet. We'll try.
> table Evenings, then. We'll bring our own chairs.
> table Good. Then at least we can eat sitting down.
> leave Then we go on sleeping in turns.
> leave All right. We'll hang up a sheet.
. share Beds go up the stairs. {x} holds the door open and says nothing.
. table There's light at {x}'s until nine, and a lot of chairs.
. leave {n} pairs of shoes stand outside one door. Outside {x}'s there's one.
+ share.company You had them move in with {x}. {He} cuts the bread for all of them now.
+ share.landing You had them move in with {x}. {He} sits on the landing until they're asleep.
+ table.company You gave them the evenings at {x}'s. {He} puts the soup on before they come.
+ leave.wall You let {x} keep the rooms. {He} hears them through the wall.`,
  coal: `
# the engineer asks. One cart. x a child in the hall, y somebody ill in the clinic
? a I've got one cart of coal over. The hall, for the children, or the clinic? Not both.
? a One cart. {x} sits in the hall in gloves, and {y} is in the clinic under two coats.
? a There's a cart left that's in nobody's book. The hall could use it. So could the clinic.
? q Where do you want it? The hall's cold and the clinic's cold, and I've got one cart.
? r It's one cart, only one, the children are cold and the ill are cold, I can't split it.
? o One cart of coal. Hall or clinic. Or it goes in the boiler and everybody gets a bit.
? t The hall, with the children: four degrees. The clinic: five. Coal: one cart.
? p I'd rather you decided. One cart, and both the hall and the clinic have asked me nicely.
? w I've got a whole cart of coal and suddenly I'm very popular. Hall or clinic?
? k {x} blows on {his} fingers to hold the pencil. And {y} is shivering in there. One cart.
! hall To the hall, for lessons
! clinic To the clinic
! boiler Into the boiler for all
> hall To the hall. I'll light it myself before they come.
> hall The children, then. I'll tell the clinic.
> clinic To the clinic. I'll take it round the back.
> clinic The clinic, then. School can keep its gloves on.
> boiler In it goes. You'll hardly feel it.
> boiler A bit for everybody, then.
. hall The stove in the hall is lit. The children have taken their gloves off.
. hall Smoke from the hall. In the clinic they're putting coats on the beds.
. clinic The clinic window has steamed up. The hall is full of coats.
. clinic Smoke from the clinic. In the hall they're writing with gloves on.
. boiler The pipes tick for an hour. Then they're quiet again.
. boiler People put a hand on the pipe, and nod, and take it away again.
+ hall.ill You sent the coal to the hall. {y} lay awake with cold in the clinic for two nights.
+ hall.sings You sent the coal to the hall. They've started staying on after school, singing.
+ clinic.up You sent the coal to the clinic. {y} is on {yhis} feet again.
+ clinic.empty You sent the coal to the clinic. Half the children don't come to the hall any more.
+ boiler.gone You burned the coal for everybody. Nobody remembers that there was any.`,

  // WORK
  'guard-off': `
# the foreman asks. x works at the press, n crates short
? a We're {n} crates short. With the cover off the press, {x} could make it. It's quicker.
? a If I take the cover off the press we fill the carts today. {x} would be standing at it.
? a We won't get the crates done. Not with the cover on. {x} says {he}'d do it without.
? q Do you want the crates or not? With the cover on we're {n} short. {x} would run it open.
? o Yes or no: the cover comes off the press. {n} crates short. {x} is on the shift.
? t {n} crates short. The cover costs four seconds a piece. {x} is at the press.
? k {x} says {he}'ll be careful. {n} crates. I don't like asking you this.
! run Take the cover off
! keep The cover stays on
! other You do it yourself
> run I'll stand next to {x}. As long as I can.
> run Then we'll make it. I'll tell {x}.
> keep Then the carts go up short. You tell them that.
> keep All right. The cover stays where it is.
> other Me? Yes. I suppose that's only right.
> other Then {x} can watch how it's done.
. run The press goes faster. {x} counts out loud with it.
. run The cover stands against the wall. {x} works without looking up.
. keep {x} works on, one piece every nine seconds. Two carts stay empty.
. keep The carts go up short. {x} washes {his} hands, front and back.
. other {w} works the press {whimself}, and counts out loud.
+ run.hurt You had the cover taken off. The press has taken two of {x}'s fingers.
+ run.nothing You had the cover taken off. The crates are full, and {x} still counts out loud in the queue.
+ keep.short You kept the cover on. The slip from the Capital says how many crates were missing.
+ other.hurt You had {w} do it {whimself}. The press has taken two of {whis} fingers.
+ other.whole You had {w} do it {whimself}. The crates are full, and nobody was hurt.`,
  double: `
# x is at home and hungry. post the asker's post
? a Put me down for a second shift. {x} is hungry, and I get a second loaf for it.
? a I can do nights as well. At the {post}. {x} needs the bread more than I need the sleep.
? a I'd like two shifts from now on. I know how I look. {x} hasn't eaten properly for days.
? q Can I work twice? {x} is hungry. What else have I got to sell you?
? r I'll do the night too, I'm not tired, I'm really not, it's for {x}, only for {x}.
? o Give me two shifts. {x} has to eat. What I look like is my business.
? t One shift, one loaf. Two shifts, two loaves. {x} is hungry at home.
? w I'd like a second shift. I only lie awake anyway, listening to {x}'s stomach.
! more A second shift, more bread
! no Everything stays as it is
! hour Two hours more
> more Thank you. I'll go straight back in.
> more Good. Don't tell {x} it was my idea.
> no Then I'll think of something else.
> no All right. I had to ask.
> hour Two hours. That's half a loaf. Thank you.
> hour Two, then. I'll be home before {x} is asleep.
. more {w} comes out of the {post} and goes back in with the next shift.
. more {x} has bread on the table. {w}'s chair is empty.
. no {w} goes home and cuts {whis} own slice in two.
. no {w} asks at the kitchen whether there's anything to scrape out.
. hour {w} comes home late, with half a loaf.
+ more.asleep You gave {w} a second shift. Today {whe} fell asleep over the machine.
+ more.fed You gave {w} a second shift. {x} has colour in {his} face. {w} hasn't.
+ no.took You left {w}'s shifts as they were. Bread has gone missing at the {post}.
+ hour.lamp You gave {w} two hours more. {x} sits at the window with a lamp until {whe} comes.`,
  asleep: `
# the foreman asks. x fell asleep, post the place
? a {x} fell asleep at the {post}. Standing up. What do I do with {him}?
? a I found {x} asleep behind the {post}. The others saw it. They're waiting to see what happens.
? a {x} is asleep on {his} feet. If I let it go, tomorrow there'll be three of them.
? q Do I wake {x}? {He}'s asleep at the {post}, and the others are working round {him}.
? o {x} slept on shift. Do I dock {his} bread or not?
? t {x}. Asleep. Twenty minutes by the clock. Nothing broken.
? w {x} is asleep at the {post}. I must say {he}'s never looked better.
? k {x} is asleep and I haven't got the heart to wake {him}. But they're all looking.
! sleep Let {him} sleep
! dock Wake {him}, dock half {his} bread
! home Send {him} home
> sleep I'll tell the others to work quietly.
> sleep Then I haven't seen anything.
> dock Half the bread. I'll write it on the board.
> dock I'll wake {him} and tell {him}. In that order.
> home I'll have somebody walk {him} back.
> home Home, then. That's one pair of hands less.
. sleep Somebody has put a coat over {x}. The others go round {him} on tiptoe.
. sleep {x} wakes up at the {post} and looks to see who noticed.
. dock {x} stands at the hatch with an empty bowl. {He} doesn't ask why.
. dock {x}'s name is on the board. The others read it on the way in.
. home {x} walks home in the middle of the day. People look out of their windows.
. home {x} is asleep before {his} boots are off.
+ sleep.works You let {x} sleep. {He} stayed an hour longer today without being asked.
+ sleep.three You let {x} sleep. Today two more lay behind the {post}.
+ dock.awake You docked {x}'s bread. {He} stays awake now. {He} pinches {his} arm to do it.
+ dock.grudge You docked {x}'s bread. {His} whole bench has stopped talking to the foreman.
+ home.ill You sent {x} home. {He} had a fever. {He}'s in bed now.`,
  count: `
# the farm foreman asks. n sacks short
? a We're {n} sacks short of the quota. What do I write down? What we've got, or what they want?
? a They want the full number. I've got {n} sacks less. The form's on the table.
? a I've counted three times. {n} sacks short. Tell me which number goes in the book.
? q What number do you want? The real one's {n} sacks less than the quota. Who signs it?
? r It's {n} short, I counted, I counted again, and the form has to be in by tonight.
? o Give me a number for the book. We're {n} sacks under the quota.
? t On the form: the quota. In the shed: {n} sacks less.
? w The quota's been met, except for {n} sacks. Shall I write it like that?
! true Write what's there
! quota Write the quota
! middle A number in between
> true I'll write it. My name's under it, you know.
> true What's there, then. They won't like it.
> quota Then on paper it was a good week.
> quota I'll write it neatly. That's all I can do.
> middle In between. Then it's only half a lie.
> middle I'll write that. It looks like a real one.
. true {w} writes the number, blots it and puts on {whis} cap.
. true The book at the farm says what's in the shed. {w} has underlined it.
. quota {w} writes the quota. In the shed there's a gap behind the last sack.
. quota The book is full. {w} locks the shed a little earlier than usual.
. middle {w} writes a number and blows on the ink.
+ true.blamed You had {w} write the real number. A slip came with {whis} name on it.
+ true.known You had {w} write the real number. The depot has begun to cut the bread a little sooner.
+ quota.search You had {w} write the quota. The depot has been looking for {n} sacks since this morning.
+ quota.empty You had {w} write the quota. The kitchen planned with it, and today the pot was half full.
+ middle.search You had {w} write something in between. The depot is looking for the sacks.`,
  seed: `
# the farm foreman asks. n sacks of seed potatoes
? a I've got {n} sacks of seed potatoes. We could eat them now, or plant them.
? a The depot's nearly empty, and I'm sitting on {n} sacks for planting. What do I do with them?
? a The kitchen asked about the seed potatoes. {n} sacks. If they go in the pot, the rows stay bare.
? q {n} sacks for planting. Does anybody get to eat them? They're asking me every day.
? r They stand at the shed and look, {n} sacks, I say it's seed, they say it's potatoes.
? o Tell me whether to plant {n} sacks or cook them. I can't do both.
? t Seed potatoes: {n} sacks. Depot: you can see the floor.
? w I'm guarding {n} sacks of potatoes from people I eat with.
! eat Cook them now
! plant Plant them
! half Eat half, plant half
> eat I'll carry them over. I won't stay for the soup.
> eat All right. We'll be full for two days.
> plant I'll start with the first row before anybody asks.
> plant Then they go in the ground tomorrow, at first light.
> half Six for the pot, six for the ground.
> half Half and half. Then both sides will grumble.
. eat There are potatoes in the soup. People stop talking and eat.
. eat {w} tips the last sack into the pot and folds it up.
. plant {w} puts them in one by one. Six people stand at the edge and watch.
. plant The rows are planted. Somebody has to sit with them at night.
. half There are potatoes in the soup, and two short rows on the field.
+ eat.bare You had the seed potatoes cooked. The rows by the wall are bare.
+ eat.held You had the seed potatoes cooked. Nobody fell down in the queue that week.
+ plant.dug You had the seed potatoes planted. Last night somebody dug up half a row.
+ plant.green You had the seed potatoes planted. There's green in the first row.
+ half.rows You had half the seed potatoes cooked. Two rows are bare.`,

  // A MACHINE AND A PERSON. The two sides are told alike: neither is old, tired, sure or known to be wrong. test/voices-asks.test.js looks after it.
  belt: `
# the technician asks. x runs the farm and has the pump, y runs the workshop and has the press. The list says x, the asker says y
? a One belt left. The list says it goes to {x}'s pump. I say it goes to {y}'s press. Which?
? a One belt left. I say it goes to {y}'s press. The list says it goes to {x}'s pump. Which?
? q Who gets the last belt? {x}'s pump, says the list. {y}'s press, I say.
? q Who gets the last belt? {y}'s press, I say. {x}'s pump, says the list.
? t Two machines, one belt. The list: {x}'s pump. Me: {y}'s press.
? t Two machines, one belt. Me: {y}'s press. The list: {x}'s pump.
? o Tell me where the last belt goes. The list says {x}'s pump. I say {y}'s press.
? o Tell me where the last belt goes. I say {y}'s press. The list says {x}'s pump.
! farm {x}'s pump gets it
! workshop {y}'s press gets it
! wait Keep it for now
> farm To the pump. I'll tell {y}.
> farm The pump, then. I'll fit it today.
> workshop To the press. I'll tell {x}.
> workshop The press, then. I'll fit it today.
> wait Then it goes in my drawer.
> wait All right. They'll both come and ask.
. farm {x}'s pump is running. {y}'s people carry by hand.
. workshop {y}'s press is running. {x}'s people carry by hand.
. wait The belt lies in {w}'s drawer. Two machines stand still.
+ farm.stops You gave the belt to {x}'s pump. {y}'s press has broken.
+ farm.holds You gave the belt to {x}'s pump. {y} has made another out of two coat collars.
+ workshop.stops You gave the belt to {y}'s press. {x}'s pump has broken.
+ workshop.holds You gave the belt to {y}'s press. {x} has made another out of two coat collars.
+ wait.asked You kept the belt. {x} and {y} have both asked {w} what it's for.`,
  gauge: `
# the engineer asks. x works at the boiler and has listened to it. The gauge says it is fine, x says it is not
? a The gauge says the boiler is fine. {x} says it sounds bad. Do we open it up?
? a {x} says the boiler sounds bad. The gauge says it's fine. Do we open it up?
? q Do I go by the gauge or by {x}? One says the boiler's fine, the other says it sounds bad.
? q Do I go by {x} or by the gauge? One says the boiler sounds bad, the other says it's fine.
? r The gauge says the boiler's fine, {x} says it sounds bad, and I have to do something.
? r {x} says the boiler sounds bad, the gauge says it's fine, and I have to do something.
? o Tell me what to do with the boiler. The gauge: it's fine. {x}: it sounds bad.
? o Tell me what to do with the boiler. {x}: it sounds bad. The gauge: it's fine.
? t The boiler. The gauge: fine. {x}: sounds bad. Open it or not?
? t The boiler. {x}: sounds bad. The gauge: fine. Open it or not?
! gauge Go by the gauge
! hand Go by {x}, open it
! night {x} sits up with it
> gauge By the gauge, then. We leave it shut.
> gauge All right. It stays shut tonight.
> hand By {x}, then. We'll open it up.
> hand All right. It'll be cold tonight.
> night I'll tell {x}. And I'll find {him} a blanket.
> night A night by the boiler. At least it's warm there.
. gauge {w} leaves the boiler shut. {x} stands beside {whim}.
. hand {w} opens the boiler up. {x} stands beside {whim}.
. night {x} sits by the boiler with a blanket and a bucket.
+ gauge.right You went by the gauge. The boiler runs. {x} had been wrong.
+ gauge.wrong You went by the gauge. A pipe burst. {x} had been right.
+ hand.right You went by {x}. A pipe was as thin as paper. The gauge had been wrong.
+ hand.wrong You went by {x}. They opened it and found nothing. The gauge had been right.
+ night.sat You had {x} sit up with the boiler. {He} hasn't slept since.`,
  scale: `
# the customer asks. x is the clerk at the counter. The scale says a pound, the asker says less
? a The scale says my bread is a pound. My hand says it's less. What counts?
? a My hand says my bread is less than a pound. The scale says a pound. What counts?
? q Do we go by the scale or by my hand? The scale says a pound of bread. I say it's less.
? q Do we go by my hand or by the scale? I say it's less than a pound of bread. The scale says a pound.
? o Decide about my bread. The scale: a pound. Me: less than a pound.
? o Decide about my bread. Me: less than a pound. The scale: a pound.
? t My bread. The scale: a pound. My hand: less. {x} is waiting with the knife.
? t My bread. My hand: less than a pound. The scale: a pound. {x} is waiting with the knife.
! scale Go by the scale
! hand Weigh it with stones
! more Give {w} a slice more
> scale By the scale, then. I'll take it.
> scale All right. Then it's a pound.
> hand With stones, then. I'll wait.
> hand All right. I'll fetch the stones.
> more A slice more. I'll put it under my coat.
> more Thank you. The others are looking.
. scale {x} hands over the bread. {w} puts it in {whis} bag.
. hand {x} fetches the stones. {w} puts the bread down again.
. more {x} cuts one slice more. The queue watches the knife.
+ scale.right You went by the scale. {w} weighed the bread at home. The scale had been right.
+ scale.wrong You went by the scale. {w} weighed the bread at home. The hand had been right.
+ hand.right You had the bread weighed with stones. The hand had been right.
+ hand.wrong You had the bread weighed with stones. The scale had been right.
+ hand.evenings You had the bread weighed with stones. {x} is at the counter until ten every night.
+ more.others You gave {w} a slice more. Now everybody asks {x} for one.`,
  slip: `
# a grower asks. n what the printed slip says, m what the asker would give. In sacks
? a The slip says {n} sacks of fertiliser for this field. I'd give {m}. What do I do?
? a I'd give this field {m} sacks of fertiliser. The slip says {n}. What do I do?
? q {n} sacks of fertiliser by the slip, {m} by me. Which goes on the field?
? q {m} sacks of fertiliser by me, {n} by the slip. Which goes on the field?
? o Tell me how much fertiliser for this field. The slip: {n} sacks. Me: {m}.
? o Tell me how much fertiliser for this field. Me: {m} sacks. The slip: {n}.
? t Fertiliser for one field. Slip: {n} sacks. Me: {m}.
? t Fertiliser for one field. Me: {m} sacks. Slip: {n}.
! slip Do as the slip says
! less Do as {w} says
! none None. Dig it over with spades
> slip By the slip, then. {n} sacks.
> slip All right. I'll do it now.
> less My way, then. {m} sacks.
> less All right. I'll do it now.
> none With spades. The whole field. All right.
> none Then I'll need everybody, until dark.
. slip {w} goes along the field and spreads {n} sacks.
. less {w} goes along the field and spreads {m} sacks.
. none They dig the field over until it's dark.
+ slip.right You had the field done by the slip. It's green to the edge.
+ slip.wrong You had the field done by the slip. It's gone yellow at the edge.
+ less.right You had the field done {w}'s way. It's green to the edge.
+ less.wrong You had the field done {w}'s way. It's gone yellow at the edge.
+ none.hands You had the field dug over by hand. {w} can't close {whis} fingers.`,
  pills: `
# the nurse asks. x is the patient, n what the pill machine gives, m what the nurse would give
? a The pill machine gives {x} {n}. I'd give {him} {m}. Which is it to be?
? a I'd give {x} {m} pills. The pill machine gives {him} {n}. Which is it to be?
? q {n} pills or {m} for {x}? The machine says {n}. I say {m}.
? q {m} pills or {n} for {x}? I say {m}. The machine says {n}.
? o Say how many {x} gets. The machine: {n}. Me: {m}.
? o Say how many {x} gets. Me: {m}. The machine: {n}.
? t Pills for {x}. Machine: {n}. Me: {m}.
? t Pills for {x}. Me: {m}. Machine: {n}.
! printed Give what the machine gives
! nurse Give what {w} says
! none None today
> printed {n}, then. I'll bring some water.
> printed All right. I'll take it to {him}.
> nurse {m}, then. I'll bring some water.
> nurse All right. I'll take it to {him}.
> none Then I'll sit with {him} tonight.
> none None, then. I'll give {him} water.
. printed {w} brings {x} a cup of water and {n} pills, and waits until {he} has swallowed.
. nurse {w} brings {x} a cup of water and {m} pills, and waits until {he} has swallowed.
. none {w} sits with {x} and gives {him} water.
+ printed.right You had {x} given what the machine said. {He} sat up today and asked for soup.
+ printed.wrong You had {x} given what the machine said. {He} hasn't woken properly since.
+ nurse.right You had {x} given what {w} said. {He} sat up today and asked for soup.
+ nurse.wrong You had {x} given what {w} said. {He} hasn't woken properly since.
+ none.night You had {x} given nothing. {w} hasn't slept since.`,

  // PEOPLE AT WORK
  late: `
# the foreman asks. x came late because of y, who is ill or small and at home
? a {x} was an hour late. {He} couldn't leave {y} alone, {he} says. The others started without {him}.
? a {x} came late because of {y}. The crew did {his} share. They want to know what it costs {him}.
? a Do I write {x} down as late? {He} was at home with {y}.
? q What do I tell the crew about {x}? {He} was late because of {y}. They were on time.
? o Say what happens to {x}. An hour late. Because of {y}, {he} says.
? t Shift: six o'clock. {x}: seven. Reason: {y}, alone at home.
? w {x} was late because of {y}. The crew was on time and wants a medal.
? k {x} ran the whole way, I saw it. {He} couldn't leave {y} sooner. But the crew's grumbling.
! dock Dock an hour's bread
! let Let it pass
! late {x} may start late
> dock I'll cut it myself. Then it's cut fairly.
> dock An hour's bread. I'll tell {him} after the shift.
> let I'll tell the crew it's settled.
> let Good. They'll have me to grumble at.
> late Every day? Then I'll tell the others before they ask.
> late Good. Then {he} needn't run any more.
. dock {x} gets a thinner slice. {He} puts it in {his} pocket for {y}.
. dock {x} works through the break. Nobody tells {him} to stop.
. let {x} takes {his} place. The one beside {him} moves over, slowly.
. let The crew looks at {x}, then at the clock, then works on.
. late {x} comes at seven. The others have been at it for an hour.
+ dock.locked You docked {x} for being late. {He}'s on time now, and locks {y} in.
+ let.others You let it pass when {x} was late. Today others came late too.
+ late.others You let {x} start late. Today others came late too.
+ late.longer You let {x} start late. {He} stays an hour longer every evening.`,
  apart: `
# x and y share a post and cannot stand each other. post the place
? a {x} and {y} are at it again. One of them's going to pick up something heavy.
? a I can't keep {x} and {y} at the same bench. They spit in each other's tea.
? a {x} and {y} haven't spoken for a week. They pass each other tools through me.
? q Can't you take {x} or {y} out of the {post}? How long do we have to listen to that?
? r {x} shouts, {y} shouts back, I stand in the middle, I've started dreaming about it.
? o Separate {x} and {y}. Or tell them to stop. From me they won't hear it.
? t {x}'s cup is broken. {y}'s stool is sawn through. That was only today.
? w {x} and {y} agree on one thing: the other one has to go.
! apart Put them on different shifts
! together They stay and get on
! talk Lock them in together
> apart I'll have to move three others for it.
> apart Good. {x} early, {y} late.
> together I'll tell them. From a distance.
> together Then I'll hide the hammers.
> talk In the store room, for an hour. I'll take the tools out.
> talk An hour in there. I'll stand by the door.
. apart {x} leaves as {y} comes. They look past each other at the door.
. apart The new list hangs at the {post}. Three people read it and swear.
. together {x} and {y} work side by side and count the hours.
. together {x} pushes the tool across. {y} takes it without looking up.
. talk {x} and {y} come out after an hour. Neither says what was said.
+ apart.tired You put {x} and {y} on different shifts. The rest of the crew works both.
+ apart.quiet You put {x} and {y} on different shifts. {x} asked today how {y} is.
+ together.fight You left {x} and {y} together. One of them has a split lip, the other a split hand.
+ together.peace You left {x} and {y} together. Today they lifted the same crate and both laughed.
+ talk.slipped You had {x} and {y} locked in together. A wrench has hit {y}. {x} says it slipped.
+ talk.laughed You had {x} and {y} locked in together. Today one of them made the other laugh.`,
  coat: `
# x and y are cold. The one at the depot asks
? a There's one winter coat left. {x} needs it, and {y} needs it. Whose is it?
? a One coat came with the crates. {x} goes about in a jacket. {y} goes about in a blanket.
? a I've got a coat here. Wool, no holes. {x} and {y} have both asked for it.
? q {x} or {y}? I've got one coat. Do I have to look at them while I say it?
? o One coat. {x} or {y}. Or let them draw for it.
? t Coats: one. {x}: a thin jacket. {y}: a blanket and string.
? w There's one good coat. It fits {x} and it fits {y}. That doesn't help me.
? k {x}'s lips are blue, and so are {y}'s. I'd give them mine, but then there'd be three of us.
! a {x} gets the coat
! b {y} gets the coat
! lots They draw lots
> a I'll put it by for {x}.
> a {x}. And I tell {y} it was too big.
> b I'll put it by for {y}.
> b {y}. And I tell {x} it was too big.
> lots Two matches, one short. I'll hold them.
> lots Then nobody can blame me. They will, though.
. a {x} buttons the coat up to the chin. {y} pulls the blanket tighter.
. b {y} buttons the coat up to the chin. {x} does up {his} jacket.
. lots Two matches in a fist. One of them is wearing the coat now.
+ a.cough You gave the coat to {x}. {y} has been coughing for two days.
+ a.lent You gave the coat to {x}. {y} is wearing it this morning. {x} has the evening.
+ b.cough You gave the coat to {y}. {x} has been coughing for two days.
+ b.lent You gave the coat to {y}. {x} is wearing it this morning. {y} has the evening.
+ lots.cough You had them draw for the coat. The one with the short match is ill.`,
  saw: `
# a guard asks. x is somebody the guard knows, seen at something forbidden. When, and at what, is not said
? a I saw {x} where {he} had no business being. I haven't written it down yet. Do I?
? a I ought to report {x}. I saw {him} doing what {he} shouldn't. But I like {him}. So I'm asking you.
? a I caught {x} up to something on my round. {He}'s always been decent to me. What do I write?
? q Did I see {x} on my round, or didn't I? {He} was up to something. You tell me.
? r It was {x}, I shone the lamp right in {his} face, and then I put it out. Do I report {him}?
? o Tell me what to write about {x}. {He} was where {he} shouldn't be. I'd rather it was somebody else.
? t Seen on my round: {x}, where nobody's allowed. Written down: nothing yet.
? k {x} was good to me once. Now I've seen {him} at something forbidden. I don't want to report {him}.
! saw Write it down
! not You saw nobody
! talk Tell {x} you saw {him}
> saw I'll write it. {He}'ll know it was me.
> saw All right. {His} name, and the time.
> not Then it was a quiet night.
> not Nobody. Good. I'll go home, then.
> talk I'll catch {him} on the stairs.
> talk I'll tell {him} once. As a friend.
. saw {w} writes for a long time. {x}'s name is in the book.
. not {w} tears a page out of {whis} book and puts it in the stove.
. talk {w} and {x} stand on the stairs. Only one of them talks.
+ saw.cut You had {w} write down {x}'s name. The two of them no longer say good morning.
+ not.debt You told {w} {whe} saw nobody. {x} left an egg on {whis} desk.
+ talk.back You had {w} talk to {x}. Somebody put a sack back at the depot door.
+ talk.warned You had {w} talk to {x}. Now {x} goes round by the farm when {w} is on duty.`,

  // LIGHT, BEDS, THE ILL
  lamp: `
# somebody who is afraid at night asks. x is a guard who stands at the depot, b the asker's block
? a Somebody walks on our stairs at night. Can {x} stand there, and not at the depot?
? a I heard steps outside our door again last night. Could {x} stand guard on the stairs?
? a Something happens every few days now. {x} guards the depot. Who guards our stairs?
? q Why does {x} stand at the depot all night? Who stands on our stairs, where people sleep?
? r There was somebody on our stairs last night, they were breathing, couldn't {x} stand there?
? o Put {x} on our stairs at night. The sacks can look after themselves.
? t At the depot at night: {x}. On our stairs at night: somebody. I don't know who.
? p It's only the stairs. But we're all a little afraid at night. Could you spare us {x}?
! stairs {x} guards the stairs
! both Half the night each
! depot {x} stays at the depot
> stairs Thank you. I'll put a chair out for {him}.
> stairs Then tonight I'll sleep.
> both Half a night is better than none.
> both And which half? Never mind. Thank you.
> depot Then I'll push the table against the door.
> depot All right. I'll keep listening.
. stairs {x} stands on the stairs. The doors stay shut.
. both {x} stands on the stairs until midnight, and then walks over to the depot.
. depot {w} pushes a table against the door.
+ stairs.theft You put {x} on the stairs. Three sacks are gone from the depot.
+ both.asleep You had {x} guard both. {He} was found asleep halfway between them.
+ depot.steps You left {x} at the depot. The steps stopped at {w}'s door, and went on.`,
  bed: `
# the nurse asks. x and y are both ill
? a I've got one bed left. {x} is burning, and {y} can't get {yhis} breath. Which one?
? a One bed. {x} is on the bench, {y} is on the floor beside {him}.
? a I have to send one of them home, {x} or {y}. I've only got the one bed.
? q {x} or {y}? Who gets the bed? And who tells the other one?
? r It's {x}, it's {y}, they're both bad, I've only got one bed, I can't do it by myself.
? o One bed. {x} or {y}. I need to know now.
? t Beds: one. {x}: fever. {y}: breath. Both since last night.
? k {x} says give it to {y}. {y} says give it to {x}. Please, you say it.
! a {x} gets the bed
! b {y} gets the bed
! floor Both here, on the floor
> a I'll put {x} to bed. {y} gets a blanket to take home.
> a {x}. I'll tell {y} it's only for tonight.
> b I'll put {y} to bed. {x} gets a blanket to take home.
> b {y}. I'll tell {x} it's only for tonight.
> floor Mattresses, then. I'll step over them.
> floor Both. I'll sleep another time.
. a {x} lies in the clinic. {y} is helped home, one step at a time.
. b {y} lies in the clinic. {x} is helped home, one step at a time.
. floor {x} and {y} lie on the floor of the clinic. {w} steps over them with the lamp.
+ a.home You gave the bed to {x}. At {y}'s they're all ill now.
+ a.up You gave the bed to {x}. {He} got up today and asked after {y}.
+ b.home You gave the bed to {y}. At {x}'s they're all ill now.
+ b.up You gave the bed to {y}. {yHe} got up today and asked after {x}.
+ floor.nurse You had {x} and {y} both kept in the clinic. Now {w} is coughing too.`,
  note: `
# the doctor asks. x is worn out
? a {x} wants a sick note. {He} isn't ill. {He}'s worn out. Do I sign it?
? a {x} asked me for three days in bed. There's no fever. There's nothing left of {him}, either.
? a I've got a form here for {x}. Under illness there's nothing I can write. Shall I sign?
? q Is tired an illness? {x} wants to know. So do I, before I sign.
? o Say yes or no to a sick note for {x}. No fever. {He} can hardly lift {his} arms.
? t {x}. Temperature: normal. Weight: less than last week. The form's on my desk.
? w There's nothing wrong with {x} but the work. {He} wants a sick note for that. Do I sign?
? k {x} fell asleep while I was listening to {his} heart. It isn't an illness. Let me sign.
! sign Sign for three days
! no No note
! day Sign for one day
> sign Three days. I'll write fever. It's the usual word.
> sign Good. I'll tell {him} to stay in.
> no Then {he} goes back in tomorrow.
> no All right. I'll give {him} some tea, at least.
> day One day. {He}'ll sleep right through it.
> day One, then. I'll write fever.
. sign {x} lies in bed in the middle of the day with {his} eyes open.
. sign {x}'s place is empty. The others do {his} share.
. no {x} folds the empty form and goes back to work.
. no {x} drinks {his} tea at the clinic door, slowly, until it's cold.
. day {x} sleeps for one day and is back the next.
+ sign.back You had {x}'s note signed. {He}'s back, and {he} whistles while {he} works.
+ sign.queue You had {x}'s note signed. This morning seven stood at the clinic, all of them tired.
+ no.fell You said no to {x}'s note. Today {he} went down at work.
+ no.goes You said no to {x}'s note. {He} still comes every day. {He} doesn't greet the doctor.
+ day.back You gave {x} one day. {He}'s back, and not rested.`,
  cough: `
# x is ill and at work. post the place
? a {x} is coughing and won't go home. At home {he} gets less bread. {He}'s been counting.
? a {x} coughs at the {post} all day. The others have begun to move away from {him}.
? a I can hear {x} from outside. {He} says it's dust. Do I send {him} home?
? q Who sends {x} home? {He} coughs on everything. But then who feeds {him}?
? r {x} coughs, everybody looks, {he} says it's nothing, and then {he} coughs again.
? o Get {x} out of the {post} or tell us to put up with it. {He} coughs all day.
? t {x}: forty coughs this morning. I counted. One cloth for all of us.
? k {x} turns {his} face away when {he} coughs, {he} does try. {He} can't live on a sick card.
! home Send {him} home, no bread
! stay {x} keeps working
! paid Send {him} home with bread
> home I'll tell {him}. {He}'ll say it's dust.
> home Without bread. All right. I'll say it's from you.
> stay Then {he} gets the place by the door.
> stay All right. I'll boil the cloths.
> paid With bread. Then {he}'ll go.
> paid Good. The others will want to know why.
. home {x} walks home with a cloth over {his} mouth and half a loaf.
. home {x}'s place at the {post} has been washed down twice.
. stay {x} works by the open door. The others keep their coats on.
. stay {x} coughs into {his} sleeve and works on.
. paid {x} is at home with bread.
+ home.hungry You sent {x} home. {He} stopped coughing. {He} hasn't had enough to eat since.
+ home.safe You sent {x} home. Nobody else at the {post} is coughing.
+ stay.others You kept {x} at work. Today four of them are coughing.
+ stay.dust You kept {x} at work. The cough is gone. Perhaps it was dust.
+ paid.others You sent {x} home with bread. Now somebody else coughs when the foreman passes.`,

  // THE DEAD, THE CELLS
  burial: `
# a relative of the dead asks, on the morning itself. x has died, y works with the asker
? a We're burying {x} at nine. My shift has started. Can I go?
? a {x} is being buried this morning. {y} says the work can't wait for that. Can it?
? a It's {x}'s burial at nine. {y} says somebody has to do my share. May I go?
? q Can I go to {x}'s burial? It's at nine. {y} says we're too few as it is.
? r They're burying {x}, it's at nine, I can't be at work, I can't just be at work at nine.
? o Let me go and bury {x}. It's at nine. After that I'll work.
? t Nine o'clock: {x}'s burial. Six o'clock: my shift. I can't be at both.
? p Forgive me for asking. {x} is buried at nine. Might I go? It wouldn't take long.
! half Go, and be back by noon
! all The whole shift goes along
! after You stay at work
> half Thank you. I'll be back by noon.
> half The morning. That's enough. {He} didn't like fuss.
> all Everybody? {He}'d have been embarrassed.
> all Thank you. I'll tell them.
> after Then they'll bury {him} without me.
> after I see. I'll take my cap off at nine.
. half {w} throws the first earth, and is at work by noon.
. all The machines stop. The whole shift stands behind {w}.
. after At nine {w} stops for a moment and takes off {whis} cap.
+ half.count You let {w} go and bury {x}. {y} did {whis} share and hasn't mentioned it.
+ all.signed You let the whole shift go to {x}'s burial. {y} had to sign for the lost morning.
+ after.earth You kept {w} at work while they buried {x}. {wHe} went to the grave after dark.`,
  'cell-visit': `
# x is in the cells. Somebody close asks
? a {x} is in the cells. Let me see {him}. Five minutes.
? a I only want to see if {x} is all right. They won't tell me anything at the door of the cells.
? a I've got a loaf for {x}, in the cells. Will somebody take it, or can I bring it to {him}?
? q Can I go into the cells, to {x}? Is {he} eating? Does {he} know I'm out here?
? r Let me see {x}, in the cells, just through the door, I won't say a word, I only want to look.
? o Let me into the cells, to {x}. Put a guard next to me if you like.
? t For {x}, in the cells: one loaf, one jumper. The guard says he can't take them.
? k {x} is in the cells and I'm out here. Let me see {him}. Just once.
! visit Five minutes with {x}
! parcel Bread, but no visit
! no Nobody goes in
> visit Now? I'll run.
> visit Thank you. I won't cry in front of {him}.
> parcel I'll put a note in. No. No note.
> parcel All right. Tell {him} it's from me.
> no Then I'll sit outside. Perhaps {he} hears me.
> no Tomorrow I'll ask again.
. visit {w} and {x} sit on either side of the bars and hold hands through them.
. visit {w} comes out of the cells and stands still for a while.
. parcel A guard cuts the loaf open, looks inside and takes it in.
. no {w} sits on the step of the police until it gets dark.
+ visit.word You let {w} in to {x}. Now there are seven at the door, and each wants five minutes.
+ parcel.cloth You allowed bread for {x}. The cloth came back from the cells, folded.
+ no.step You let nobody in to {x}. {w} sits on the step there every evening.`,

  // EVENINGS
  hall: `
# thing an accordion, or nothing
? a It's so cold and dark at home. Could we have the hall tonight? With the lamps on?
? a A few of us want to sit in the hall this evening. We'd need light. Otherwise we'll sing in the dark.
? a I've got my {thing}. They've got nothing to do but freeze. Give us the hall for one evening.
? q Can we use the hall tonight? Is there enough power for two lamps and a bit of dancing?
? r Just one evening, just the hall, everybody's sitting at home in the dark, just tonight.
? o Open the hall tonight. And leave the lamps on. People need to see each other.
? t The hall: forty chairs, one stove. Tonight: nobody in it.
? w We'd like the hall tonight. We're going to be cheerful. Send a guard if you're worried.
! light With the lamps on
! dark Yes, but no lamps
! no Not tonight
> light I'll tell the stairs. All four.
> light Lamps! Then I'll have to wash.
> dark In the dark. Then nobody sees who's dancing.
> dark Good enough. We know the songs.
> no Then we'll sit at home and listen to the pipes.
> no Not tonight. I'll ask on a warmer day.
. light The windows of the hall are bright. You can hear feet on the boards.
. dark Singing from the hall. There isn't a single light in the windows.
. no The hall is locked. Somebody tries the handle and goes home.
+ light.power You left the lamps on in the hall. The next evening two blocks were dark.
+ light.hum You left the lamps on in the hall. At the bench they're still humming.
+ dark.closer You gave them the hall in the dark. Since then two of them walk home together.
+ no.home You kept the hall shut. They met on the stairs instead, with the door closed.`,
  names: `
# x is the asker's dead. n names
? a I'd like to read out the names. Everybody who died here. {x} is one of them.
? a Nobody says {x}'s name any more. I want to say it out loud. That one and the others.
? a I've written them all down, {x} too. {n} names. I want to stand up and read them.
? q Is it forbidden to read out names? {x}, and the others. There are {n} of them.
? r I want to say {x}'s name in front of everybody, just the name, I won't say anything else.
? o Let me read the names. {n} of them. It takes two minutes.
? t A sheet of paper. {n} names. {x} is third from the top.
? k I say {x}'s name at night, into the pillow. I'd like to say it standing up.
! square Read them in the square
! hall Read them in the hall
! no No reading
> square In the square. I'll have to speak up.
> square Thank you. I'll do it before the queue moves.
> hall The hall. Whoever wants to come will come.
> hall Good. With the door shut, then.
> no Then I'll go on saying them at home.
> no It's only names.
. square {w} stands in the square with a sheet of paper. The queue has gone quiet.
. hall The hall is full. {w} reads, and somebody says the next name before {whe} does.
. no {w} folds the sheet and puts it inside {whis} coat.
+ square.wall You let {w} read the names in the square. This morning they were on the depot wall.
+ square.calm You let {w} read the names in the square. People take their hats off there now.
+ hall.again You gave {w} the hall for the names. They want to do it every week.
+ no.wall You said no to the names. This morning they were on the depot wall.`,

  // THINGS, DEBTS, CHILDREN
  window: `
# somebody from the depot asks. x threw the stone, n the child's age
? a {x} threw a stone through the depot window. {He}'s {n}. What do we do with {him}?
? a The depot window is broken. It was {x}. {He} says it slipped. The stone, that is.
? a I've got {x} here by the collar. {n} years old. One stone, one window.
? q What does a window cost when it was {x}? {He}'s {n}. Who pays for it?
? o Tell me what to do with {x}. The window's gone and it's snowing on the flour.
? t One window. One stone. {x}, {n} years old. No glass left in the store.
? w {x} hit the depot window from thirty metres. {He}'s {n}. I couldn't have done it.
? k {x} is crying so much {he} can't tell me why {he} did it. {He}'s only {n}.
! work {x} works it off
! pay The family pays in bread
! let Let {him} go
> work {He} can start tomorrow, with the potatoes.
> work A week at the depot. I'll keep an eye on {him}.
> pay I'll go to the family. I'd rather not.
> pay In bread, then. Glass is dearer.
> let Off {he} goes, then. I'll find a board.
> let All right. {He}'ll be running before I've let go.
. work {x} sorts potatoes at the depot. The other children watch from the corner.
. pay {x}'s family puts a loaf on the counter. {x} looks at the floor.
. let {x} runs. There's a board where the window was.
+ work.stays You had {x} work it off. The week is over, and {he} still comes to help.
+ work.stone You had {x} work it off. Last night another window went.
+ pay.home You had {x}'s family pay. {x} has not been seen playing since.
+ let.again You let {x} go. Now they throw stones for bets.
+ let.board You let {x} go. Somebody has painted a sun on the board.`,
  teach: `
# an old hand asks. x is a child, post what the asker knows
? a The machine in the hall teaches them sums. I'd like to show them how to mend something.
? a Let me have the children for an hour. {x} asked me what a valve is. Nobody had told {him}.
? a I know the {post}, and when I'm gone nobody will. Let me show {x} and the others.
? q Can I show the children something real? {x} is {n} and has never held a spanner.
? r They've never held a tool, {x} asked me what one is for, can I show them, just an hour?
? o Give me the children for an hour a day. The machine can wait.
? t One spanner, one valve, one hour a day. I'd teach {x} and the others.
? w The machine in the hall has taught {x} eleven rivers. I'd like to show {him} a tap.
! yes An hour every day
! no Lessons stay as they are
! sunday On Sundays only
> yes I'll bring the small spanners.
> yes Good. Tell them to wear something old.
> no Then they'll go on with their sums.
> no All right. {x} knows where I live.
> sunday Sundays, then. I don't sleep long anyway.
> sunday Once a week. Then we'd better start this Sunday.
. yes Six children stand round {w}. {x} is allowed to hold the spanner.
. yes There's oil on the school floor. {w} is on {whis} knees with {x}.
. no The children repeat after the machine. {w} stands at the door for a while.
. no {w} puts the small spanners back in the box.
. sunday {w} and {x} bend over a pipe on Sunday morning.
+ yes.mends You let {w} teach the children. {x} has mended the pump in the yard.
+ yes.thumb You let {w} teach the children. {x} has a blue thumb and shows it to everybody.
+ no.secret You kept the lessons as they were. {x} goes to {w} after dark, with a spanner up {his} sleeve.
+ no.lost You kept the lessons as they were. Today a tap broke, and {w} was ill, and nobody knew.
+ sunday.hears You gave {w} the Sundays. {x} heard the pump go wrong before the gauge did.`,
  stash: `
# x cooks well every night. A neighbour from the same stairs asks
? a They fry onions at {x}'s every night. Where does {he} get onions?
? a {x} has food at home. A lot of it. I can smell it. I thought you ought to know.
? a We go to bed hungry, and {x} fries onions. The whole stairs can smell it.
? q Why does {x} have onions, and we've got crumbs? Is somebody going to ask {him}?
? r I don't want to say it, it's {x}, there are jars in there, please don't say it was me.
? o Look in {x}'s cupboard. Or tell {him} to share. But do something.
? t Supper at {x}'s: onions, every night. Supper at ours: water with a leaf in it.
? w {x} has put on weight. It's a rare thing. You should go and look in {his} cupboard.
! search Search {x}'s flat
! share {x} cooks for the stairs
! nothing Do nothing
> search When they come, I'd rather not be at home.
> search Good. You didn't hear it from me.
> share {He} won't like it. The stairs will.
> share Then I'll bring a spoon.
> nothing Nothing. I see. Then I didn't smell anything.
> nothing All right. I've said it.
. search They carry jars down the stairs. {x} stands barefoot in the door.
. share {x} puts the pot on the landing. People come with spoons.
. nothing It smells of onions outside {x}'s door. {w} goes past slowly.
+ search.told You had {x}'s flat searched. {He} has asked at every door who talked.
+ share.empty You had {x} cook for the stairs. They still come, and there's nothing left.
+ nothing.loud You did nothing about {x}'s onions. {w} talks about them in the queue.`,
  debt: `
# the lender asks. x borrowed, n loaves
? a I lent {x} bread. {n} loaves. {He} was going to pay it back on Monday. We're hungry now.
? a {x} owes me {n} loaves. {He} crosses the square when {he} sees me.
? a I don't want trouble with {x}. I just want my {n} loaves.
? q When does {x} give me back my {n} loaves? Do you do that, or do I?
? r {x} borrowed {n} loaves, said Monday, then it was Friday, and we've got nothing.
? o Make {x} pay. {n} loaves. {He} gave {his} word.
? t Lent to {x}: {n} loaves. Returned: none.
? w {x} owes me {n} loaves. {He} asked after my health. That's when I knew.
! pay {x} pays now
! wait {x} gets more time
! office The depot pays it
> pay Today? Then I'll wait at home.
> pay Good. I didn't want to have to say it to {him}.
> wait Time. Yes. We can eat that.
> wait A few days, then. Not more.
> office From the depot? Then I won't say no.
> office Thank you. Does {x} know?
. pay {x} puts bread on {w}'s table, all {he} has, and goes.
. wait {w} and {x} meet on the stairs. {x} says soon.
. office The depot writes {n} loaves in the book. {w} carries them home in daylight.
+ pay.hungry You had {x} pay at once. At {x}'s there's no light and no supper.
+ pay.friends You had {x} pay at once. {w} brought one of the loaves back.
+ wait.paid You gave {x} time. Today {he} paid, down to the last slice.
+ wait.never You gave {x} time. {w} doesn't lend to anybody now.
+ office.more You had the depot pay {x}'s debt. There were five at the counter today who are owed bread.`,
  'coat-back': `
# x bought it from the asker's home for bread. thing without "my": winter coat, good boots, father's watch, grandmother's silver spoons. Never "it" or "them" for it
? a We were hungry and sold {x} my {thing} for bread. I want that undone.
? a I had to part with my {thing}, for bread. {x} won't hear of giving anything back.
? a My {thing} went to {x} for one loaf. The loaf's eaten. Can I still change my mind?
? q {x} got my {thing} for one loaf. Is that a fair price? Can I undo it?
? r I shouldn't have done it, my {thing}, for a loaf, and {x} won't even talk about it.
? o Get me my {thing} back from {x}. I'll pay the loaf back when I can.
? t What I had: my {thing}. What I got: a loaf. Who has the better of it: {x}.
? w {x} is very pleased with my {thing}. I was pleased with the loaf, too. For one evening.
! back Undo the sale
! lend Yours on Sundays
! kept Sold is sold
> back I'll take {him} a loaf for it. When I have one.
> back Thank you. I'll go over before {he} hears it from others.
> lend Sundays. That's more than I have now.
> lend One day in seven. All right.
> kept A sale's a sale. I know. I know.
> kept Then I'll look the other way in the queue.
. back {x} hands it over at the door and doesn't say a word.
. lend {w} knocks at {x}'s door on Sunday morning, very early.
. kept {w} stands at {x}'s door, and doesn't knock.
+ back.market You had {x} give it back. {He} doesn't buy anything from anybody now.
+ lend.tea You gave {w} the Sundays. {x} makes tea when {whe} brings it back.
+ kept.window You let {x} keep it. {w} walks past {his} window every evening.`,
  alone: `
# a child with no grown-up at home asks. x and y are grown-ups who would take the child in
? a There's nobody grown-up at our place any more. {x} says I can come. {y} says it too.
? a I'm on my own at home. I can cook soup. Do I have to go to {x}, or to {y}?
? a I can stay with {x}, or with {y}. Or I stay at home. I've got the key.
? q Where do I live now? {x} asked me, and {y} asked me. Can't I stay at home?
? r I'm not scared, only at night, {x} says come, {y} says come, and I don't know.
? o Tell me where to go. {x} or {y}. Or let me stay at home.
? t At home: me. At {x}'s there's a bed. At {y}'s there's a bed.
? k {x} is nice. {y} is nice too. But somebody has to be at home if they come back.
! a Go to {x}
! b Go to {y}
! home Stay at home
> a To {x}. Can I bring my pillow?
> a All right. I'll bring the pot.
> b To {y}. Can I bring my pillow?
> b All right. I'll bring the pot.
> home Good. I'll lock the door. I know how.
> home Then I'll make soup.
. a {w} stands in {x}'s door with a pillow and a pot.
. b {w} stands in {y}'s door with a pillow and a pot.
. home {w} locks the door from inside, and cooks.
+ a.shoes You sent {w} to {x}. {wHis} shoes stand beside the others there.
+ b.shoes You sent {w} to {y}. {wHis} shoes stand beside the others there.
+ home.bread You let {w} stay at home. Somebody leaves bread at the door every evening.`,

  // THEY COME BACK
  'swap-back': `
# the one who was moved asks. x has the post now. post where the asker is, ypost where the asker was
? a You sent me to the {post} so that {x} could be near home. I'd like to go back now.
? a I've done my days at the {post}. For {x}. Can we change back?
? a You remember, {x} got my place in the {ypost}. I haven't complained. Now I'm complaining.
? q How long am I at the {post} for {x}'s sake? Did anybody write that down?
? o Give me back my place in the {ypost}. {x} has had it long enough.
? t You swapped {x} and me. I've worn through a pair of soles since. I want my place back.
? w You gave {x} my place. I've got to know the {post} well. We don't suit each other.
! back They change back
! stay It stays as it is
! month A few more days
> back Good. I'll tell {x}. I'm not looking forward to it.
> back Thank you. Then I'll fetch my cup.
> stay For how long? No. Don't tell me.
> stay Then I'll need new boots.
> month A few days. I'll count them.
> month A few more. Then I'll ask again.
. back {w} is back in the {ypost}. {x} carries {his} things out without a word.
. stay {w} walks to the {post}. {whe} doesn't look at {x} on the way.
. month {w} ties a scarf round {whis} back and goes out again.
+ back.alone You let {w} change back. {x} runs home at noon now, all the way, and back again.
+ stay.sour You left {w} at the {post}. {whe} has stopped speaking to {x}, and to the office.
+ month.brick You asked {w} for a few more days. {x} brings {whim} a hot brick for the back.`,
  owes: `
# the one who was let off asks. x is the guard who saw it
? a {x} saw me that night, and you told {him} to forget it. Now {he} wants bread from me for it.
? a You let me off that night. {x} says it was {him}, and that it costs me half my bread.
? a {x} comes to my door and wants bread, or {he}'ll tell what {he} saw that night. What do I do?
? q You told {x} to forget what {he} saw. So why do I have to pay {him} bread for it?
? r {x} wants bread or {he}'ll tell, any time, {he} says, and I only did it the once.
? o Tell {x} to stop asking me for bread. You let me off, not {him}.
? t What {x} saw that night: me. What {he} wants for not telling: half my bread.
! guard {x} loses the post
! pay Pay {him}
! stop Tell {x} to stop
> guard Then {he}'ll have time to remember.
> guard Good. I'll lock my door, all the same.
> pay Then I'm working for {x} now.
> pay All right. I thought you'd say something else.
> stop Will {he} listen? To you, perhaps.
> stop Thank you. Say it so that others hear it.
. guard {x} puts the armband on the table. There's a lighter stripe on {his} sleeve.
. pay On Friday {x} is at the door. {w} hands {him} the bread wrapped in paper.
. stop {x} comes out of the office with a red face and walks past {w}.
+ guard.told You took the post from {x}. Now {he} tells everybody what {he} saw that night.
+ pay.more You had {w} pay {x}. The price has gone up.
+ stop.ends You told {x} to stop. {w}'s door stayed quiet on Friday.
+ stop.book You told {x} to stop. {w}'s name is in the guards' book after all.`,
  'light-post': `
# the one who lost two fingers at the press asks. x counts sacks at the depot
? a The press took two of my fingers. I can't hold a hammer. I can count. Could I swap with {x}?
? a I can't do the press any more, with this hand. {x} counts sacks. I could do that.
? a You know about my hand. {x} has ten fingers and a job that needs none. Can we swap?
? q What do I do now, with three fingers on this hand? Could I count sacks, and {x} go to the press?
? o Give me {x}'s post at the depot. You can't work a press with this hand.
? t Fingers on this hand: three. The press takes both hands. {x}'s job takes a pencil.
? k I still hear the press at night. I can't go back to it. Could I have {x}'s place at the depot?
! door Swap with {x}
! bread Stay home, with bread
! press Stay at the press
> door Thank you. I'll tell {x} to keep {his} elbows in.
> door Counting. I can do that.
> bread At home? And what do I do with the other hand?
> bread Bread for nothing. All right.
> press Then I'll do it with the left.
> press With this hand. All right.
. door {w} counts sacks. {x} stands at the press.
. bread {w} sits at home and turns {whis} hand over on the table.
. press {w} stands at the press and does it all with the left.
+ door.counts You had {w} swap with {x}. {wHe} found two sacks that had been counted twice.
+ bread.window You gave {w} bread to stay at home. {wHe} stands at the workshop window in the evening.
+ press.glove You kept {w} at the press. {wHe} has stuffed two fingers of the glove with wool.`,
  gift: `
# somebody who was helped asks. thing the present, with its article: a jar of beets
? a You helped us. I've brought you something. It's only {thing}. Please take it.
? a You helped us. This is for you. It's {thing}. Nobody saw me bring it.
? a We talked about it at home. We want you to have {thing}.
? q Are you allowed to take {thing}? You helped us. Nobody would have to know.
? r I just wanted to, you did so much for us, it's only {thing}, don't say no.
? o Take {thing}. We don't like owing anything.
? t {thing}. For you, because you helped us. We had two.
? p I don't know if it's proper. You were good to us. Would you accept {thing}?
? k You were kind to us, so I've brought {thing}. I'd be sad if you sent me home with it.
! take Take it
! depot Give it to the depot
! return Give it back
> take I'm so glad. Don't put it in the window.
> take Good. Then we're even.
> depot To the depot. Oh. Well, it's yours now.
> depot Then everybody gets a crumb of it.
> return Then I'll have to carry it home again.
> return You could've just taken it.
. take {w} goes home with an empty bag and swings it.
. depot The clerk writes it in the book. {w} reads the line twice.
. return {w} goes home with the bag held close, so that nobody sees it's still full.
+ take.seen You took {w}'s present. Now others come with something under their coat.
+ take.asks You took {w}'s present. Today {whe} asked for a small favour.
+ depot.proud You gave {w}'s present to the depot. {whe} tells everybody whose it was.
+ return.hurt You gave {w} the present back. {whe} has walked round the office ever since.`,
  again: `
# somebody who came off worse in an earlier decision asks. thing is what it was about: the coat, the post, the hour, the bed
? a You decided about {thing}, and I came off worse. I kept quiet. Is there something for me now?
? a I said nothing when you decided about {thing}. It cost me. Could I have a loaf for it?
? a It's about {thing}. That went against me. I've waited and kept quiet. Do I get anything?
? q Do you remember {thing}? I was the one who lost by it. Do I get something for that?
? r It's {thing}, I didn't say anything then, but we've been short since, is there anything?
? o Give me something for {thing}. I was the one who paid for it.
? t {thing}: the others were helped. I wasn't. One loaf would do.
? p I don't like to bring up {thing} again. But it did cost me. Might there be a loaf for me?
? w I took it very well, the business with {thing}. Is there bread for people who take it well?
! bread A loaf from the depot
! word Not yet. I'll remember it
! no No
> bread Thank you. I nearly didn't come.
> bread A loaf. Then I'll say no more about it.
> word You'll remember. Good. I'll remember too.
> word All right. Then I'll ask at the depot in a few days.
> no Then I know now.
> no Thank you for telling me, at least.
. bread {w} carries the bread home with both arms round it.
. word {w} says it over to {whimself} on the stairs, word for word.
. no {w} closes the door of the office very softly.
+ bread.others You gave {w} a loaf. Now others come and say they've waited too.
+ word.asks You told {w} you'd remember. {wHe} asks at the depot every day.
+ no.tells You said no to {w}. {wHe} tells it in the queue, from the beginning.`,
};
