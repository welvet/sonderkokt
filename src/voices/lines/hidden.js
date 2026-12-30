// One hidden thing in a run, in four lines or so spread over the month. Each line has to make sense to somebody who suspects nothing,
// and more sense later. Nobody explains it, not here either: the comment before a set says what the simulation knows.
// Pools: hid.<thing>.<beat>, and .away when the other one in it is not there any more, .out when it has come out between them.
export default {
  // A neighbour writes the letters of a dead brother.
  'hid.letters.1': `
There's a letter from my {word}. {l}, listen to this.
My {word} says the wheat's good down there.
Had a letter. My {word}'s well. He's put on weight.`,
  'hid.letters.2': `
What did you call that dog of yours, {l}? / Why?
Did he like beetroot, your {word}? / He hated it.`,
  'hid.letters.3': `
My {word} asks after the dog. We buried that dog together.
My {word}'s hurt his wrist. That's why the writing's odd.
My {word} writes about our pump. I never told him.`,
  'hid.letters.4': `
My {word} might come in spring. I've aired a blanket.
I've written back to my {word}. Post it for me, would you?`,
  'hid.letters.taken': `
No letters from my {word}. Not since they took {x}.
There's been no post since they took {x}. Funny, that.`,
  'hid.letters.away': `
There's been no post since {x} went. Funny, that.`,
  'hid.letters.out': `
There won't be any more letters. Don't ask me.
You dot your i's like him, {l}. / Like who?`,
  // Somebody is thanked for a rescue that another one made.
  'hid.credit.1': `
That's {x}. {He} went into the pump house for those four.
{x} should be in front of us. After what {he} did.`,
  'hid.credit.2': `
Don't thank me. Really. Don't.
I don't talk about the pump house. Have my place.`,
  'hid.credit.3': `
It was up to here, in the pump house. / Were you there?
Four people in that pump house. One bit me. / Bit you?`,
  'hid.credit.4': `
I never learned to swim, you know.
I don't go near water, as it happens.`,
  'hid.credit.away': `
Somebody should say who went in. It's too late for {x}.`,
  'hid.credit.out': `
They don't let me go first in the queue now. It's all right.`,
  // A wireless behind the tiles.
  'hid.radio.1': `
That's not music. It's the pipes.
I hum. I've always hummed.
What was that? / What was what?`,
  'hid.radio.2': `
Rain on the coast tonight. / What coast?
What do eggs cost, do you think? Somewhere else?`,
  'hid.radio.3': `
I've moved the lamp to the north side. It's for reading.
Knock before you come in. Two knocks. I might be asleep.`,
  'hid.radio.4': `
Rain on the coast again. Even the cough was the same.
The pipes have gone quiet. I leave them alone now.`,
  // Somebody writes reports, and does not know who reads them.
  'hid.reporter.1': `
How do you spell your surname, {l}? / Why?
<Who are you writing to? / An aunt.
Who else was there? I'm only curious.`,
  'hid.reporter.2': `
Do they grumble much, where you are? Just between us.
I'm going round by the old pump house. For the walk.`,
  'hid.reporter.3': `
I left you out of it. / Out of what?
I write that it's quiet here. It's mostly true.`,
  'hid.reporter.4': `
My aunt thanked me for a letter. I never wrote it.
I don't think anybody reads them. My letters.`,
  // The table on the wall has been wrong for years, and one person saw it at the start.
  'hid.margin.1': `
The table on the wall? It's always been that table.
Copy the table on the wall. Don't work it out.`,
  'hid.margin.2': `
Round the flour up a bit. / The table on the wall says down.
I checked the table on the wall. I burned my sums.`,
  'hid.margin.3': `
How many can you feed on forty loaves? / When?
I asked about that table once. They said, it's printed.`,
  'hid.margin.4': `
That table on the wall is wrong. I've never said so.
If that table had a mistake in it. For years. Would you say?`,
  // Nine steps on a card, and nobody knows what they are for.
  'hid.steps.1': `
The regulator has nine steps. They're on my card.
They send for me when the regulator sticks. I've got the card.`,
  'hid.steps.2': `
I did step six on the regulator twice. / Is that allowed?
Nine steps on the regulator. I never skip one. / Why not?`,
  'hid.steps.3': `
Step six on the regulator. What's it for? / You're asking me?
I did the nine steps backwards. It ran just the same.`,
  'hid.steps.4': `
If I lost the regulator card, we'd be sitting in the dark.
Nine steps, and I still don't know what they're for.`,
  // Two people and a floor.
  'hid.buried.1': `
I go the long way round to work. I like the walk.
{x} and I don't talk. It's nothing. It's an old thing.`,
  'hid.buried.2': `
Keep the children out of the dye works. It's all pipes.
I'll sweep the dye works. I don't mind.
Halvard? He went over the fence. Everybody knows that.`,
  'hid.buried.3': `
They're lifting bricks at the dye works. / Which end?
They found a man under the dye works. With a belt on.`,
  'hid.buried.4': `
They've stopped digging. I can go the short way now.
I went through the dye works today. It's just a floor.`,
  'hid.buried.5': `
You never saw a belt, {l}. / What belt?`,
  'hid.buried.away': `
{x}'s in there, and they'll ask {him} about everything.
There's only me now who takes the long way round.`,
  'hid.buried.end': `
I still go the long way round. Not past the dye works.`,
  // A child who looks like somebody.
  'hid.cuckoo.1': `
{x}'s hair wants cutting again. It curls if you leave it.
I've cut {x}'s hair. It gets in the way.`,
  'hid.cuckoo.2': `
{x} looks like somebody. I can't think who.
Who does {x} take after? I've been trying to think.`,
  'hid.cuckoo.3': `
How's {x}? / Why do you ask?
Is {x} eating? I had a bit over, that's all.`,
  'hid.cuckoo.4': `
{x}'s got nobody's hands. I've looked.
{x} asked who {he} takes after. I said, the winter.`,
  // Somebody cannot read, and signs.
  'hid.unread.1': `
Read me that, would you? My glasses are at work.
What's it say? The light's bad.`,
  'hid.unread.2': `
Where are your glasses? / At work.
Is it good news? It looks like good news.`,
  'hid.unread.3': `
I signed a paper for the guard. I said I'd read it.
The guard gave me a paper. I signed where he pointed.`,
  'hid.unread.4': `
That paper I signed. Nobody's said a word about it since.
I never found out what that paper was. The one I signed.`,
  'hid.unread.out': `
It was {x}'s name on that paper. The one I signed.
That paper I signed took {x} away. I never read it.`,
  // Someone was asked round a table for a name, and gave one.
  'hid.order.1': `
The table wants a name from you. It needn't be a bad one.
Everybody at the table gives a name, {l}. I gave one.`,
  'hid.order.2': `
I was only asked who I'd seen. I'd seen {x}.
They went round the table for a name. It got to me.`,
  'hid.order.3': `
You said they'd only talk to {x}. / Did I?
You did well, {l}. Sit here. It's nearer the stove.`,
  'hid.order.4': `
There's an empty chair at the table. Will you come?
They want another name on Thursday.`,
};
