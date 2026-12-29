// Causes, prices and endings: the lines that keep a story together. Notation as in days.js.
// v is the person who was named to the police, why is what it was about.
export default {
  'arrest.why': `
They say it was {why}.
It was {why}. That's what they told me.
All this for {why}.
I asked what {x} did. {why}, they said.
{x}? It was {why}. It's on the form.
It says {why} on the form. I read it upside down.`,
  'arrest.why.none': `
They won't say what for. They just say {x}'s name.
I asked what {x} did. They said I'd know.
Somebody wrote something about {x}. That's all I got.
There was a letter about {x}. No name on it.`,
  'arrest.again': `
They've got {x} again.
{x} was home for days. Now they've got {him} back.
They came for {x} again. {He} had {his} coat on already.
I'd only just washed {x}'s shirt. They've got {him} again.`,
  'inform.about': `
It's {x}. It's about {why}.
{x}. You're looking for whoever did it. {why}.
I know who it was. {why}. It was {x}.
You want {x}. For {why}.
It's about {why}. I'd ask {x}.`,
  'inform.nothing': `
I told them about {x}. They never came for {him}.
They never went to {x}'s. I looked out every night.
I gave them {x}'s name, and nothing. {He} still says hello.
Do you think they lost it? What I said about {x}?`,
  'inform.kept': `
Nobody's asked me who wrote about {x}.
It was me who gave them {x}. Now you know.
I got a loaf for {x}. One loaf.
{x} still says good morning to me. I can't stand it.
I keep thinking {x}'s going to ask me.`,
  'informer.told.about': `
It was {x} who gave them {v}.
{x} wrote the letter about {v}.
You know who they got {v} from? {x}.
It wasn't the office found {v} out. It was {x}.
{x} had white bread the week they took {v}.
Ask {x} what {he} got for {v}.
{x} sat in there an hour. Then they came for {v}.
{x} gave them {v}, and still eats with us.
That was {x}'s writing. On the letter about {v}.`,
  'informer.faced.about': `
It was you who gave them {v}. / Who says so?
What did you get for {v}, {l}? A loaf?
You wrote about {v}. I've seen the letter.
Look at me, {l}. Did you give them {v}? / No.
Why {v}, {l}? What did {v} ever do to you?
I know it was you, {l}. About {v}.`,
  'informer.faced.me': `
It was you who wrote about me. / Who says so?
What did you get for me, {l}? A loaf?
They read me your letter, {l}. All of it.
You sent me down there. You. / I had to.
You could have come to me first, {l}.
Did you sign it, {l}? The one about me?`,
  'confession.told': `
It was me who gave them your name, {l}.
{l}, I wrote that letter. The one about you.
You keep asking who told them. It was me.
I got a loaf for your name. I've come to say it.`,
  'confession.bread': `
It was me who took your bread, {l}.
The loaf you missed. That was me, {l}.
You blamed the wrong one, {l}. I took it.`,
  'theft.quiet': `
Nobody ever missed that sack.
They've stopped counting. I could go again.
I go past the depot and nobody even looks.
That sack's gone and nobody's asked. Not once.`,
  better: `
{x} ate a whole bowl today.
{x}'s up. {He} did the stairs, both ways.
{x}'s been shouting at everyone. {He}'s better.
The fever's gone. {x} asked what's for supper.
{x}'s back on {his} feet. Thin, but on {his} feet.`,
  'better.self': `
I walked to the pump and back. On my own.
I'm hungry. That's good, isn't it?
It's gone. I slept right through.
Give me my boots. I'm going in tomorrow.`,
  'loan.paid': `
Here's your bread back. All of it.
That's us even, {l}.
I said I'd bring it. Count it if you like.
I owed you bread. There it is.`,
  'attack.quiet': `
{x} nods to me now. After what {he} did.
I can see out of it again. {x} walked straight past.
I go round by the yard, so I don't meet {x}.
{x}'s never said sorry. I've stopped waiting.`,
  'gone.after': `
No word from {x}. Would there be?
If {x} was dead they'd have told us. Wouldn't they?
I still leave the door on the latch for {x}.
I dreamt {x} wrote. It was just a list of food.
Somebody said they saw a light out there. {x}, maybe.`,
  'death.cells': `
{x} died in there. They told me at the hatch.
They gave me {x}'s belt and a form.
{x}'s dead. They say {he} was ill. {He} wasn't ill.
I took {x} some bread. They said {he} won't need it.`,
  'promotion.desk': `
{y}'s coat is still on the hook. What do I do with it?
I got {y}'s job. {y}'s cup's still on the desk.
Everybody looks at me as if I did it to {y}.
That's {y}'s chair I'm sitting in. I know it is.`,
  'blackmail.about': `
I know about {why}, {l}. I needn't, though.
{why}, {l}. Half yours, and I forget it.
What's it worth, {l}? If nobody hears about {why}?
You and I both know about {why}. Bring me a loaf.`,

  // The last days. Nobody knows that they are the last.
  'last.dead': `
{x}'s card came back. They'd stamped it.
I said {x}'s name today and nobody looked up.
I gave {x}'s coat away. It was only hanging there.
Somebody's got {x}'s place in the queue now.
I made tea for {x} this morning. Out of habit.
I walked past {x}'s door. There's washing up already.`,
  'last.gone': `
I don't think {x}'s coming back.
They've given {x}'s bed to somebody.
I've stopped looking at the fence. For {x}, I mean.
{x} would have sent something. If there was a way.
Do you think {x}'s warm, wherever it is?`,
  'last.held': `
They've still got {x}. {n} nights.
I'll go down again tomorrow. For {x}.
They've stopped taking bread in for {x}.
I asked about {x}. They said, who?
Leave {x}'s place. I know. Leave it anyway.`,
  'last.lost': `
I don't lay a place for {x} any more.
I've got {x}'s boots on. They're too big.
I still tell {x} things. On the stairs.
It was {x}'s turn to do the stairs today.
I'd have liked {x} to see this snow.`,
  'last.waits': `
I'm not moving house. {x} wouldn't find us.
I've put {x}'s supper on the stove. In case.
They say {x} might be out by spring.
I go past the gate every morning. For {x}.`,
  'last.back': `
I still wake up when they do the count.
They could come again tomorrow. I keep my boots by the bed.
I sleep on the floor now. I can't get used to the bed.
Nobody asks me about it any more.
I don't walk past the station. I go round.`,
  'last.ill': `
I'll be up tomorrow. I said that yesterday, didn't I?
I'd like to go down to the yard once. Just to stand.
Will you do my shift again? Just the one.
You needn't sit there. I'm not going anywhere.`,
  'last.hungry': `
Is it tomorrow we get bread, or was that today?
I've made another hole in my belt.
I had a dream I was full. I was furious when I woke.
We'll manage. We always say that, don't we?`,
  'last.plain': `
Same again tomorrow, then.
It's not been so bad, has it? / Hasn't it?
What did we do today? / Same as yesterday.
Go up. I'll stand here a bit longer.
Remember when that lamp worked?
I thought something would have happened by now.
Do you ever think of doing something else? / Like what?`,
  'last.child': `
*Is it going to be like this when I'm big?
*I'm going to be a guard. Then I'll have the keys.
*Can we do something tomorrow? / Like what?
*I've grown out of my boots.`,

  // The first word of something has to be plain.
  'arrest.first': `
They've arrested {x}.
The police came for {x} last night.
They've got {x}. Two of them, up the stairs.
They took {x} away. In front of everybody.
{x}'s been arrested. I saw the lamp go past.
{x} was arrested. They let {him} get {his} shoes.
They came for {x}. I heard the boots.
*They took {x}.
*The police have got {x}.`,
  'death.first': `
{x} died last night.
{x}'s dead. Did you know?
{x} died. I thought you'd have heard.
{x}'s dead. They've taken the card back.
They carried {x} out this morning. {He}'s dead.
We've lost {x}.
{x} didn't wake up. They sent somebody for {him}.
{x}'s dead, {l}. Sit down.
*{x} died.
*{x}'s dead. I'm not supposed to say.`,
  'escape.first': `
{x}'s gone. Out through the fence.
{x} wasn't there this morning. {He}'s got out.
{x} got out last night. {He} didn't tell anyone.`,
  'accident.first': `
{x} got hurt at work. It's bad.
The machine caught {x}. Did you hear?
{x} was hurt this morning. They had to stop the line.`,
  'attack.first': `
Somebody beat up {x}. Behind the bins.
They gave {x} a beating. {He} can hardly see.
{x} got beaten up last night. Nobody did a thing.`,
  'theft.first': `
I got some flour out. Don't ask how. Shut the door.
It's from the depot. Nobody saw me. Eat.
I took a loaf. I'll do it again if I have to.
There was a sack open. I took what I could carry.
I stole it. There. Now eat.`,
  'theft.told.first': `
I saw {x} take a sack.
{x}'s been stealing from the depot. I saw it.
{x} had bread under {his} coat. Two loaves.
Somebody's taking flour, and it's {x}.`,
  'hoard.first': `
I've put some bread behind the stove. For later.
There's flour under that board. Nobody's to know.
I've started keeping some back. It's in the clock.
I hid two loaves. Don't look at me like that.`,
  'loan.first': `
Can you lend us some bread, {l}? Till the end of the week.
Have you got a loaf to spare? I'd pay you back.
We're out, {l}. Could you lend me something?`,
  'promotion.first': `
They've made me foreman. Me.
I'm to run it from tomorrow. The whole shift.
They've given me {y}'s job.
It's my shift now. That's what the paper says.`,
  'petition.first': `
I'm going to write to the office about the bread.
I've written to them. I asked for more bread.
If I ask them properly they might send more.`,
  'death.why': `
It was {why}, with {x}. They won't write that.
{x} needn't have died. It was {why}.
What did {x} die of? / {why}.
It was {why} that took {x}.`,
  'affair.seen': `
{x} was at {y}'s again. With the door shut.
I saw {x} and {y} by the pump. Laughing. In this cold.
{x}'s got somebody. It's {y}, if you ask me.
{x} goes up to {y}'s when the lamps go out.`,

  'dial.first': `
The {dial}'s wrong. I'd swear to it.
Don't trust the {dial}. It's been giving wrong numbers.
That {dial} says one thing and my eyes say another.`,

  // What became of the small matters.
  'last.medal': `
I've still got that medal. The tin one.`,
  'last.loaf': `
I count the bread twice now. Before I leave the counter.`,
  'last.queue': `
I was first in the line today. I said good morning.`,
  'last.square': `
A hundred and sixty steps. I could do it asleep.`,
  'last.glove': `
I've got a drawer full of things that aren't mine.`,
  'last.chair': `
I like it with less in. You can hear yourself walk.`,
  'last.trolleys': `
They still go round by my arrows. Look at the floor.`,
  'last.desk': `
That lamp's still on over the desk. I looked.`,
  'last.dog': `
I put the bowl out again. For the dog.`,
  'last.knocks': `
I knock before I go to sleep now. Four times.`,
  'last.rota': `
It's his turn again on Thursday. I'll do it.`,
  'last.receipt': `
I never did sign for that coat. Not with my own name.`,
  'last.tap': `
It's still dripping. I've got used to it.`,
  'last.clock': `
The clock's still four hours slow. Leave it.`,
  'last.whistle': `
I've got that tune in my head again. All four bars.`,
  'last.window': `
There was sun on that wall today. Ten minutes.`,
  'last.spelling': `
I spelled my own name wrong today. Without thinking.`,
  'last.soup': `
I'll make that soup again on Sunday. If there's salt.`,
  'last.bet': `
Somebody ought to see to that lamp in the yard.`,
  'last.unread': `
That's my name there, isn't it? I can read that bit.
They put up a new notice. I just nodded.`,
  'last.letters': `
I've written back to my brother. It's a long one.
There's been no letter this week. The road's bad.`,
  'last.boss': `
It's my chair now. I still knock before I go in.
I tell them what to do and they do it. That's all it is.
Nobody sits with me at dinner. It comes with the job.`,
  'last.taker': `
I counted what's behind the stove. It'll do till spring.
I went past the depot today. I kept my hands in my pockets.`,
  'last.pair': `
I won't be late tonight. I said I won't.
You didn't ask where I was. / No.`,
};
