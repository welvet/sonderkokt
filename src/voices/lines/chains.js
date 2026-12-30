// Somebody wants something, does something for it, pays, and gets it or does not. One set of pools for each step. Notation as in days.js.
// Which step comes when, and who says it, is in ../chains.js. {x} is the one talked about, {n} a number of days.
export default {
  // LEAVE: a thing from outside, a plan for two, a night.
  'lea.want.postcard': `
There's a dog on my postcard. I only saw it last night.
Is that the sea? / It says so on the back.
Look. A harbour. They've got their sleeves rolled up.
What's that place? / It's a harbour. It's only a card.`,
  'lea.want.key': `
This key doesn't fit anything here. I've tried.
You've still got that key. / It's not heavy.
What's that key for? / A door. Not one of ours.
I oil this key every week. There's a house goes with it.`,
  'lea.want.tram ticket': `
My tram ticket's "valid until used". I haven't used it.
What's a return ticket? / It means you come back.
It's a return ticket. I've only used the one half.
There was a lake. You went by tram. I've got the ticket.`,
  'lea.want.letter': `
I've read this letter so often it's coming apart.
Who wrote that letter? / Somebody who ran out of paper.
This letter stops halfway down. I'd like to know the rest.
Read me that last line. / "And in the morning we". That's all.`,
  'lea.want.seed packet': `
"Sow after the last frost." It says so on the packet.
What's in that seed packet? / Nothing. It rattles a bit.
It's an empty packet. Look at the picture. All that yellow.
Did you ever see a field like that? / On a packet.`,
  'lea.ask': `
One hour in the drain and we're past the fence. / I'll come.
There's room for two in that drain. {n} days. / Say when.
I've counted the lamps by the fence. {n} days. Coming? / I am.
Come out with me. Under the fence. {n} days. / Yes.
The drain goes under the fence. {n} days. Coming? / I'll come.
The drain, under the fence. In {n} days. / I heard you.
I'm getting out, by the drain. / Not on your own, you're not.`,
  'lea.cost': `
If I'm late one night, {x}'s soup is under the lid.
You know where {x}'s warm things are? In case I'm out.
{x} likes the lamp left on. I'm only telling you.`,
  'lea.pack': `
<What are you sewing? / A pocket.
<You never kiss me goodnight. / I do now.
<Why have you got two pairs of socks on? / It's cold.
<What's that bag for? / Washing.
<Why are you scrubbing the floor? / It was dirty.
<That's your good shirt. / I know which shirt it is.
<You're giving me your bread? / I'm not hungry tonight.`,
  'lea.two': `
{x} and {y} are out. There was a cord tied to the grate.
Two beds made. {x}'s and {y}'s. They've got through.
They went one behind the other. {x} and {y}. Both of them.`,
  'lea.one': `
{x} is out. All that time {he} was looking at the wall.
{x} went by the drain. On {his} own.
{x}'s through. {He} took that old thing with {him}, I bet.`,
  'lea.caught': `
One of them held the grate up for me. So I could get out.
I heard them laughing before I saw the lamp.
They asked where I thought I was going. I said, out.
I got as far as the grate. Then the lights came on.
Three more steps. I counted them.
They were waiting at the grate. With tea.
I've still got the mud on. Look.`,
  'lea.stood': `
I stood there until it got light. / I know.
You didn't come. / I had my coat on.
I waited for you. / I heard the siren stop.
Where were you? / Behind the door.`,
  'lea.door': `
I had my hand on the door. {x} was waiting for me.
{x} was down there. I stood here with my coat on.`,
  'lea.without': `
{x} went without me. I'd said yes.
{x} waited, and then {he} went. I was behind that door.
I'd be over there now. With {x}. I had the bag packed.`,
  'lea.neither': `
Were you there? / Were you?
It was last night. / Yes. I suppose it was.
Did you wait long? / I didn't go.`,
  'lea.stuck': `
I couldn't get there. I couldn't even tell {x}.
It was tonight, with {x}. They shut the street.`,
  'lea.alone': `
I went and stood there. {x}'s in the cells. I still went.
I waited till they cut the lamps. {x} wasn't going to come.`,
  'lea.unpack': `
I've put the bread back on the shelf. We're staying.
<You've unpacked. / There was nobody to go with.`,
  'lea.after': `
{x} says good morning. I say good morning. That's it.
I'd have gone, you know. If {x} had come.
{x} asked if I wanted the end of the loaf. I said no.`,
  'last.leave': `
I've stopped looking at the {word}. We're not going.
Do you still think about getting out? / Only when it's quiet.
I've put the {word} back in the lining. It does no harm.
I looked at the {word} again tonight. We're still here.
We'll get out next winter, maybe. / You said that last winter.
I go past the drain on my way home. It's not on my way.`,

  // DEBT: bread until a certain day.
  'deb.ask': `
Half a loaf. Until {n} days from now. / Have you got a bag?
I wouldn't ask. {n} days, that's all. / Come in.
Can you lend me bread? {n} days. / I'll cut it in half.
I need a loaf. You'll have it back in {n} days. / {n} days.
It's for {kid}. I'll pay it back in {n} days. / Take it.`,
  'deb.lend': `
Where's the other half? / {x} has it. {n} days, {he} said.
I've lent {x} some bread. / And what do we eat?`,
  'deb.due': `
I've put {x}'s bread on the shelf. Don't look at it.
That half's owed to {x}. Eat the other half.
It's {x}'s bread tomorrow. We haven't got it.
Don't touch that loaf. It's {x}'s.
What do we owe {x}? / All of that.`,
  'deb.paid': `
We're even. / Sit down a minute. You're shaking.
I've brought it. Count it. / I don't need to count it.
There's your bread. / I'd stopped listening for you.
Here. That's us straight. / That's us straight.
I said I'd bring it. / You did say.`,
  'deb.paid.last': `
That was all there was. {x} took it.
<Where's the loaf? / I owed it. It's paid.`,
  'deb.paid.back': `
{x} wouldn't take it. {He} pushed it back over the table.
<You've still got the loaf. / {x} didn't want it.`,
  'deb.late': `
I left the door open for {x}. {He} went up the other stairs.
It was today, {x}'s bread. / Go to bed.
Did {x} knock? / Nobody knocked.`,
  'deb.late.a': `
We've eaten it. What do I tell {x}?
I went home by the back stairs. {x} had the door open.`,
  'deb.broke': `
You owe me bread, {l}! Let them all hear it!
Where's my bread, {l}? / Not on the stairs.`,
  'deb.broke.quiet': `
I'm not asking {x} for it any more.
{x} won't bring it now. Lay one less.`,
  'deb.lamp': `
Put the light out. It's {x}, about the bread.
That was {x} on the stairs. Don't open.`,
  'deb.knock': `
I knocked at {x}'s. The light went out.
I only wanted what I'd lent {x}. {He} blew the lamp out.`,
  'deb.last': `
I asked {x} for it. {He} emptied the whole shelf.
{x} gave it back. All of it. I hadn't said how much.`,
  'deb.no': `
Have you got any bread? / There's nothing to spare.
Only half a loaf, {l}. / I'd give it if I had it.`,
  'deb.stove': `
It's behind the stove. {x} didn't see it.
I told {x} we'd got nothing. Eat it quietly.`,
  'deb.echo': `
There's nothing to spare. / I said that to you once.
Bread? No. You know how it is, {l}. You told me.`,
  'deb.shamed': `
Here. Half. / I said no to you.
Take it, {l}. / You asked me once. I had some.`,
  'deb.grave': `
{y}'s dead, and we had their bread.
{x} came to me for bread. I said no. Now {y}'s dead.
I can't go up there. We ate what {y} should have had.`,
  'last.debt': `
I still owe {x} that bread. I count it every night.
I cross the yard when I see {x}. Over a loaf.`,

  // NAME: who gave it, what they got, who finds out.
  'nam.bread': `
We didn't have this yesterday. / We've got it today.
What did you do for this? / I answered a question.
Where's this from? / It's extra. Eat.
There's more bread than usual. / Don't count it.
They gave me this. / Who did? What for?
White bread. / Put it away when somebody knocks.`,
  'nam.cells': `
Tell me who, and I'll shut the window. / {x}.
One name and you can sleep. / {x}.
Somebody else must have done something. / {x}. Write {x}.
Give me a name and I'll bring the blanket. / {x}, then.`,
  'nam.cells.no': `
One name and you can sleep. / Write mine again.
Just one. Who else? / I live alone up there.`,
  'nam.kind': `
If you need anything, with {x} gone. / You're good to us.
I heard about {x}. I'm so sorry. / Sit down. Have some tea.
Who'd do that to {x}? / I couldn't tell you.
I've brought you a bit of bread. For {x}'s lot. / Bless you.`,
  'nam.who': `
Somebody gave them {x}'s name. Somebody who eats with us.
They had it on paper, about {x}. Who writes that well?
Who knew about {x}? Count them. It isn't many.`,
  'nam.asked': `
Do you know who gave them {x}? / No idea.
Did you hear anything, before they took {x}? / Me? No.`,
  'nam.found': `
They showed me the page. That's {x}'s writing.
{x} can't look at me. Now I know why.
It was {x}. {v} is in there because of {x}.
I know who it was. {x}. {He} sat on that chair.
{x} gave them {v}. And I thanked {him} for the bread.`,
  'nam.face': `
I counted who knew about {v}. It was you, {l}. / Yes.
Why {v}, {l}? / They asked me for one.
You gave them {v}, {l}. / They'd have got it from somebody.
What did they pay you for {v}, {l}? / A loaf.
You sat at our table, {l}. After {v}. / I was hungry.
Say it, {l}. {v}. Say who it was. / You know who it was.`,
  'nam.face.me': `
Four doors down, I heard them say your name. / I'm sorry.
Was it worth it, {l}? / It lasted three days.
It was you, {l}. / I thought they'd only talk to you.
I had your name in my head every night, {l}. / Who told you?
You gave them me. For a loaf. / It was two.`,
  'nam.beaten': `
They've beaten {x}. They think {he} gave the name.
It wasn't {x}. {He}'s lying there, and it wasn't {him}.`,
  'nam.back': `
Write down {x}. {He}'ll know what it's for.
{x} gave you one of ours. Now I'm giving you {x}.`,
  'nam.back.me': `
{x} gave you my name. Here's {x}'s.
I'm not the only one you want. {x}. Ask {him} about the bread.`,
  'nam.home': `
You're out! / So they tell me. You look well fed.
You're back. / Did you think I wouldn't be?
How was it? / They knew a lot. Somebody had talked.`,
  'nam.tell': `
I have to tell you who gave them {v}. / I know. Go on.
It was me. I gave them {v}. / Say that again.`,
  'nam.tell.me': `
It was me who gave them your name. / Say that again.
I wrote that letter. The one about you. / You did?`,
  'nam.sit': `
Sit down. Don't say any more.
Drink your tea. You've told me now.`,
  'nam.out': `
Get out. Leave the bread.
Go. Before I think of something to say.`,
  'nam.sorry': `
I was in there four doors from {x}. I'd put {him} there.
They let me sleep after I said it. {x}'s name.`,
  'last.name': `
Nobody's ever asked me about {x}. / Why would they?
{x}'s lot still say good morning to me.
I had white bread twice this winter. I know what for.
They've got a drawer up there. My writing's in it.`,

  // PLEA: asking for somebody back, at the office or further up.
  'ple.ask': `
I've asked them to let {x} go. It's a whole page.
I've been to the office. I asked for {x} back.
Read this through. It's about {x}. Is it polite enough?`,
  'ple.no': `
Nothing about {x}. I asked if they'd lost it. / Had they?
They haven't answered. About {x}.`,
  'ple.again': `
I've put in another one for {x}. I left out the "please".
That's {n} times I've asked for {x}. He knows my hat now.`,
  'ple.yes': `
I asked for you. {n} times. / Is that what it was?
They read it! / Read what?`,
  'ple.me': `
It wasn't {x}. It was me. Let {him} out.
You've got the wrong one. {x} was covering for me.`,
  'ple.door': `
{x} went in by the door I came out of.
{x} said it was {him}. It wasn't. I took my coat and went.`,
  'let.1': `
I've written to them. Right up there. About {x}.
Two pages about {x}. I gave it to the lorry driver.`,
  'let.3': `
I wrote again. One line. I asked if they've got snow.
That's the third letter about {x}. I left my name off.`,
  'let.drawer': `
<When's that letter going? / The lorry's late.
I've got one more letter about {x}. It's in the drawer.`,
  'let.stove': `
I've lit the stove with it. The good writing paper.
I'm done asking them about {x}. Whoever they are.`,
  'let.kept': `
I've kept a copy of each. They're looking into {x}.
It takes time, with {x}. They have to read them all.`,
  'let.thanks': `
I wrote, and they let {x} go. / He'd done his days.
Did anybody say anything about a letter? / What letter?`,

  // ILL: one person has seen the blood.
  'hus.ask': `
It's only a bit of blood. {x} worries. / I'll say nothing.
You'll keep this from {x}. / For how long?
You didn't see that blood. / I saw it.
Don't tell {x}. / How long have you had that?
Give me back that handkerchief. And not a word to {x}.`,
  'hus.asked': `
Has {x} said anything to you? / About what?
{x} keeps leaving the room. / It's warm in here.
Does {x} look ill to you? / Tired. Only tired.
You'd tell me, about {x}? / There's nothing to tell.`,
  'hus.told': `
It's {x}. There was blood. I promised I wouldn't say.
I said I'd keep quiet about {x}. I can't. {He}'s dying.`,
  'hus.knows': `
I know about the handkerchief. / Who told you?
When were you going to tell me? / After supper.`,
  'hus.late': `
How long did you know about {x}? / {n} days.
You said {x} was tired. / {He} asked me to.`,
  'last.hush': `
I watch {x} when {he} coughs. {He} watches me watching.
{x} says it's nothing. I say it's nothing.`,

  // TIN: something left to be looked after.
  'tin.give': `
Keep this tin for me. Don't open it. / What's in it?
Put this tin behind your stove. If they search, it's yours.`,
  'tin.open': `
It's {x}'s tin. One spoonful. Put the lid back on.
Don't tell {x}. We'll fill it up again.`,
  'tin.whole': `
I've come for the tin. / I haven't touched it.
It's all there. / You could have had some.`,
  'tin.told': `
I've come for the tin. / We ate it.
There's your tin. It's empty. I won't lie to you.`,
  'tin.lie': `
I've come for the tin. / They searched us. They took it.
Where's my tin? / The police had it. I'm sorry.`,
  'tin.crumbs': `
{x} says they searched. There were crumbs on the shelf.
It was {x} who ate it. I'd have given {him} half.`,
  'tin.fooled': `
They searched {x} because of my tin. I feel terrible.
{x} got into trouble over us. Take {him} some soup.`,

  // LETTER: only to be delivered if something happens.
  'wri.give': `
If something happens to me, give {x} this. / Like what?
It's for {x}. Not now. You'll know when.`,
  'wri.read': `
I held it over the kettle. {x} will never know.
I read {x}'s letter. I shouldn't have. I've glued it.`,
  'wri.bring': `
This is from {x}. I was to give it to you.
{x} left this with me. I haven't read it.`,
  'wri.child': `
It says {he}'s my own {parent}. {x}. It gives the date.
{x} was my {parent}. It's here. In {his} writing.`,
  'wri.sin': `
It was {x}. All that time. {He}'s written it down.
{x} did it. It says so here. {He} says sorry twice.`,
  'wri.farewell': `
It's about blankets. {x} wrote to me about blankets.
{x} says which neighbour to trust. Then it just stops.`,
  'wri.back': `
Can I have that letter back? / It's where you put it.
I'll have my letter. I'm still here. / So I see.`,
  'wri.glue': `
You've glued this. / It must have been damp.
This was opened. / I don't know what you mean.`,

  // CHILD: who feeds them, and what they are told.
  'war.come': `
{x} asked me to look after you. Eat while it's hot.
I've brought your supper. {x} said you like the crust.`,
  'war.cost': `
I've given {x} mine. Don't make a face.
Half of this goes up to {x}. I promised.`,
  'war.not': `
I haven't been up to {x}. The lamp was on. I saw it.
Somebody will have fed {x}. Somebody must have.`,
  'war.often': `
How often did {x} come? / Every day.
Did {x} bring you supper? / Yes. And stayed.`,
  'war.never': `
How often did {x} come? / Once.
Did {x} bring you supper? / The lamp was on.`,
  'war.thanks': `
You fed {x}. / {He} ate like a horse.
{x} talks about nothing but you. / It was only soup.`,
  'war.cold': `
Good morning. / Is it?
You were going to feed {x}. / I meant to.`,
  'pum.told': `
{x}'s gone to work. At the far pump. / For how long?
Where's {x}? / You said the pump.
{x} is at the far pump. It's a long way. Eat up.`,
  'pum.home': `
*What was it like at the far pump? / Loud.
*Did you mend the pump? / Which pump?`,
  'pum.known': `
*How do you spell "prisoner"? / Who said that word?
*There isn't a far pump. / Who told you?`,

  // BLAMED: one took it, another one answers for it.
  'bla.count': `
Two sacks short. They think it was me.
They had me at the desk about two sacks. I never took any.`,
  'bla.by': `
They had {x} at the desk about the sacks. / Was it {him}?
They've blamed {x} for it. Eat. Don't look at me.
{x} got the blame. We had lunch together. {He} gave me salt.`,
  'bla.near': `
Do you know who took them? The two sacks? / No.
You believe me, don't you? About the sacks? / Of course.`,
  'bla.face': `
It was you. The sacks. You stood there and swept.
Two sacks, {l}. I answered for them. / I know.`,
  'last.blamed': `
{x} still thinks it was a mistake in the books.
I nearly told {x} today. About the sacks. I passed the salt.`,

  // AFFAIR: two who do not greet each other.
  'aff.agree': `
If anybody asks, I came about the tap. / Which tap?
You've got your scarf on inside out. / Fix it, then.
We don't say good morning in the queue. / Good morning.
Go down first. I'll count to a hundred. / Two hundred.`,
  'aff.late': `
I kept the soup warm till ten. / I ate there.
You smell of somebody's soap. / We ran out at work.
Where were you? / The shift ran over.
Your bed's not been slept in. / I slept at work.`,
  'aff.stays': `
Get your coat. We're going home.
Not a word on the stairs. Walk.`,
  'aff.left': `
{x} opened the door. At {y}'s. In {his} socks.
{x} didn't come home with me. {He} looked at {his} feet.`,
  'aff.two': `
Sit down. I've laid for two. / Why wouldn't you?
I saw you this morning. / Where?`,
  'aff.window': `
{x} went home. {He} didn't look up.
That's that, with {x}. Pass me the bread.`,
  'last.affair': `
{x} comes home at six now. On the dot.
I lay for two. I always lay for two.`,

  // PRICE: paid for silence.
  'pri.ask': `
I know what you did, {l}. Half a loaf and I don't. / Take it.
I could tell the police about you. Or you could cut that. / Here.
What's it worth to you, {l}? Me saying nothing? / How much?`,
  'pri.home': `
{x} wants bread from me. Don't ask what for.
<Where's the other half of the loaf? / {x} has it.
I gave {x} some bread. {He} knows something about me.`,
  'pri.more': `
Same again, {l}. / You said once.
I'm still hungry, {l}. And I still know. / There's nothing left.
It's me. You know what for. / That's the last of it.`,
  'pri.no': `
Go and tell the police, then. / I might.
No more bread. Tell them what you like. / That's a pity.`,
  'pri.refused': `
I told {x} no more bread. {He} hasn't gone to the police.`,
  'pri.confessed': `
I've been paying {x} to say nothing. I've stopped now.
I stole, and {x} knew. That's where the bread went.`,
  'pri.told-on': `
I've stopped paying {x}. Now I'm waiting for the police.`,
  'pri.beaten': `
I hit {x}. {He} won't ask me for bread again.`,
  'pri.let-be': `
{x} wouldn't take the bread today. I don't know why.`,
  'pri.went-in': `
I went to the police myself. {x} gets no more of my bread.`,
  // CRUMBS: more bread than there should be.
  'cru.lied': `
Where's that bread from, {l}? / It fell off a cart.
That's a lot of bread for one card. / I did a double shift.`,
  'cru.told': `
Where's that bread from, {l}? / The police gave it me.`,
  'cru.shared': `
That bread smells good, {l}. / Here. Half. You smelled nothing.`,
  'cru.refused': `
Is there a bit of that bread for me, {l}? / No.`,
  'cru.seen-through': `
No cart's come since the snow. {x} lied about that bread.
{x} never earned that bread. I asked, and {he} lied.`,
  'cru.swallowed': `
{x} earned that bread. {He} told me. Leave {him} alone.`,
  // What came of asking, and of the night one of them did not come.
  'nam.let-go': `
I asked {x} if {he} gave the name. {He} said yes. I went home.`,
  'nam.cut': `
I've told {x} never to stand near me. {He} gave them the name.`,
  'nam.unmoved': `
{x} says yes, {he} gave the name. And {he}'d do it again.`,
  'nam.denied': `
{x} says {he} never gave the name. {He} said it to the wall.`,
  'nam.wrong': `
{x} called me an informer, on the stairs. It wasn't me.`,
  'lea.day.kept': `
I was afraid. That's why I didn't come. / So was I.`,
  'lea.day.cut': `
I didn't come because I was afraid. / Stand somewhere else.`,
  'lea.day.lie': `
I didn't come. I fell asleep. / Is that what it was?`,
  'ple.who': `
Somebody signed for you. It was me. / You shouldn't have.`,
  'bla.clear': `
{x} went to the desk about the sacks. It was {him}. I'm clear.`,
  'bla.own': `
Those two sacks. It was me. / Is there any left?`,
  'bla.own.cut': `
Those two sacks. It was me. / Then say so at the desk.`,
  'bla.lied': `
Which way did those two sacks go out? / It was the scale.`,
  // NOTHING: no more came of it, and somebody says so.
  'noe.leave': `
We never went, {x} and I. We don't talk about it.
{x} and I were going to get out. We're still here.`,
  'noe.leave.lost': `
{x} and I were going to get out together. That's over.`,
  'noe.debt': `
I never got that bread back from {x}.
{x} still owes me a loaf. I won't see it now.`,
  'noe.debt.lost': `
I never paid {x} back. Now there's nobody to pay.`,
  'noe.refused': `
{x} said no to me once, about bread. I never asked again.`,
  'noe.refused.lost': `
{x} asked me for bread once. I said no. {He}'s gone now.`,
  'noe.name': `
I never found out who gave them my name.
Somebody gave the police my name. I'll never know who.`,
  'noe.name.kin': `
We never found out who gave them {x}.
Somebody gave the police {x}'s name. Nobody's ever said who.`,
  'noe.plea': `
I asked them about {x}. They never answered.
Nothing ever came back about {x}. Not even a no.`,
  'noe.hush': `
I knew {x} was ill. I never told anybody.`,
  'noe.tin': `
{x}'s tin is still behind our stove. Nobody's asked.`,
  'noe.tin.own': `
I left a tin with {x}. I never went back for it.`,
  'noe.letter': `
I've still got {x}'s letter. It was never needed.`,
  'noe.letter.own': `
{x} still has my letter. I'm still here, so it stays there.`,
  'noe.ward': `
I'm still feeding {x}. Nobody's told me when to stop.`,
  'noe.blamed': `
They never found out who took those two sacks.`,
  'noe.price': `
I'm still paying {x} to say nothing. Half a loaf at a time.
{x} hasn't been back for more bread. I still cut it in two.`,
  'noe.price.lost': `
{x} knew something about me. Nobody else does now.`,
  'noe.crumbs': `
I never asked {x} about that bread again.`,
  'noe.crumbs.told': `
I know who pays for {x}'s bread. I've stopped asking.`,
  'noe.affair': `
{x} still says the shift ran over. I've stopped asking.`,
  'noe.affair.lost': `
{x} and I never said good morning in the queue. Now we can't.`,

  // AGAIN: what was said behind a wall, and is come back to outside.
  'eco.leave.ask': `
Still coming? / Still coming.
Have you changed your mind? / No. Have you?
You've gone quiet. / I'm counting days.
Have you got good boots? / Good enough.`,
  'eco.leave.any': `
Which way does the drain come out? / Why?
What do you pay for boots like that? / Are you going somewhere?
Is the ground hard, past the fence? / How would I know?
How long is the siren, would you say? / Long enough.`,
  'eco.wire': `
{x} got as far as the wire. They brought {him} back past here.
Don't ask {x} about the fence.
{x} tried it. You can see where, from the pump.`,
  'eco.gave': `
{x} gave us a name in the end. They all do.
{x} talked. It took one night.`,
  'eco.caught': `
They kept my shoelaces. From the grate.
I got as far as the grate, {l}. That's all there is to it.
Did you get far? / As far as the grate.`,
  'eco.stood': `
I waited for {x} at the grate. {He} never came.
All night at that grate. And {x} says good morning.
I'd have been gone by now. I waited for {x}.`,
  'eco.stuck': `
I was meant to meet {x} that night. I couldn't get there.
{x} thinks I didn't want to come. They'd shut the street.`,
  'eco.out': `
{x} got out. You can see the grate from here.
That's the way {x} went. Down there.
Don't look at the grate. They'll ask us about {x}.`,
  'eco.lent': `
I've lent {x} bread. {He} says I'll get it back.
{x} has some of our bread. Until {he} hasn't.
I've gone and lent {x} a loaf. In this weather.`,
  'eco.paid': `
{x} brought my bread back. All of it.
You can lend to {x}. {He} pays.
I'd given up on that loaf. Then {x} knocked.`,
  'eco.owed': `
{x} owes me bread. {He} looks at the ground now.
Never lend {x} anything. I did.
Is {x} in the queue? {He}'s got a loaf of mine.`,
  'eco.grave': `
They came to us for bread. Before {y} died. We said no.
I can't walk past that door. Not since {y}.`,
  'eco.refused': `
I asked {x} for bread. There was flour on the table.
{x} said they'd got nothing. I could smell it.
Don't bother asking {x}. I've asked.`,
  'eco.found': `
It was {x} who gave them {v}. Don't say I said.
See {x} there? {He} gave them {v}.
Move up. I'm not standing by {x}. Not after {v}.`,
  'eco.face': `
I said it to {x}'s face. About {v}. {He} didn't say no.
{x} gave them {v}. I asked {him}, and {he} knew.
{x} gave them my name. I told {him} I knew.`,
  'eco.tell': `
{x} came and told me. It was {him}, about {v}.
{x} gave them {v}. I had it from {x}. {He} was shaking.
It was {x} who gave them me. {He} said it {himself}.`,
  'eco.home': `
They knew things in there. Somebody had told them.
Somebody gave them my name. I look at everyone now.`,
  'eco.plea': `
I've asked for {x} back. It's in writing.
That's where you ask. Second window. I asked for {x}.
Have you heard about {x}? / I'm still asking.`,
  'eco.yes': `
I asked for {x}, and they let {him} go. You can ask.
{x}'s home because I asked. Or because they felt like it.`,
  'eco.hush': `
{x} has a cough. That's all I'm saying.
Is {x} at work today? {He} shouldn't be.
You're good with {x}. Get {him} to sit down.`,
  'eco.told': `
{x}'s ill. {He} wasn't going to tell me.
I had to hear it from somebody else. That {x}'s ill.`,
  'eco.late': `
They knew {x} was ill. Nobody told me.
{x} made them promise. Not to tell me.`,
  'eco.tin': `
I've got a tin of {x}'s at home. I don't ask what's in it.
{x} left something with us. I wish {he} hadn't.`,
  'eco.whole': `
{x} looked after my tin. {He} never touched it.
I left {x} a tin of food. It was all still there.`,
  'eco.tintold': `
{x} ate my tin. {He} told me straight out.
I left {x} a tin. They ate it. At least {he} said so.`,
  'eco.lie': `
{x} says the police took my tin. Well. Maybe they did.
I gave {x} a tin to keep. It's gone.`,
  'eco.letter': `
{x} gave me a letter to keep. It isn't for me.
I've got a letter of {x}'s. I'm to wait.`,
  'eco.says': `
{x} left me a letter. I wish {he} hadn't.
There was a letter from {x}. I've read it twice.`,
  'eco.price': `
{x} has had half my bread this week. I can't say why.
I cross over when I see {x}. {He} always wants bread.`,
  'eco.price.no': `
I've stopped giving {x} bread. We'll see what {he} does.`,
  'eco.crumbs': `
{x} has a lot of bread lately. Have you noticed?
See what {x} carries home? That's not one card's bread.`,
  'eco.pump': `
We told {x} I was at the pump. {He} asked how deep it was.
{x} wanted to know about the far pump. I made it up.`,
  'eco.ward': `
I asked {x} to feed mine while I was in there.
Mine were left with {x}. You find out about people.`,
  'eco.count': `
They've got me down for two sacks. I never took them.
Two sacks missing, and it's me they look at.`,
  'eco.blamed': `
It was {x} who took those sacks. I got the blame.
Ask {x} about the two sacks. I did.`,
  'eco.left': `
{x} isn't at ours any more. Ask at the other door.
{x} lives round the corner now. With somebody.`,
  'eco.stays': `
{x} and I walk to work together now.
{x} comes straight home these days.`,
};
