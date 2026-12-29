// Causes, prices and endings: the lines that keep a story together. Notation as in days.js.
// v is the person who was named to the police, why is what it was about.
export default {
  'arrest.why': `
They say it was {why}.
It was {why}. That's what they told me.
All this for {why}.
I asked what {x} did. {why}, they said.
{x}? It was {why}. It's on the form.
It says {why} on the form. I read it upside down.
{why}. That's all it took.
They read it out to me. {why}, and then a stamp.
{why}, they say. Does that sound like {x} to you?
I had to ask three people. It was {why}.
He told me at the hatch. {why}. Next, please.
They told me in the corridor. {why}.
Is that all it is, with {x}? {why}?
It's {why}. He showed me the line.
{why}, with {x}. He said it as if I'd know.
So it was {why}. I'd have thought {x} had more sense.
I read it upside down. {why}. Then he moved his arm.`,
  'arrest.why.none': `
They won't say what for. They just say {x}'s name.
I asked what {x} did. They said I'd know.
Somebody wrote something about {x}. That's all I got.
There was a letter about {x}. No name on it.
What did {x} do? / They're finding out.
It just says "{x}" and the date. Nothing else.
I asked them what for. He offered me a chair.
They won't say what it is with {x}. They were very polite.
Did they say why? / They said when.
What's {x} in for? / Tuesday, he said.
He looked for {x}'s paper. There wasn't one. He shrugged.
Nobody's written down why. I asked for {x} by name.`,
  'arrest.again': `
They've got {x} again.
{x} was home for days. Now they've got {him} back.
They came for {x} again. {He} had {his} coat on already.
I'd only just washed {x}'s shirt. They've got {him} again.
They've come back for {x}. It's the second time.
{x} hadn't even unpacked. They've taken {him} again.
Same two guards. Same time of night. {x} again.
They've got {x} in there again. I've still got the form.`,
  'inform.about': `
It's {x}. It's about {why}.
{x}. You're looking for whoever did it. {why}.
I know who it was. {why}. It was {x}.
You want {x}. For {why}.
It's about {why}. I'd ask {x}.
It's about {why}. I don't like saying it. {x}.
Has anybody told you about {why}? Then ask {x}.
I'll say it once. {why}. {x}.
I've written it down for you. {x}, and {why}.`,
  'inform.nothing': `
I told them about {x}. They never came for {him}.
They never went to {x}'s. I looked out every night.
I gave them {x}'s name, and nothing. {He} still says hello.
Do you think they lost it? What I said about {x}?
I said {x}'s name to them and the sky didn't fall.
{x} was in the queue this morning. They never came.
It must still be on somebody's desk. About {x}.
I look out when there's a lorry. It's never for {x}.
I sat there an hour about {x}. For what?
They wrote it all down about {x}. And there {he} goes.
{x} asked after my cough today. I'd sooner {he} hadn't.`,
  'inform.kept': `
Nobody's asked me who wrote about {x}.
It was me who gave them {x}. Now you know.
I got a loaf for {x}. One loaf.
{x} still says good morning to me. I can't stand it.
I keep thinking {x}'s going to ask me.
I can hear {x} coming home. I turn the lamp down.
If {x} asks who it was, what do I say?
{x} held the door for me today. {He} doesn't know.`,
  'informer.told.about': `
It was {x} who gave them {v}.
{x} wrote the letter about {v}.
You know who they got {v} from? {x}.
It wasn't the office found {v} out. It was {x}.
{x} had white bread the week they took {v}.
Ask {x} what {he} got for {v}.
{x} sat in there an hour. Then they came for {v}.
{x} gave them {v}, and still eats with us.
That was {x}'s writing. On the letter about {v}.
They didn't guess about {v}. {x} told them.
{x} went up to the station the day before they took {v}.
It was {x}. The letter about {v}. I know the hand.
Watch what you say to {x}. Think of {v}.
Who knew about {v}? Me, you and {x}.
{x} gave them {v}. {He} got a warmer coat out of it.
I saw {x} come out of there. The next day, no {v}.`,
  'informer.faced.about': `
It was you who gave them {v}. / Who says so?
What did you get for {v}, {l}? A loaf?
You wrote about {v}. I've seen the letter.
Look at me, {l}. Did you give them {v}? / No.
Why {v}, {l}? What did {v} ever do to you?
I know it was you, {l}. About {v}.
{v} used to mend your shoes, {l}.
Did you spell it right, at least? {v}'s name?
What were they like? When you gave them {v}? / Polite.
Say {v}'s name, {l}. Go on. You said it to them.
{v} thought you were a friend, {l}.
What did you get for {v}, {l}? / Nothing. I got nothing.`,
  'informer.faced.me': `
It was you who wrote about me. / Who says so?
What did you get for me, {l}? A loaf?
They read me your letter, {l}. All of it.
You sent me down there. You. / I had to.
You could have come to me first, {l}.
Did you sign it, {l}? The one about me?
I had time to think about it. It could only be you.
You held the door for me, {l}. The same morning.
Look at me, {l}. No, at me.`,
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
{x}'s back on {his} feet. Thin, but on {his} feet.
{x}'s sitting up. {He} wants to know who won at cards.
{x} got up and swept the stairs. I didn't stop {him}.
{x}'s complaining about the soup. It's a good sign.
{x} asked for {his} trousers.
I left {x} asleep. Properly asleep.
{x} shouted at me for the draught. {He}'s all right.
{x}'s at the window. {He} says the yard needs sweeping.
{x} finished the bowl and looked at mine.
It broke in the night. {x}'s cold as a stone. The good cold.
{x} went down to the pump and brought back half a bucket.`,
  'better.self': `
I walked to the pump and back. On my own.
I'm hungry. That's good, isn't it?
It's gone. I slept right through.
Give me my boots. I'm going in tomorrow.
I stood up and the room stayed where it was.
What have I missed? / Tuesday.
Is there any of that soup left? The bad one?
Open the window. I'm sick of my own smell.
I've had enough of that ceiling.
Look at my hand. It's not shaking.
I'm getting up. Somebody hold the wall.
I've been asleep since when?
I could eat that chair.
Who's been sitting with me? There's a dent in the bed.
I went down for the water myself. Ask anybody.
I've sweated through everything. Is there a shirt?`,
  'loan.paid': `
Here's your bread back. All of it.
That's us even, {l}.
I said I'd bring it. Count it if you like.
I owed you bread. There it is.
There. Now we can say good morning again.
I weighed it. It's what you gave me. To the gram.`,
  'attack.quiet': `
{x} nods to me now. After what {he} did.
I can see out of it again. {x} walked straight past.
I go round by the yard, so I don't meet {x}.
{x}'s never said sorry. I've stopped waiting.
{x} held the door for me yesterday. I went round.
My tooth's settled. {x} asked if I was eating.`,
  'death.cells': `
{x} died in there. They told me at the hatch.
They gave me {x}'s belt and a form.
{x}'s dead. They say {he} was ill. {He} wasn't ill.
I took {x} some bread. They said {he} won't need it.
They called me up to sign. It was for {x}. {He}'s dead.
I came to bring {x} socks. They gave me {his} shoes.
{x} died in there on Tuesday. They told me today.`,
  'promotion.desk': `
{y}'s coat is still on the hook. What do I do with it?
I got {y}'s job. {y}'s cup's still on the desk.
Everybody looks at me as if I did it to {y}.
That's {y}'s chair I'm sitting in. I know it is.
{y}'s pencil's still in the drawer. It's been chewed.
They haven't changed the sign. It still says {y}.`,
  'blackmail.about': `
I know about {why}, {l}. I needn't, though.
{why}, {l}. Half yours, and I forget it.
What's it worth, {l}? If nobody hears about {why}?
You and I both know about {why}. Bring me a loaf.
I saw it, {l}. {why}. I've got a bad memory for soup.
Nobody has to hear about {why}. I'm hungry, that's all.`,

  // The last days. Nobody knows that they are the last.
  'last.back': `
I still wake up when they do the count.
They could come again tomorrow. I keep my boots by the bed.
I sleep on the floor now. I can't get used to the bed.
Nobody asks me about it any more.
I don't walk past the station. I go round.
I ask before I leave the room. I can't help it.
I've still got the number on my shirt. It won't wash out.
I keep my back to the wall in the queue.
They gave me my watch back. It's somebody else's.
They kept my bootlaces. I've used string.
Somebody shut a door and I stood up.
I wake at five. That's when they counted us.
I can't get warm. / You're sitting on the stove.`,
  'last.ill': `
I'll be up tomorrow. I said that yesterday, didn't I?
I'd like to go down to the yard once. Just to stand.
Will you do my shift again? Just the one.
You needn't sit there. I'm not going anywhere.
Read me something. It doesn't matter what.
Give the end of my loaf to somebody. I can't.
Is that snow, or is it getting light?`,
  'last.hungry': `
Is it tomorrow we get bread, or was that today?
I've made another hole in my belt.
I had a dream I was full. I was furious when I woke.
We'll manage. We always say that, don't we?
I've stopped being hungry. Is that good?
I licked the paper today. It tasted of bread.
What would you have? If you could? / Potatoes.`,
  'last.plain': `
Same again tomorrow, then.
It's not been so bad, has it? / Hasn't it?
What did we do today? / Same as yesterday.
Go up. I'll stand here a bit longer.
Remember when that lamp worked?
I thought something would have happened by now.
Do you ever think of doing something else? / Like what?
Did you bring the washing in? / It's frozen stiff.
I'll see you in the queue, then. / Where else?
Is it getting lighter, or have I got used to it?
Somebody's left the gate open. Look. No, they've shut it.
I counted us today. On the stairs. It didn't take long.
What are you saving that string for? / Later.
We should fix that step. / We always say that.
You've got soup on your chin. / Let me have it.
Do we need bread? / We always need bread.
I've darned the darn. There's no sock left.
Shall we go round by the yard? / What for?
Is that the late whistle? / It's the early one.
You're humming. / Am I?`,
  'last.child': `
*Is it going to be like this when I'm big?
*I'm going to be a guard. Then I'll have the keys.
*Can we do something tomorrow? / Like what?
*I've grown out of my boots.
*When I'm big I'm going to have two beds.
*I counted everybody on our stairs. It's less.
*Was it warm once?
*I know how to be quiet now.`,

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
*The police have got {x}.
{x} got into the lorry by {himself}. They let {him}.
They went past two doors and knocked at {x}'s.
{x}'s in the cells. Since last night.
Three of them for {x}. Three!
{x}'s gone with the guards. {He} was carrying {his} hat.
They took {x} out of the queue. We all moved up one.
I met {x} on the stairs. There was one of them on each arm.
They've arrested {x}. I heard the boots and turned over.
{x}'s been taken in. Don't go up there today.
It was {x} they wanted. They had a list, with one name on it.`,
  'death.first': `
{x} died last night.
{x}'s dead. Did you know?
{x} died. I thought you'd have heard.
{x}'s dead. They've taken the card back.
They carried {x} out this morning. {He}'s dead.
We've lost {x}.
{x}'s dead, {l}. Sit down.
*{x} died.
*{x}'s dead. I'm not supposed to say.
{x}'s name's been crossed out. It was {him}, last night.
{x} died. They've sent for the cart.
You won't need to save a place for {x}. {He}'s dead.
They rang the bell once. It was for {x}.`,
  'escape.first': `
{x}'s gone. Out through the fence.
{x} wasn't there this morning. {He}'s got out.
{x} got out last night. By the drain, they think.
{x}'s over the wall. They found {his} scarf on the wire.
{x} went last night. Nobody heard the gate.
They've counted twice. It's {x} who's missing.
{x}'s bed was made this morning. {He}'s got out.`,
  'accident.first': `
{x} got hurt at work. It's bad.
The machine caught {x}. Did you hear?
{x} was hurt this morning. They had to stop the line.
It was the press. {x} was on it.
{x}'s hurt. Somebody switched the lamp off too soon.
They carried {x} out on a door.
You can hear it's stopped. {x} got caught in it.`,
  'attack.first': `
Somebody beat up {x}. Behind the bins.
They gave {x} a beating. {He} can hardly see.
{x} got beaten up last night. Nobody did a thing.
Somebody's hit {x}. {He} came up the stairs on {his} knees.
They were waiting for {x} by the pump. Look at {his} face.
Somebody's been at {x}. {He} won't say who.`,
  'theft.first': `
I got some flour out. Don't ask how. Shut the door.
It's from the depot. Nobody saw me. Eat.
I took a loaf. I'll do it again if I have to.
There was a sack open. I took what I could carry.
I stole it. There. Now eat.
It was only going to get wet, that sack.
Don't thank me. Just don't tell anyone what you ate.
There's a loose plank behind the depot. That's all.
I've got something under my coat. Pull the blanket across.`,
  'theft.told.first': `
I saw {x} take a sack.
{x}'s been stealing from the depot. I saw it.
{x} had bread under {his} coat. Two loaves.
Somebody's taking flour, and it's {x}.
{x} came out with a sack. I was on the stairs.
There's flour all the way up to {x}'s door.
{x} says it's laundry. Laundry doesn't leave a trail.
Do you know what {x}'s carrying home at night? Bread.
Two sacks short, and {x} had the late shift.
{x}'s bucket's got a lid on it now. Why's that?
I helped {x} with a bag. That wasn't coal.
{x} left a loaf on the step. {He} came back for it, running.
I was behind {x} at the depot. That coat was fuller after.
You can smell it from here. {x}'s baking.
{x}'s been in the store after hours. I saw the light.`,
  'hoard.first': `
I've put some bread behind the stove. For later.
There's flour under that board. Nobody's to know.
I've started keeping some back. It's in the clock.
I hid two loaves. Don't look at me like that.
Look under the coal. It's in the blue tin.
From now on, one slice in ten goes in the drawer.
If anybody asks, there's nothing behind that brick.
I've sewn some rice into the pillow. Don't laugh.
When it gets bad, look inside the drum.
There's a jar under the third stair. You never saw it.
I've started a tin. It's got four crusts in it.
Don't eat that one. It's going behind the pipe.
I dug a hole behind the boiler. It's for potatoes.
If I'm not here, it's in the clock.
I'm keeping one back every day. Don't tell the children.`,
  'loan.first': `
Can you lend us some bread, {l}? Till the end of the week.
Have you got a loaf to spare? I'd pay you back.
We're out, {l}. Could you lend me something?
I need two slices till Friday. Can you do two?
You've got a full tin. I'm only asking for the lid.
Could you spare some bread? You'd have it back Monday.`,
  'promotion.first': `
They've made me foreman. Me.
I'm to run it from tomorrow. The whole shift.
They've given me {y}'s job.
It's my shift now. That's what the paper says.
I'm to have the keys. They gave me them in an envelope.
Do I look like a foreman? / You look tired.
They've put my name on the door. In chalk.
I went in to complain, and I came out foreman.`,
  'petition.first': `
I'm going to write to the office about the bread.
I've written to them. I asked for more bread.
If I ask them properly they might send more.
I've asked them for more bread. In my best writing.
How do you begin a letter to them? About bread?
I'm going up to ask. They can only say no.
I've put it in the box. One page. About the bread.
Do you say "please" at the top or at the bottom?
Lend me a pen. I'm going to ask them for flour.
I've got a question for the office. It's got one word in it.
How many names do they want on it? The bread one?
I asked the clerk for a form. He asked me what I was asking for.
They say you can write to them about bread. So I will.
I've put my number on it, so they know who's hungry.
I'll ask for six and they'll give us four.`,
  'death.why': `
It was {why}, with {x}. They won't write that.
{x} needn't have died. It was {why}.
What did {x} die of? / {why}.
It was {why} that took {x}.
It'll say "heart" on the card. {x} died of {why}.
Say it, then. {why}. That's what {x} died of.
They asked if {x} had been ill. It was {why}.
{x} said it would be {why}. {He} was right.
They've written that {x} died of {why}. It's near enough.
Was it {why}, with {x}? / That's what they put.
It was {why}, wasn't it? With {x}? I thought so.`,
  'affair.seen': `
{x} was at {y}'s again. With the door shut.
I saw {x} and {y} by the pump. Laughing. In this cold.
{x}'s got somebody. It's {y}, if you ask me.
{x} goes up to {y}'s when the lamps go out.
{x} walked {y} home. The long way.
{x} has {y}'s scarf on. {He} thinks nobody knows it.
Two cups at {x}'s. One of them was {y}'s.`,

  'dial.first': `
The {dial}'s wrong. I'd swear to it.
Don't trust the {dial}. It's been giving wrong numbers.
That {dial} says one thing and my eyes say another.
Hold on. That {dial} was wrong yesterday as well.
I checked the {dial} by hand. It's out.
Who says the {dial}'s right? / The {dial}.`,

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
  'last.boss': `
It's my chair now. I still knock before I go in.
I tell them what to do and they do it. That's all it is.
Nobody sits with me at dinner. It comes with the job.
I signed for forty today. I don't know who they are.
They stop talking when I come in. I used to talk too.
I've got the key now. It's just a key.`,
  'last.taker': `
I counted what's behind the stove. It'll do till spring.
I went past the depot today. I kept my hands in my pockets.
I walked past the depot with my hands out. So they'd see.
There's half a sack left. I sit and look at it.
I dreamt they counted. I was in the sack.
I could stop now. I keep saying that.`,
  'last.pair': `
I won't be late tonight. I said I won't.
You didn't ask where I was. / No.
You've still got your coat on. / So have you.
Do you want the wall side tonight?
I'll be in tonight. You can put the lamp out.`,

  // Said by somebody of the same home. What the two are to each other shows in what was going on, not in a label.
  'arrest.first.kin': `
They've got {x}. {He} hadn't finished {his} tea.
They took {x}. I was sewing {his} button on.
They came up for {x}. I opened the door to them.
They took {x} while I was at the pump.
They've arrested {x}. I'd told {him} to wear the other coat.
{x}'s been taken. The supper's still on the stove.
They knocked and asked for {x}. I said {he} was asleep.
They've taken {x}. {His} bed was still warm.
They came for {x}. We were in the middle of cards.
They took {x}. I've got both keys here.
They've arrested {x}. I held the lamp for them.
They've got {x}. I shouted down the stairs. Just {his} name.
*They took {x}. I was under the table.
*{x} went with the guards. {He} winked at me.
They've got {x}. {He} told me to finish my soup.
They took {x}. I ran down after them in my socks.
They've taken {x}. {He} left me {his} watch.
They came for {x} at five. {He} was already dressed.
{x}'s been arrested. The door's still open. I can't shut it.
They took {x}. {He} had the bread card on {him}.
They've got {x}. I'd only just got {him} to eat something.
They've arrested {x}. One of them wiped his feet.`,
  'death.first.bed': `
{x} died last night. I thought {he} was asleep.
{x}'s dead. I went in to wake {him}.
{x}'s dead. I'd only gone down for water.
{x} died. We'd had words the night before.
{x} died this morning. {His} socks are still on the line.
{x}'s dead. I haven't told the others yet.
{x} died. {He} wanted the window open.
{x} didn't wake up. I'd made {him} tea.
*{x} won't wake up. They've put a cloth on.`,
  'death.first.kin': `
{x}'s dead. A man I don't know came up to tell me.
{x}'s not coming home. They told me at the gate. {He}'s dead.
{x}'s dead. {He} went out without {his} scarf.
{x} died. I'd peeled one for {him} as well.
*{x} died. They sent me out.
{x}'s dead. I signed for {his} boots.
{x} died. They'd already folded {his} coat.
They say {x}'s dead. I said, no, {he}'s on the late shift.
{x}'s dead. Somebody ran all the way to tell me.
{x} died. It was somebody else's shift.`,
  // From the one who was told.
  'escape.knew': `
{x}'ll be past the wall by now. If {he} kept left.
I said goodnight to {x} as if it was any night.
I know nothing about {x}. That's what I'm telling them.
{x} said not to wait up. So I'm not waiting up.`,
};
