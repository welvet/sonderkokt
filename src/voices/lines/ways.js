// Seven ways of speaking. One person has one of them for a whole run (../habits.js says who gets which).
// First letter: q asks, r runs on when afraid, o gives orders, t speaks of things and never of feelings, p is polite whatever happens, w is dry, k is warm and says what is felt.
// a is anybody: plain words for ordinary moments. The other seven are for turning points and for people under pressure.
// Pools as in the other files; "a|b" is one set for two pools. re.<pool> is the answer to a line of that pool, in the way of whoever answers.
// {r} is the one the speaker would leave behind at home.
export default {
  // ARREST
  'arrest.first|arrest.heard|arrest.kin': `
q Have you heard they've arrested {x}?
q Did you see who came for {x}? Are they allowed to do that?
q Is it true they've got {x}? Since when?
r They've got {x}, they just took {him}, just like that!
r It's {x}, they've got {x}, I heard the boots and I hid.
r They've taken {x}, I keep saying it, they've taken {x}.
o Keep away from {x}'s door. They've arrested {him}.
o Listen. They've got {x}. Say nothing to anybody.
o Don't stand about. They've arrested {x}. Go home.
t {x}'s been arrested. Two guards. One lamp.
t {x}'s in the cells. The hat's still on the stairs.
t {x}'s door is open. Arrested. Half past five.
p I'm sorry to be the one to say it. They've arrested {x}.
p Forgive me, had you heard? {x} has been arrested.
p I don't like to bring it up. They've taken {x} in.
w They've arrested {x}. They wiped their feet first.
w They've arrested {x}. I heard the boots and turned over.
w They came for {x}. We all moved up one in the queue.
k They've taken {x}. I can't stop shaking. Hold my hand.
k Poor {x}, they've arrested {him}. I could cry.
k They've got {x}. I'm frightened for {him}, I really am.`,
  'arrest.first.kin': `
q They've taken {x}. Why did I open the door to them?
q They've got {x}. What do I do now? Who do I ask?
r They've got {x}, I opened the door, I shouldn't have.
r They took {x}, I ran down after them, I had no shoes on.
o They've taken {x}. Shut the door. Leave {his} things alone.
o They've got {x}. Sit down, all of you. Finish eating.
t They took {x}. {His} soup's on the stove. {His} coat's here.
t They've arrested {x}. One boot under the bed.
p They've taken {x}. I'm so sorry about the noise.
p They've arrested {x}. I did ask if they'd mind waiting.
w They've got {x}. {He} was winning at cards for once.
w They took {x}. I held the lamp for them. I'm helpful.
k They've taken {x}. I had hold of {his} sleeve. I let go.
k They've got {x}. I never told {him} I wasn't angry.`,
  'arrest.why': `
q It was {why}? Is that all? For {x}?
q Did {x} do it? They're saying it was {why}.
q Would you have thought it of {x}? {why}?
r {why}, they say, with {x}, and I knew, I think I knew.
r They said {why}, and I said yes, and then I said no.
o Don't ask me again. It was {why}.
o Remember this. {x}'s in there for {why}.
t It's on the form. {x}. {why}. One stamp.
t {why}. One line, blue ink. That's {x}'s form.
p I did ask, very politely. {x} is there for {why}.
p I wouldn't like to judge {x}. They say it was {why}.
w {x}, for {why}. I'd thought {he} was dull.
w {why}. I read {x}'s form upside down.
k It was {why}. Oh, {x}. {He} should have come to me.
k It was {why}. I still like {x}. I do.`,
  'arrest.why.none': `
q What has {x} done? Why won't anybody tell me?
q Who do you have to ask to find out about {x}?
r They won't say, about {x}, I asked and asked and asked.
o Stop asking what {x} did. They don't say.
t {x}'s form has a name and a date. The rest is empty.
p I asked about {x}. They were very kind. They said nothing.
w I asked what {x} did. They said, Tuesday.
k They won't tell me what {x} did. I feel sick with it.`,
  'arrest.again': `
q Again? They've taken {x} again? What more do they want?
r They've got {x} again, again, {he} was only just home!
o They've got {x} again. Pack {him} a proper blanket.
t {x}'s back in the cells. Same two guards. Same coat.
p I'm afraid they've had to take {x} again.
w They've got {x} again. {He} never unpacked. Clever.
k They've taken {x} again. I can't go through it twice.`,
  'arrest.police': `
q {l}? Would you come with us? Have you got a coat?
q Is this you, {l}? Is that how you spell it?
r Get your coat, {l}, I only do what it says, it says you.
r It's you, {l}, it's on the list, don't look at me.
o Coat. Shoes. Walk, {l}.
o Hands out of your pockets, {l}. Down the stairs. Now.
t {l} {last}. One coat. No bag.
t Your name's on the sheet, {l}. Line four.
p I'm so sorry, {l}. Would you mind coming with us?
p Do take your scarf, {l}. It's rather cold in there.
w Evening, {l}. Don't get up. Well, do.
w Bring a book, {l}. No, I'm joking. No books.
k Come on, {l}. Take my arm. I hate this as much as you.
k I'm sorry, {l}, I truly am. Put something warm on.`,
  'arrest.taken': `
q What have I done? Will you tell me that? Will anybody?
r No, wait, I haven't, it wasn't, ask anybody, wait!
o Take your hands off me. I can walk.
t My keys. They're on the hook. The stove's lit.
p Of course. May I just turn the lamp down first?
w Can it wait? I've got soup on.
k Say to {x} that I'm not afraid. It isn't true.`,
  release: `
q You're home? Did they hurt you? Why won't you say?
q Is it really you? Are you hungry? Can you eat?
r You're back, you're here, sit, no, stand, let me see you.
r I'd given up, I hadn't, I had, oh, come in, come in.
o Sit down, {l}. Eat. Don't talk.
o Boots off. Give me that shirt. Get by the stove, {l}.
t There's soup. There's a clean shirt on the chair.
t Your cup's where it was. Your key too.
p Welcome home, {l}. I hope you weren't too uncomfortable.
p I'm so glad, {l}. Forgive the state of the place.
w You took your time. Your supper's a week old.
w There you are, {l}. We'd nearly let your bed.
k Come here, {l}. I missed you every single night.
k You're home. I'm so happy I can't feel my feet.`,
  released: `
q Is it still winter? How long was I in there?
q Did they come here as well? What did they ask you?
q Why did they let me out? Did somebody pay for it?
r I'm all right, I am, I'm all right, leave the lamp on.
r I didn't tell them anything, I don't think so.
r Don't shut the door, please, not shut, just leave it a bit.
o Leave the lamp on. Don't ask me why.
o Don't touch me yet. Give me water.
o Nobody opens that door tonight. Nobody.
t Four walls. One bucket. No window. That's all.
t They kept the laces. They gave me back the belt.
t The bench was so long. My legs were longer.
p I'm sorry if I smell. There wasn't much water.
p Thank you for asking. They were really quite correct.
p I don't want to be a bother. Could somebody hold this cup?
w I wouldn't recommend the soup.
w They asked me to come again. Not in those words.
w They've got a drip in there. It's quite good company.
k I thought about all of you. It's how I slept.
k I was so afraid. I can say it now I'm home.
k Let me just look at you a minute. I'd like to cry.`,
  'release.heard': `
a {x}'s home. I saw the light on.
a They've let {x} out.
a {x}'s back. {He}'s lost weight.
q {x}'s out? What did they let {him} go for?
q Have you seen {x} since? Is {he} the same?
r {x}'s back, they let {him} go, why, what did {he} say to them?
o Be careful with {x} now. {He}'s been in there.
t {x}'s home. Thinner. No laces in {his} boots.
p I hear {x}'s home. I wouldn't like to ask how it was.
w {x}'s out. {He} says it was warmer than {his} flat.
k {x}'s home. I went and hugged {him}. {He} just stood there.`,
  questioning: `
q Who else was there? Who? Shall I ask it louder?
r Just say it, say a name, I've got to write something down!
o Sit. Look at me. Start from the beginning.
t Chair. Paper. Your name goes on the top line.
p Do sit down. Would you mind telling me where you were?
w Take your time. The door only opens from my side.
k Tell me and it'll be over. I don't like this either.`,
  'miss.back': `
q Did you sleep? Do you want the wall side again?
r You're really here, I got up twice to check.
o Get into bed, {l}. I'll sit up tonight.
t I aired your blanket. The nail's back in the shelf.
p I took the liberty of using your cup, {l}. I do apologise.
w I'd got used to the whole bed, {l}. Move over.
k I don't want to let go of your sleeve, {l}. Do you mind?`,

  // DEATH
  'death.first|death.heard|death.kin': `
q {x}'s dead. Did nobody think to tell me?
q Is it true {x}'s dead? Who was with {him}?
r {x}'s dead, {x}, I only saw {him}, I only just saw {him}.
r {x} died, in the night, nobody heard, I didn't hear.
o {x}'s dead. Take your hat off.
o Tell the others that {x}'s dead. Then come back and help.
t {x}'s dead. They've got the card back already.
t {x} died in the night. The boots are outside the door.
p I'm very sorry to tell you. {x} has died.
p I'm afraid {x} passed away. I hope that's the right word.
w {x}'s dead. {He} still had two days' bread on the card.
w {x} died. First one of us to get out of the queue.
k {x}'s dead. I'll miss that laugh of {his} so much.
k We've lost {x}. Come here. Let's just stand a minute.`,
  'death.first.kin|death.first.bed': `
q {x}'s dead. Why wasn't I there? Why did nobody fetch me?
r {x} died, I'd only gone for water, two minutes, only two.
o {x}'s dead. Don't open the curtain. Tell nobody yet.
t {x}'s dead. The tea's still warm. I've stopped the clock.
p {x} has died. I'm sorry, I don't know what one does now.
w {x}'s dead. {He} always did leave without saying.
k {x}'s dead, and I was going to be kinder to {him} tomorrow.`,
  'death.why': `
q Would {x} still be here, if it weren't for {why}?
r It was {why}, that's all, {x} could be here.
o Write it down properly. {x} died of {why}.
t {x}'s card says heart. It was {why}.
p I hesitate to say it. I believe {x} died of {why}.
w They've put "heart" for {x}. Heart! It was {why}.
k It was {why} that took {x}. It hurts me to say it.`,

  // ESCAPE
  'escape.first|escape.heard|escape.kin|lea.one': `
q Did you know {x}'s gone? By the drain, under the fence?
q How did {x} get through the fence? Did nobody hear?
r {x}'s out, under the fence, {he} really did it!
o {x}'s gone under the fence. You don't know a thing. Clear?
t {x}'s gone. The grate's off. There's a scarf in the drain.
p It seems {x} has left us. By the drain, under the fence.
w {x}'s gone, under the fence. {He} never could stand queues.
k {x} got out, under the fence. I hope {he}'s warm. I do hope.`,
  'escape.failed': `
q They caught {x} at the fence? How close did {he} get?
r They got {x} at the fence, so close, all those lights!
o Look at the ground. They've caught {x} at the fence.
t {x} was caught at the fence. There's a glove on the wire.
p I understand {x} was stopped at the fence. How dreadful.
w {x} got as far as the fence. So that's how far it is.
k They caught {x} at the fence. My heart nearly stopped.`,
  'lea.two': `
q Is it true? {x} and {y}? Under the fence?
r They're out, {x} and {y}, the drain, they're really out!
o Forget you knew them. {x} and {y} went by the drain.
t {x} and {y}. Two beds made. The grate's off the drain.
p I believe {x} and {y} have left. By the drain, I'm told.
w {x} and {y} went by the drain. They might have said.
k {x} and {y} got out, together. I'm glad, and I'm so sad.`,
  // Somebody left behind says what is known.
  'gone.known': `
q Has anybody heard from {x}? Would they even tell us?
q Did {x} get further than the hills? Who'd know that?
r Nobody knows about {x}, nobody, I've asked, nobody knows.
r They'd say if they'd found {x}, wouldn't they, they'd say.
o Stop asking me about {x}. Nobody's heard. Nobody will.
o Take {x}'s plate off the table. There's no word.
t The dogs came back without {x}. That's all there is.
t {x}'s tracks stop at the road. It snowed after that.
p I did enquire about {x}. I'm afraid nobody has heard.
p Nobody has any news of {x}. I thought you'd want to know.
w No news of {x}. {He} never wrote when {he} lived here either.
w Nobody's heard from {x}. It's the best news we've had.
k I don't know if {x}'s alive. I say goodnight anyway.
k Nobody's heard of {x}. I just want to know {he}'s warm.`,

  // LEAVE: the question, the one at home, the night, what is left
  'lea.ask': `
q Would you come with me? By the drain, under the fence?
q What if we went? The drain goes under the fence. {n} days?
r I'm going, the drain, under the fence, come, please come.
r It's {n} days, under the fence, I can't do it on my own.
o Be at the drain in {n} days. We're going under the fence.
o Pack one bag. We're going under the fence, by the drain.
t The drain goes under the fence. {n} days. Room for two.
t One grate, one drain, then the fence. {n} days from now.
p I do hope you'll say yes. Come under the fence with me.
p Forgive me, {l}. Would you consider the drain? The fence?
w There's a drain under the fence. I hear the view's better.
w I'm leaving, by the drain, under the fence. Fancy a walk?
k I don't want to go without you, {l}. Under the fence.
k Come under the fence with me, {l}. I'm scared alone.`,
  're.lea.ask': `
q And {r}? What happens to {r}?
q What do I tell {r}?
q Do you know what they do to people they catch?
r Yes, no, I don't know, yes, when, don't tell me when.
o Keep your voice down. When?
t My boots leak.
p That's very kind. Might I think about it?
w I'll have to look in my diary.
k I'm scared too. Yes. I'll come with you.
r No, I can't, I can't leave {r}, when, no, when is it?
r Don't say it out loud, don't, yes, I don't know, yes.
o Lower your voice. What about {r}?
o Give me a night. I've got {r} to think of.
t There's {r}. There's one pair of good boots.
t The boots leak. {r} needs the blanket.
p That's very kind. I'd have to think of {r}.
p I'm honoured, really. But there is {r}, you see.
w And {r}? Do I leave a note on the bread?
w I'd have to tell {r} something. "Gone for milk."
k I'd come tomorrow. But how do I leave {r}?
k And {r}? It would break {r}'s heart. It'd break mine.`,
  'lea.yes': `
q If I come, will you wait for me? Even if I'm late?
r I'll come, I've decided, I haven't slept, I'll come.
o I'm coming. Don't thank me. Don't tell anyone.
t I've mended the boots. I'll be at the drain.
p If the offer still stands, I should like to come.
w All right. I'll come. My diary's empty.
k I'm coming with you. I looked at {r} all night first.`,
  'lea.cost': `
q If I was late one night, would you manage, {l}?
q Do you know where I keep the money? And the matches?
r If I'm not here, I will be, but if I'm not, eat, promise me.
o Learn to light the stove, {l}. Do it now. I'll watch.
o Listen. The key's behind the pipe. Say it back to me.
t The key's behind the pipe. The matches are in the blue tin.
t There's wood for nine days. The thick blanket's yours.
p You will remember to eat, {l}, if I'm ever held up?
w You'd have the whole bed, {l}. Think of that.
k Let me do your hair, {l}. I just want to. No reason.
k I've been a bit sharp with you, {l}. I'm sorry. I do care.`,
  'lea.guess': `
q Why have you given me your good gloves? Where are you going?
q You'd tell me, wouldn't you? If you were going somewhere?
r You're going, aren't you, you are, you've sewn a pocket.
o Look at me, {l}. You're planning something. Say it.
t There's bread in your coat. Four days' worth.
t Your boots are greased. The bag's not on its nail.
p I don't mean to pry. I couldn't help seeing the bag.
w You've swept the floor, {l}. Are you ill or leaving?
k I know, {l}. I found the bag. I'm not angry. I'm scared.`,
  're.lea.guess': `
q Would you want to know?
r It's nothing, it's washing, it's nothing, go to sleep.
o Go to bed. You saw nothing.
t It's a bag. It's washing.
p I'd rather you hadn't asked me that.
w I thought I'd try being clean.
k Don't. If you ask me again I won't be able to go.`,
  'lea.pack': `
q Is it cold tonight, do you think? Colder than yesterday?
r I'm only sorting things, I'm only tidying, go to sleep.
o Go to sleep, {l}. Leave the lamp to me.
t Two pairs of socks. One loaf. A cord.
p Don't mind me, {l}. Just putting things straight.
w I'm wearing both shirts. It's the fashion.
k Goodnight, {l}. No, wait. Come here. Goodnight.`,
  'lea.caught': `
q How did they know? Who else knew about the drain?
r I was at the grate, nearly, then the lamps, all the lamps!
o Don't try the drain. They're standing there. I met them.
t Three metres from the grate. Two lamps. One dog.
p They caught me at the drain. They were quite civil about it.
w I got as far as the grate. They'd brought tea.
k They caught me at the grate. I cried. I'm not ashamed.`,
  'lea.stood': `
q Where were you? Did you know I was standing there?
r I waited for you, I waited, I counted, I thought you'd died.
o Look at me. I stood at that grate until it got light.
t It was light when I left the grate. I had two bags.
p I expect something kept you. I waited until morning.
w I waited at the grate all night. Lovely stars.
k I waited for you all night. It hurt more than the cold.`,
  're.lea.stood': `
q What could I have said to {r}?
r I had my coat on, I did, I had my hand on the door.
o Don't. Not here. I couldn't, that's all.
t I had the coat on. I got to the door.
p I can't apologise enough. I didn't dare.
w I got as far as the door. It's a heavy door.
k I was afraid. I'm so ashamed I can't look at you.`,
  'lea.door': `
q {x} was waiting. Why didn't I go? What's wrong with me?
r {x} was down there, I had my hand on the door, I couldn't.
o Don't ever tell {x}. I was standing behind the door.
t {x} was at the grate. I had my coat on. I didn't go.
p I'm afraid I let {x} down rather badly.
w {x} waited at the grate. I guarded the coat hooks.
k {x} waited for me and I didn't go. I'll never forgive it.`,
  'lea.without': `
q Did {x} wait for me, before {he} went? How long?
r {x}'s gone, without me, I said yes, I said I'd come!
o Don't mention {x}. {He} went. I didn't.
t {x}'s gone. My bag's still by the door.
p I was to go with {x}. I'm afraid I was late.
w {x} went without me. I'd have only slowed {him} down.
k {x} went without me. I'm glad for {him}. I ache with it.`,
  'lea.alone': `
q {x}'s in the cells. Who was I waiting for?
r I still went, {x}'s in the cells, I knew, I still went.
o Don't ask where I was. {x} couldn't come.
t The grate's still loose. {x}'s in the cells. I went home.
p I kept the appointment. {x} was unable to come.
w I turned up anyway. {x} had a good excuse. Bars.
k I stood there for {x}. {He}'s in the cells. I had to go.`,
  'lea.stuck': `
q They'd shut the street. Will {x} believe that?
r I couldn't get there, {x}'s waiting, they shut the street!
o Tell {x} the street was shut. Tell {him} today.
t The street was shut. {x} was at the grate. No way round.
p I was unavoidably held up. I do hope {x} understands.
w I had a date with {x} at the grate. They shut the street.
k {x} must think I didn't want to. I wanted to so much.`,
  'lea.unpack': `
q Where does the bread go? Shall I just put it back?
r I've unpacked, it's all back, it's as if it never was.
o Put the bag back on its nail. Don't say anything.
t Bread on the shelf. Bag on the nail.
p I've put everything back. I'm sorry about the mess.
w I've unpacked. We've got socks again.
k I've put it all back. I felt sorry for the bag.`,
  'lea.after': `
q Do you think {x} hates me? Would {he} say?
r {x} said good morning and I went red, I just stood there.
o Don't sit me next to {x}. I didn't come, that night.
t {x} says good morning. The bread goes round. That's all.
p {x} is always very civil to me. It's quite unbearable.
w {x} and I are very polite now. You'd think we'd met once.
k I still care about {x}. I just can't look {him} in the face.`,
  'lea.day.kept|lea.day.cut': `
q I was afraid. Would you believe me? That's all it was.
r I was afraid, that's all, I was so afraid, I didn't come.
o Hit me if you like. I was afraid. I didn't come.
t The coat was on. The door stayed shut. I was afraid.
p I owe you an apology. I was afraid, and I didn't come.
w I'd like to say I was ill. I was afraid.
k I was afraid, {l}. I let you stand there. I'm so sorry.`,
  're.lea.day.kept': `
q Do you think I wasn't?
r So was I, so was I, I'd have run at the first noise.
o Then we're both still here. Pick up your bag.
t The grate was cold. I'd have gone home soon.
p Please. Think nothing of it.
w So was I. I only stayed because my legs had stopped.
k So was I. Come here.`,
  're.lea.day.cut': `
q And I wasn't?
r Don't, not now, I can't listen to this, I can't.
o Stand somewhere else.
t There were two bags. I carried both home.
p Thank you for telling me. Good day.
w Well. I'll know next time.
k You broke my heart, {l}. Stand somewhere else.`,
  'last.leave': `
q Do you ever think we'd have made it? To the fence?
r I look at the {word}, I put it away, I take it out again.
o Take the {word}. Put it where I can't see it.
t The {word}'s in the drawer. The drain's frozen.
p I've decided to stay. I hope that suits everybody.
w I've still got the {word}. I never travelled light.
k I kissed the {word} goodnight. I still want it.`,
  'noe.leave': `
q Why did we never go, {x} and I? Do you know?
r {x} and I were going, we said a day, we never went.
o Don't bring up the fence with {x}. We never went.
t {x}'s bag is unpacked. So is mine.
p {x} and I had a small plan. Nothing came of it.
w {x} and I were going to leave. Then it got cold.
k I'd have followed {x} anywhere. We just never went.`,
  'noe.leave.lost': `
q What do I do with a plan for two, without {x}?
r It was going to be {x} and me, the fence, both of us.
o Forget the fence. It needed {x}.
t Two bags. {x}'s is still packed.
p {x} and I had meant to leave together. Well.
w {x} and I had a plan. I'm what's left of it.
k It was our plan, {x}'s and mine. I can't do it alone.`,
  'eco.stood': `
q Why didn't {x} come? What did I do?
r I waited for {x}, at the grate, all night I waited.
o Never plan anything with {x}. {He} doesn't come.
t The grate. All night. {x} had the other bag.
p I waited at the grate for {x}. I'm sure {he} had a reason.
w I waited for {x}. The grate and I are friends now.
k I waited for {x} at the grate. I'd wait again. That's me.`,
  'eco.paper': `
q Would you sign a paper you hadn't read? Like {x} did?
r {x} signed a paper, with me in it, and never said, never.
o Don't sign what you can't read. Look what {x} did to me.
t {x}'s mark was on that paper. My name was in it.
p {x} signed a paper about me. By mistake, I understand.
w {x} signed me away without reading it. I'd have read it.
k {x} signed that paper about me. I don't know how to feel.`,
  'eco.ask': `
q Have you thought about it, {l}? The fence?
r Don't look round, {l}, just tell me, is it yes, the fence?
o I need an answer about the fence, {l}. By tonight.
t The fence, {l}. I'll need to know how much bread.
p I don't want to hurry you, {l}. About the fence.
w Any news from your side, {l}? My side's a fence.
k I'm glad I asked you about the fence, {l}. I'm so scared.`,
  'eco.going': `
q Is it still the fence, {l}? Is it still us two?
r Not here, {l}, not the fence, not with people about.
o Look at the wall, {l}, not at the fence. They'll notice.
t I've got string and a candle, {l}. For the fence.
p Lovely weather for it, {l}. The fence, I mean. Forgive me.
w Stop smiling, {l}. Nobody smiles at a fence.
k I look at the fence and I think of us, {l}. I do.`,
  'eco.staying': `
q Would you tell anyone, {l}? What I asked, about the fence?
r Forget the fence, {l}, I never said it, did anyone hear?
o Not a word about the fence, {l}. I never asked you.
t I've put the string back, {l}. No fence, then.
p Please think no more about the fence, {l}.
w So that's the fence done, {l}. I'll take up knitting.
k I'm not angry about the fence, {l}. I'm only sad.`,
  'eco.caught': `
q Did somebody tell them I'd be at the grate?
r The lamps came on, at the grate, I still see them.
o Stay away from that grate. Learn from me.
t They kept the laces and the bread. From the grate.
p They were waiting for me at the grate. Very punctual people.
w I got as far as the grate. It's nice there.
k I got to the grate, {l}. I could smell the snow outside.`,
  'eco.out': `
q Is that where {x} went? Through there? It's so small.
r Don't look at the grate, they'll see, {x} went there.
o Eyes front. That's the grate {x} went by.
t That's the grate. {x} had to take {his} coat off to fit.
p I believe that's the way {x} went. I try not to look.
w {x} got out down there. I'd get stuck at the hips.
k I touch that grate when I go past. For {x}. For luck.`,
  'eco.wire': `
q Did you see where {x} touched the wire? Is that blood?
r {x} was that close to the fence, that close, then lamps.
o Don't ask {x} about the fence.
t There's still a bit of {x}'s sleeve on the wire.
p I'd rather not discuss {x} and the fence, thank you.
w {x} tried the fence. It's still winning.
k {x} was nearly out. I'd have been so happy for {him}.`,

  // DEBT and bread refused
  'deb.ask': `
q Could you lend me half a loaf? For {n} days? Would you?
r It's only bread, {n} days, I swear, I'd never ask, I swear.
o Lend me half a loaf. You'll have it in {n} days.
t Half a loaf. {n} days. The same weight back.
p I'm ashamed to ask. Half a loaf, for {n} days, if I may.
w I'd like to borrow a loaf. {n} days. I won't read it.
k I hate asking you, {l}. We need bread. Only {n} days.`,
  're.deb.ask': `
q And if you can't pay it back?
r Take it, quick, before I think, before anyone sees.
o Take it. Don't be late.
t That's four hundred grams. I weighed it.
p Of course. Please don't mention it.
w Take the end. It's had less attention.
k Take it, and sit down. You look worn out.`,
  'deb.lend': `
q Was it stupid? I've lent {x} some bread.
r I lent {x} bread, I know, I know, I couldn't say no.
o Cut it thinner. I've lent {x} half.
t Half's gone to {x}. Half's on the shelf. {n} days.
p I took the liberty of lending {x} some of our bread.
w I've lent {x} our bread. You wanted to lose weight.
k I lent {x} bread. You should have seen {his} face.`,
  'deb.due': `
q Is it tomorrow, {x}'s bread? What do we say to {him}?
r It's {x}'s, it's due, don't touch it, don't.
o Hands off that loaf. It's {x}'s.
t That loaf's {x}'s. It's two slices short.
p Would you leave that loaf? It's {x}'s, strictly.
w Say goodbye to the loaf. It's {x}'s tomorrow.
k I promised {x}. I can't bear to owe {him}.`,
  'deb.paid': `
q Is it enough? Do you want to weigh it?
r Here, it's all there, I ran, I thought I'd be too late.
o Take it. Count it. We're done.
t Half a loaf. Same as you gave me.
p With my thanks, {l}. I do hope it's not too dry.
w Your bread, {l}. It's been a perfect guest.
k Here it is, {l}. You saved us. I mean that.`,
  're.deb.paid': `
q Have you eaten, yourself?
r Oh, you came, I'd stopped, I'd told them you wouldn't.
o Good. Now go home and eat.
t It's all there.
p You really needn't have hurried.
w I'd already mourned it.
k Keep the end. Please. I'd like you to.`,
  'deb.paid.last|deb.paid.back': `
q Do you know what {x} said, about the bread I owed?
r I've paid {x}, it's done, it's done, I can breathe.
o Look at {x} from now on. We owe {him} nothing.
t {x}'s loaf is paid. The shelf's empty.
p I'm happy to say we're straight with {x}.
w We're straight with {x}. Starving, but straight.
k I paid {x}. I feel light. Or that's the hunger.`,
  'deb.late': `
q Wasn't it today, {x}'s bread? Did {he} knock?
r It was today, {x} said today, {he} hasn't come, it's late.
o Leave the door open. {x} owes us bread today.
t {x} hasn't come. The plate's still out.
p I'm sure {x} has simply forgotten about our bread.
w {x} and our loaf seem to have eloped.
k I don't mind the bread. I mind that {x} didn't come.`,
  'deb.late.a': `
q What do I say to {x}? We've eaten it, haven't we?
r I went the back way, I couldn't, {x} had the door open.
o If {x} knocks about the bread, I'm out.
t {x}'s bread was due today. There's one crust.
p I'm afraid I've had to avoid {x}. About the bread.
w I use the back stairs now. {x} thinks I've moved.
k I'm so ashamed. {x} trusted me with that bread.`,
  'deb.broke.quiet|deb.broke': `
q Will we ever see that bread again, do you think?
r I'm not asking again, I can't, I can't stand on that step.
o Lend nothing to anybody. That bread's gone.
t One loaf out. None back.
p I don't think we'll mention the bread again.
w That bread's gone abroad.
k It isn't the bread. I'd thought we were friends.`,
  'deb.no': `
q Could you spare some bread? Even the end?
r Have you got bread, anything, crumbs, I'll take crumbs.
o Give me some bread, {l}. You've got some.
t I need half a loaf. I can smell yours.
p I wouldn't ask, but is there any bread to spare?
w You wouldn't have a loaf you've gone off, {l}?
k {l}, I'm so hungry. Is there any bread at all?`,
  're.deb.no': `
q Do I look as if I've got bread?
r No, no, there's nothing, honestly, nothing, not a crumb.
o No. Go home.
t The shelf's empty.
p I'm terribly sorry. We've nothing at all.
w We're having water tonight. You're welcome to some.
k Oh, {l}. I'd give it to you if I had it.`,
  'deb.stove': `
q Did {x} see it behind the stove? Did {he} believe me?
r I said no to {x}, it's behind the stove, {he} looked at it.
o Eat it quietly. I told {x} we had nothing.
t There's a loaf behind the stove. I told {x} there wasn't.
p I wasn't quite honest with {x}. It's behind the stove.
w I told {x} we'd no bread. The stove nearly laughed.
k I lied to {x} about the bread. I feel horrible.`,
  'noe.debt': `
q Do you think {x} remembers that loaf?
r That bread, I never got it back, {x} never said, never.
o Remember {x}'s name. {He} owes me a loaf.
t {x}. One loaf. Never came back.
p {x} never did return that loaf. I shan't mention it.
w {x} still has my loaf. I hope they're happy.
k I'd forgive {x} that bread, if {he}'d only look at me.`,
  'last.debt': `
q How do I look at {x}? I still owe {him} that bread.
r I owe {x} bread, I count it at night, I still owe {him}.
o Cross the yard if you see {x}. I still owe {him} bread.
t One loaf to {x}. Still not paid.
p I'm afraid I'm still in {x}'s debt. For a loaf.
w I still owe {x} a loaf. We're both getting thinner.
k I lie awake over {x}'s bread. {He} was kind to me.`,
  'noe.refused': `
q Should I have asked {x} for bread a second time?
r {x} said no, about the bread, I never dared again.
o Don't ask {x} for bread. I did once.
t I asked {x} for bread once. The shelf was full.
p {x} wasn't able to spare us bread. I quite understand.
w {x} had no bread for me. {He} had butter on {his} chin.
k {x} said no to me, about bread. It still stings.`,
  'eco.lent|eco.owed': `
q Did I do right? I lent {x} bread.
r I lent {x} bread, I shouldn't have, should I?
o Tell {x} to bring my bread back.
t {x} has half a loaf of ours.
p I was glad to lend {x} some bread. I'm sure it's safe.
w {x}'s looking after a loaf for me. In {his} stomach.
k I lent {x} bread. I couldn't see {him} go hungry.`,
  'eco.paid': `
q {x} brought my bread back. Who does that now?
r {x} paid me back, all of it, I didn't know what to say.
o Lend to {x} if {he} asks. {He} pays.
t {x} brought the loaf. Full weight.
p {x} returned my bread. Most correct.
w {x} brought my loaf back. I'd already said a few words.
k {x} brought the bread back. I could have kissed {him}.`,
  'eco.refused': `
q Why would {x} lie to me about bread?
r {x} said there was nothing, there was flour, I saw flour.
o Don't ask {x} for bread. Save your breath.
t {x} said no bread. There was flour on the table.
p {x} had nothing to spare. I may have seen a loaf.
w {x} says they've no bread. The crumbs must be ornaments.
k I'd have shared with {x}. That's what hurts.`,

  // NAMES: who gave one, and what comes of it
  'inform|inform.duty|inform.spite|inform.fear|inform.hunger|inform.greed|inform.invented|inform.about': `
q If I said {x}, would you leave me out of it?
q Is it worth anything, if I tell you {x}?
r It's {x}, all right, {x}, don't say I said it, please.
r I've got to tell somebody, it's {x}, there, I've said it.
o Write this down. {x}. Then forget I was here.
o Go and look at {x}. Start with the floor.
t {x}. Third door. Look under the boards.
t One name. {x}. I didn't sign anything.
p I don't like to trouble you. I think you should see {x}.
p With great regret, officer. It's {x}.
w I hear you collect names. {x}'s a nice one.
w You could always try {x}. If you've nothing on tonight.
k It breaks my heart to say it. It's {x}.
k I like {x}, I do. I've got mouths at home. It's {x}.`,
  'nam.bread': `
q Will you just eat it? Do you have to ask where it's from?
r It's bread, it's only bread, they gave it me, eat it, eat.
o Eat. Don't ask what I did for it.
t White bread. From the police. The paper goes in the stove.
p They were kind enough to give me this. Do have some.
w It's white bread. I sang for it.
k Eat, please. I need to see you eat it. Or what was it for?`,
  'nam.cells': `
q Who else, {l}? Shall I ask you again, or tomorrow?
r A name, {l}, I need a name, they're waiting upstairs.
o One name, {l}. Then you sleep.
t A blanket. A cup of water. One name.
p I'm so sorry about the lamp, {l}. One name, if you would?
w One name and I'll go, {l}. I'm as tired of you as you are.
k Give me a name, {l}. I hate seeing you like this.`,
  're.nam.cells': `
q {x}? Is that enough? Is it?
r {x}, it was {x}, please, put it out, {x}.
o Write {x}. Now shut the lamp off.
t {x}.
p {x}, I'm sorry to say. Thank you.
w {x}. There. I never liked cards anyway.
k {x}. God forgive me. {x}.`,
  'nam.sorry': `
q What would you have done? I gave them {x}'s name.
r I said {x}, they left the lamp on, I said {x}.
o Never forgive me for this. I gave them {x}.
t They wanted a name. I had one. {x}'s.
p I'm afraid I mentioned {x}. I was very tired.
w I held out a night. Then I gave them {x}. For a blanket.
k I gave them {x}. I can't eat. I can't look at this bread.`,
  'nam.kind': `
q Is there anything you need, with {x} gone? Anything?
r I'm so sorry about {x}, I am, who would do that?
o Take this. For {x}'s sake. Don't thank me.
t I've brought soup. Because of {x}.
p If I can be of any use, with {x} away, you must say.
w Bread. Before you ask, I'm only being nice. About {x}.
k I keep thinking of {x}. Let me do something for you.`,
  'nam.who': `
q Who gave them {x}'s name? Who eats with us that would?
r Somebody told them, about {x}, somebody who knows us, who?
o Find out who gave them {x}. Start on our stairs.
t They had {x}'s name on paper. Good paper. Neat writing.
p I'd so like to know who mentioned {x} to them.
w Somebody's been writing about {x}. The spelling was good.
k Somebody we know gave them {x}. It makes me so sad.`,
  'nam.asked': `
q Do you know who told them about {x}?
r Who gave them {x}, did you hear, was it somebody here?
o Tell me who gave them {x}, {l}.
t There were four of us who knew about {x}. You're one.
p I'm sure it wasn't you, {l}. But {x}. Who was it?
w Somebody sold {x}, {l}. Any idea of the price?
k I need to know who gave them {x}, {l}. I can't sleep.`,
  're.nam.asked': `
q Why would I know that?
r Me, no, I don't know, how would I know, no.
o Leave it alone.
t I was at work.
p I couldn't possibly say.
w Not enough, whatever it was.
k No. I'd tell you. You know I would.`,
  'nam.found|eco.found': `
q Did you know it was {x}? {x} who gave them {v}?
r It was {x}, all the time, {x} gave them {v}, {x}!
o Stay away from {x}. {He} gave them {v}.
t The writing's {x}'s. The name on it's {v}.
p I'm sorry to have to say it. {x} gave them {v}.
w It was {x} who gave them {v}. And I lent {him} salt.
k It was {x} who gave them {v}. I was fond of {him}.`,
  'nam.face|nam.face.me': `
q Was it you, {l}? Did you give them {vn}?
q What did you get for {vn}, {l}?
r It was you, you gave them {vn}, say it wasn't!
o Look at me, {l}. You gave them {vn}. Say it.
o Stand still, {l}. You told the police. I know you did.
t Your writing, {l}. Their paper. That name.
p I'd rather hear it, {l}. You gave them {vn}.
w It's well written, {l}. It sounded just like you.
k You gave them {vn}, {l}. I trusted you.`,
  're.nam.face|re.nam.face.me': `
q What would you have done?
q Who told you that?
r I didn't mean, they said it was only a talk, I was hungry.
r I'm sorry, I'm sorry, I thought they'd let you go.
o Don't shout. Yes. It was me.
o Get out of my way.
t It was a loaf. Two, in the end.
t There was no bread at home. Then there was.
p I can only say how very sorry I am.
p It was unforgivable. I do see that.
w It was a small loaf, if that helps.
w I'd hoped you'd never learn to read.
k Yes. I've wanted to tell you every single day.
k I did it for mine at home. I hate myself for it.`,
  'nam.home': `
q Who was it? Who talked to them about me?
r I'm out, they knew things, somebody told them, who?
o Tell me who's been talking about me.
t They had a page on me. Both sides.
p It's good to see you. Somebody had been rather talkative.
w I'm back. They knew what I had for supper. Fancy that.
k I'm home, {l}. Somebody gave them my name. It hurts.`,
  'nam.tell|nam.tell.me': `
q What if it was me? Who gave the police {vn}?
r It was me, I gave them {vn}, I've said it now.
o Sit down. It was me who told the police. Don't speak yet.
t The letter to the police. That was my pen.
p I owe you the truth. It was I who gave them {vn}.
w You've been looking for the informer. You can stop looking.
k I gave them {vn}. I can't carry it any more.`,
  're.nam.tell|re.nam.tell.me': `
q You? You sat here and ate with us?
r No, no, don't say that, not you, say it wasn't.
o Say that again. Slowly.
t The chair's there. Or the door.
p Thank you for being honest. I think you should go.
w And here was I, suspecting the cat.
k I think I knew. I didn't want to know.`,
  'nam.sit': `
q Have you eaten today?
r All right, all right, stop, you've said it, sit, just sit.
o Sit down. Drink that.
t There's tea in the pot.
p Please, sit. Let's not say any more.
w Well. Now we both need a chair.
k Come here. You did a terrible thing. Come here.`,
  'nam.out': `
q How do you even stand there?
r Go, go away, I can't, please just go.
o Out. Leave the bread.
t There's the door.
p I must ask you to leave now.
w Mind the step. I'd hate you to fall.
k I can't have you here. It hurts too much. Go.`,
  'nam.let-go': `
q {x} gave them {vn}. Why did I say nothing?
r {x} said yes, {he} gave them {vn}, and I just went.
o Leave {x} alone. {He} gave them {vn}. {He} told me so.
t {x} said yes. {He} gave them {vn}. I put my hat on.
p {x} was honest about {vn}. I thanked {him}.
w {x} gave them {vn}. {He} said so. I said, good soup.
k {x} gave them {vn}. I can't hate {him}.`,
  'nam.cut': `
q How can I stand next to {x}? {He} gave them {vn}.
r Never, never let {x} near me, {he} gave them {vn}.
o Don't let {x} near me. {He} gave them {vn}.
t {x} gave them {vn}. {He} queues at the back now.
p I've asked {x} not to greet me. {He} gave them {vn}.
w {x} gave them {vn}. We no longer swap recipes.
k {x} gave them {vn}. We're finished. I cried after.`,
  'nam.unmoved': `
q How can {x} say {he}'d give them {vn} again?
r {x} said yes, {he} said {he}'d do it again, {he} looked at me!
o Watch {x}. {He}'d give them {vn} again.
t {x} gave them {vn}. {He}'d do it again. {He} said so.
p {x} gave them {vn}. {He} thinks it was right.
w {x} gave them {vn}. {He}'d like a medal.
k {x}'d do it again. That's what frightens me about {him}.`,
  'nam.denied': `
q If it wasn't {x}, why did {he} look away from me?
r {x} says no, not {him}, {he} said it to the wall, the wall!
o Don't believe {x}. {He} gave them {vn}.
t {x} says it wasn't {him}. {He} said it to the wall.
p {x} tells me it wasn't {him}. I didn't like to press.
w {x} says it wasn't {him}. {He} told the wall so.
k {x} lied to me about {vn}. That hurts more.`,
  'nam.wrong': `
q Do I look like an informer? {x} thinks I am.
r {x} called me an informer, on the stairs, it wasn't me!
o Tell {x} it wasn't me. I never informed on anybody.
t {x} said informer. On the stairs. Four doors were open.
p {x} seems to think I'm an informer. I'm sure {he}'s upset.
w I'm an informer now. {x} says so. I'd expected a pay rise.
k {x} called me an informer. I've known {him} for years.`,
  'eco.face|eco.tell': `
q Would you have asked {x} to {his} face? I did.
r I said it to {x}, about {vn}, I was shaking.
o Ask {x} what {he} told the police. I did.
t I asked {x} about {vn}. {He} looked at the floor.
p {x} and I have spoken about {vn}. It's clear.
w I've had a talk with {x}. About spelling. And names.
k I asked {x} about {vn}. I wanted {him} to say no.`,
  'eco.home': `
q Somebody gave them my name. Was it somebody here?
r Somebody told them, about me, I look at everyone, everyone.
o Watch who you talk to. Somebody gave them my name.
t They had my name on paper. Somebody's pen.
p Somebody seems to have recommended me to the police.
w Somebody gave them my name. I'd like to return the favour.
k Somebody gave them my name. I can't trust my own stairs.`,
  'noe.name|noe.name.kin': `
q Will we ever find out who gave them {vn}?
r I never found out who told them, I lie there and count.
o Stop looking for who told them. We'll never know.
t They had a letter. No name on it. That's all we'll get.
p I suppose we'll never know who gave them {vn}.
w Who told them? No idea. I thank everybody, to be safe.
k Somebody told on us, and says good morning. I can't bear it.`,
  'last.name': `
q Does {x} know, do you think? That it was me who told them?
r I gave them {x}, nobody knows, every knock, I think it.
o Never ask me about {x}.
t {x}'s name. My writing. It's still in their drawer.
p {x} is always so courteous to me. If {he} knew what I wrote.
w I gave them {x}. {He} still holds the door for me.
k I gave them {x}'s name. I'll carry that until I die.`,
  'inform.nothing': `
q Why haven't they come for {x}? I told them, didn't I?
r I told them about {x}, nothing happened, is that worse?
o Forget I ever said {x}'s name to them.
t I gave them {x}'s name. {x}'s lamp was on last night.
p I did mention {x} to them. It wasn't needed, it seems.
w I told on {x}. They weren't interested. Insulting.
k I told them about {x}. Thank God they never came.`,

  // PLEA
  'ple.ask|eco.plea|petition.free': `
q Is there anybody up there I can ask about {x}?
r I've asked for {x}, I wrote it three times.
o Give {x} back. That's what I wrote. Four words.
t One page, about {x}. Second window. They stamped it.
p I've written about {x}. I began with "Most respectfully".
w I've asked for {x} back. I said we'd kept the box.
k I asked them for {x}. I wrote that I can't sleep.`,
  'ple.no': `
q Why don't they answer about {x}? Is no even an answer?
r Nothing about {x}, nothing, not a line, what does it mean?
o Don't tell me to wait. There's no answer about {x}.
t No letter about {x}. The box is empty.
p They haven't had time to answer about {x}, I'm sure.
w No answer about {x}. They must be admiring my writing.
k They won't answer about {x}. It's like shouting into snow.`,
  'ple.again': `
q Does it help to ask twice? I've asked for {x} again.
r I've been back about {x}, he knew my face, I went anyway.
o Tell them I'm coming about {x} every day. Every day.
t That's {n} pages about {x}. Same window.
p I've troubled them about {x} again. I did apologise.
w I've asked for {x} {n} times. They know my hat.
k I'll ask for {x} until they're sick of me. I love {him}.`,
  'ple.yes|ple.who': `
q Did they tell you it was me who asked for you?
r I wrote to them, I asked, I asked, and here you are!
o Don't waste it, {l}. I signed for you.
t There's a paper with your name on it. I signed it.
p I hope you don't mind, {l}. I wrote to them about you.
w I signed for you, {l}. Try to be worth it.
k I asked for you, {l}. Every day. I'd have asked for years.`,
  're.ple.who|re.ple.yes': `
q You signed? With your own name?
r You shouldn't have, they'll have your name now, oh no.
o Don't do that again.
t It's a lot of paper, for me.
p I don't know how to thank you.
w Then I'm yours to look after. Sorry.
k You did that? For me?`,
  'noe.plea': `
q Will they ever answer about {x}?
r I asked about {x}, they never said, not one word, not one.
o Stop waiting for a letter about {x}. There isn't one.
t I asked about {x}. No paper ever came back.
p They never did reply about {x}. I expect they're busy.
w Still waiting to hear about {x}. I'm getting good at it.
k They never answered about {x}. I'd have settled for a no.`,

  // ILLNESS kept quiet, and illness
  'hus.ask': `
q You won't tell {x}, will you? About the blood?
r It's nothing, it's a bit of blood, don't tell {x}, please.
o Not a word to {x} about the blood.
t There's blood on the cloth. {x} doesn't need to see it.
p I'd be so grateful if you didn't mention the blood to {x}.
w It's only blood. I've got more. Don't tell {x}.
k I can't bear for {x} to know about the blood. Promise me.`,
  're.hus.ask': `
q How long has it been like this?
r Oh no, oh, how much, no, I won't, I won't say.
o Then see the clinic. Tomorrow.
t That's not a small stain.
p It isn't my place to say anything.
w I saw nothing. It was very red, that nothing.
k I promise. But I'm frightened for you.`,
  'hus.late.any': `
q Did you all know {x} was ill? Why did nobody tell me?
r They knew, about {x}'s cough, they all knew, I didn't.
o Don't hide blood from me again. Not like with {x}.
t {x}'s cloths were behind the boiler. All that blood.
p I gather {x} was ill for weeks. I wasn't informed.
w {x} told everyone it was dust. Except me, it seems.
k {x} hid it from me for weeks. I'd have stayed home.`,
  'hus.told': `
q Did you know {x} is coughing blood? Did {he} tell you?
r I promised {x}, I promised, but there was blood.
o Go home to {x}. {He}'s coughing blood. Go now.
t {x}'s cough. There's blood in the cloth.
p I gave {x} my word. But you should know there was blood.
w {x} says it's dust. It's red dust. You ought to look.
k {x}'s coughing blood. I love {him} too much to keep quiet.`,
  'hus.asked': `
q Is {x} ill? Is there something I'm not being told?
r {x} goes out to cough, {he} thinks I don't hear, is it bad?
o Tell me what's wrong with {x}.
t There's a cloth of {x}'s missing. {He} washed it at night.
p Forgive me for asking. Has {x} said anything to you?
w {x}'s suddenly very keen on washing. Any idea why?
k I'm worried sick about {x}. Has {he} told you anything?`,
  'cough|failing.self|sick': `
a I'm not getting up today.
a I've got a fever, I think.
a I can't get warm.
a My chest hurts when I lie down.
a I'll be all right. I need to sleep.
q Is it warm in here, or is it me?
q Can you do my shift? Just the one? Would they notice?
r It's only a cough, it's nothing, it's nearly gone.
r I'm up, I'm getting up, I just need, give me a minute.
o Stop looking at me. Open the window.
o Don't write me down as ill. Give me my boots.
t It's dust. The room's dusty.
t The stairs were long. I'll sit by the wall.
p I'm so sorry about the noise. It's just my chest.
p Please don't trouble yourself. It'll pass.
w I'm practising. I'll have a tune by Sunday.
w I'm not ill. I'm just lying down very slowly.
k I don't feel well, {l}. Will you sit with me a bit?
k I'm frightened of the nights, with this chest.`,
  'cough.heard': `
a You've been coughing all night, {l}.
a That cough's no better, {l}.
a You should lie down, {l}.
q How long have you had that cough, {l}?
r That cough, {l}, I heard it all night, that's not good.
o Go to the clinic with that cough, {l}. Today.
t That cough went on until four, {l}.
p I did hear a cough, {l}. Are you quite well?
w You kept good time last night, {l}. With that cough.
k I lay and listened to you cough, {l}. I was so worried.`,
  nurse: `
a Drink this, {l}. Slowly.
a I've brought you some soup, {l}.
a Try and sleep, {l}. I'll be here.
q Can you manage one spoon? Just one?
r Don't go to sleep, not yet, talk to me, say anything.
o Drink. All of it. Lie down, {l}.
t Water's by the bed. The bucket's on the left.
p May I just turn your pillow, {l}?
w You look dreadful, {l}. Eat, or I'll sing.
k I'm here, {l}. I'm not going anywhere tonight.`,
  'failing|failing.worn|failing.fever|failing.grief|failing.hunger|nurse.about': `
a {x}'s got worse.
a I was up all night with {x}.
a {x} isn't eating.
a I don't know what else to do for {x}.
a {x}'s got a fever. It won't come down.
q Is {x} getting worse? Or am I imagining it?
q Who's sitting with {x} tonight? Can you?
r {x}'s bad, {he}'s really bad, I don't know what to do.
r I don't like how {x} breathes, I keep listening.
o Sit with {x} tonight. Keep {him} awake.
o Get {x} to the clinic. I don't care who's in the queue.
t {x} left half the bowl. Yesterday it was a quarter.
t {x}'s lamp was on all night. Two buckets.
p I'm a little concerned about {x}. {He} isn't quite {himself}.
p {x} says {he}'s fine. I didn't like to contradict {him}.
w {x} didn't complain once today. It must be serious.
w {x}'s a bad colour. The soup looks better.
k I'm afraid for {x}. I sit and count {his} breaths.
k {x}'s so ill. I'd take it from {him} if I could.`,
  better: `
a {x}'s up again. {He} had some soup.
a {x}'s a lot better today.
a {x}'s fever's gone down.
q Did you see {x}? Up on {his} feet? Would you believe it?
r {x}'s better, {he} ate, {he} ate all of it, I could dance!
o Give {x} some more soup. {He}'s getting better.
t {x} finished the bowl. The fever's gone.
p I'm so pleased to say {x} is much improved.
w {x}'s complaining about the soup. {He}'s cured.
k {x}'s better. I went out on the stairs and cried.`,
  'better.self': `
a I'm feeling better. I had some soup.
a The fever's gone. I'm just tired.
a I'm up. I might go out tomorrow.
q Is there any soup? Can I have two?
r I slept, I slept all night, I'm hungry, I'm actually hungry!
o Give me my boots. I'm going to work.
t The fever's gone. Two bowls of soup.
p Thank you all for your patience. I'm quite well again.
w I'm better. You can stop whispering.
k I'm better, {l}. You sat with me. I won't forget it.`,
  'last.hush|noe.hush': `
q Should I have said something? About {x}'s cough?
r I knew {x} was ill, I promised, I kept quiet, I still do.
o Don't ask me about {x}'s cough. I promised.
t {x} burns the cloths now. I buy the matches.
p {x} asked me to be discreet about the cough. I have been.
w {x} says it's dust. Red dust. It's a new kind.
k I gave {x} my word about the cough. It's eating me up.`,

  // IN BETWEEN. Nothing new has happened to somebody we follow, and what did happen has not gone away.
  'mid.back': `
a I still can't sleep with the lamp off.
a I walked to the queue and back. That was enough.
a My hands are better. I can do buttons again.
a I keep waking up and looking for the door.
q Is it me, or do people stop talking when I come in?
q Has anybody asked about me, since they let me out?
q Do you check the lock at night? How many times?
r I still wake at four, that's when they came, every night.
r I can't eat with the door behind me, can we swap?
r I keep my papers on me now, all of them, even asleep.
o Don't come up behind me like that.
o Let me sit where I can see the door.
o Knock first. Always. I mean it.
t My laces are string. The police kept the good ones.
t The fourth stair creaks. That's how you hear them coming.
t I counted sixty tiles in there. This floor's got forty.
p I'm quite recovered, thank you. I just don't care for keys.
p People are very kind. They cross over quite politely.
p Would it be a nuisance if we left the door open?
w I get a whole yard to myself in the queue now.
w The police said to come again. I said I'd think about it.
w I miss the cells. You always knew who'd be in.
k It's good to be home. I still count you all at night.
k I snapped at you this morning. I'm sorry. It's that cell.
k I want people round me, and then I want them to go.`,
  'mid.back.seen': `
a {x} hasn't said a word about the cells.
a {x} ate something today. Not much.
a {x} got up in the night and checked the door.
q Does {x} talk to you? {He} doesn't talk to us.
q How long does it take, after the cells? Does anyone know?
r {x} jumps when I put a cup down, I hardly dare now.
o Don't ask {x} about the cells. Talk about the weather.
t {x} sleeps in {his} boots now.
t {x} eats standing up. By the door.
p {x}'s quite well, thank you. {He}'s resting.
w {x}'s home. Most of {him}.
k {x}'s home, and I still miss {him}. Is that silly?`,
  'mid.guilt': `
a I keep hearing about {x}.
a I walked past {x}'s door today.
a I didn't sleep. I was thinking about {x}.
q Has anybody heard how {x} is?
q Do you ever go past {x}'s door? Is it dark?
r I dreamt about {x}, it was nothing, we were just talking.
r I don't go past {x}'s door now, I go round, it's quicker.
o Don't talk about {x} while I'm eating.
o Take this to {x}'s people. Don't say who it's from.
t {x}'s window's dark.
t I pass {x}'s door twice a day. It's eleven steps.
p One does hope {x} is being treated decently.
p I always found {x} perfectly pleasant.
w Everybody's on about {x}. I've gone off conversation.
w {x}'s all anybody talks about. We could try the weather.
k I keep thinking of {x}. I couldn't tell you why.
k I'd like to do something for {x}'s people. Quietly.`,
  'mid.held': `
a Still nothing from {x}.
a I asked about {x}. They said to come back.
a I've washed {x}'s shirt. It's ready for {him}.
a It's strange here without {x}.
q Do you think {x}'s asleep by now?
q Do they tell {x} that we ask?
r I laid {x}'s place again, I forgot, I had to take it away.
r I heard keys, I thought, {x}, but it was only the depot.
o Leave {x}'s things where they are.
o Save {x}'s share. Don't argue.
t {x}'s boots are by the door. Toes out.
t {x}'s share's in the tin. It's going green.
p I've kept {x}'s place. I do hope that's all right.
p Might one send {x} a pair of socks, do you think?
w {x}'s missing nothing. It was turnip again.
w It's quiet without {x}. I'd pay to be shouted at.
k I told {x} about my day. To the empty bed, I mean.
k I miss {x} most at supper.`,
  'mid.grief': `
a {x}'s coat's still on the hook.
a I can't give {x}'s things away yet.
a I dreamt about {x} last night.
a I keep setting a place for {x}.
q Is it wrong that I laughed today? So soon after {x}?
q Did {x} ever tell you what {he} wanted done with the coat?
r I said good morning to {x}, out loud, I'd forgotten.
r I keep saving things up to tell {x}, I had three today.
o Nobody sits in {x}'s place.
o Say {x}'s name out loud. Don't whisper it.
t {x}'s comb's on the shelf. There's hair in it.
t {x}'s cup. I wash it with the others.
p People ask after {x}. I say thank you. I don't know why.
p I'm managing. {x} did leave everything very tidy.
w {x} would have hated a fuss. {He} was spared that.
w {x}'s side of the bed's all mine. I still don't use it.
k I talked to {x} on the way home. It helps a bit.
k I'm forgetting how {x} laughed.`,
  'mid.taker': `
a There's still some of that bread left. Have it.
a I won't take bread again. I mean it.
a Nobody's asked me about the bread yet.
q Does it show on me? That I took bread?
q If they searched here, would they look behind the stove?
r When the depot door goes I think it's about the bread.
r I counted the bread, I counted it again, somebody'll see.
o Nobody opens that cupboard but me.
o Eat your bread over the bowl. No crumbs.
t There's flour in the seam of my coat. It won't come out.
t The bread's gone hard. It still counts as stolen.
p I'd be obliged if nobody mentioned the bread.
p Do they count at the depot every day, would you know?
w I must be the only thief here who's still hungry.
w That was good bread. It tasted of other people's.
k I look at them in the queue, and I took their bread.
k I'd give that bread back, if I could bear to say so.`,
  'mid.leave': `
a I've mended my boots. They'll do for a long walk.
a I've paid what we owe for the coal.
a I went round and said good evening to everybody.
a I can't eat tonight. Have mine.
q If you could take one bag, what would go in it?
q How cold does it get out there at night, do you think?
r If I wasn't here one day, you'd be all right, wouldn't you?
o Learn to light that stove yourself. Now, while I'm here.
o Don't ask me about next week.
t One bag. It doesn't hold much.
t New candle. Dry matches. Best keep them together.
p I'd like you to have my good spoon. No reason.
w I'm thinking of travelling. I may get as far as the queue.
k I watched you all asleep last night. I watched a long time.
k Be good to each other, will you? Just generally.`,
  'mid.stayed': `
a I've put my coat back on its hook.
a I can see the fence from the stairs. I try not to.
a I don't think I'd try the fence again.
a I walked as far as the fence and came back.
q Do you ever look at the fence? Or is it just me?
q Would it have been any better, past the fence?
r I don't look at the fence, I don't, I looked once today.
o Stop looking at the fence. Eat.
t The bag's under the bed. It's empty.
t From the third floor you can see over the fence. Snow.
p I walked by the fence today. Only for the air.
w Still here. The fence sends its regards.
k I think about the fence less. I think that's worse.`,
  'mid.sore': `
a {x} and I still aren't speaking.
a I saw {x} today. We didn't say anything.
q Why does {x} still say good morning to me?
r I saw {x} coming and I crossed over, I just crossed over.
o Don't put me next to {x}.
t {x} looks at the ground. So do I.
p {x} and I nod. That's all it needs to be.
w {x} and I are on excellent terms. We don't speak.
k I used to like {x}. I miss that more than the bread.`,
  'mid.owing': `
a I've put a slice aside for {x}.
a I still owe {x} that loaf.
q How am I to pay {x} back? With what?
r I owe {x} bread, I count it in my sleep, I never have it.
o Save half of that. It's for {x}.
t {x}'s loaf. I've got a quarter of it.
p I really must settle with {x}. One hates to owe.
w {x} smiles at me now. It's the loaf {he}'s smiling at.
k {x}'s been so patient about the bread. That's the worst.`,
  'mid.hurt': `
a My side still hurts when I lie on it.
a I don't go out after dark now.
q Would you know them again? The ones who hit me?
r I take the back stairs now, it's darker, but it's empty.
o Walk with me. Don't ask why. Walk.
t Two ribs. They click when I bend.
p It hardly shows any more, does it?
w My nose has moved. I'm told it's an improvement.
k I'm not even angry with them. I just won't go out alone.`,

  'mid.want': `
a I've still got the {word}.
a I had the {word} out again this morning.
a I've found a better place for the {word}.
a I haven't told anybody else about the {word}.
a The {word}'s all I've got from before.
a I look at the {word} before I go to sleep.
q Is it silly, still keeping that {word}?
q Would you have kept a {word}, all this time?
r I lost the {word}, I turned the room over, it's here.
o Don't touch the {word}. Put it back.
o Nobody sells the {word}. I don't care how hungry we get.
t The {word}'s where it always is. I checked.
p I'd be grateful if nobody moved the {word}.
w I got the {word} out again. It's still not talking.
k I took the {word} out last night. Just to hold it.
k I'd show you the {word}, but I'd only cry.`,
  'mid.well': `
a I managed the stairs today without stopping.
a I'm eating again. I finished mine.
a I still get tired by the afternoon.
a I've washed the sheets from when I was ill.
a I went out for a bit. The air did me good.
a I slept right through last night.
q Do I look better to you? Honestly?
q Should I still be this tired? Now that I'm well?
r I felt my head again, it's cool, it's fine, is it fine?
o Stop asking me how I am. Pass the bread.
o Don't carry that for me. I'm not ill any more.
t The fever took two belt holes.
t There's one powder left. It's for next time.
p I'm so much better. You may all stop whispering.
p I'm sorry I was such a nuisance when I was ill.
w I was ill for days and I missed nothing. I asked.
w The fever made me thin. I hadn't much to work with.
k I was so frightened when I was ill. I didn't say.
k I heard you all moving about when I was ill. It helped.`,
  'mid.nothing': `
a I saw {x} in the yard. I went the other way.
a {x} asked how I was. I said fine.
a I was going to talk to {x}. I didn't.
a {x} looks well. I'm glad.
q Does {x} look at me strangely, or is that just me?
r {x} said good morning, I said it back, I think I did.
o Don't sit with {x}. I've got my reasons.
t {x} held the door for me today.
p {x} and I had a very civil word about the weather.
w {x} wished me good health. I'm taking it badly.
k {x} was so nice to me today. I wished {he} hadn't been.`,
  'mid.asked': `
a Nobody's said anything more about my petition.
a I went by the office about my petition. It was shut.
q Do you think anyone reads them? The petitions?
r My name's on that petition, it's up there, with my name on.
o Go and see if there's an answer to my petition. I can't.
t Nine lines, my petition. One comma.
p I do hope my petition wasn't too forward.
w I expect my petition's propping up a table by now.
k I put my whole heart in that petition. For bread.`,

  // THE ACT. Said by whoever gives a name to the police, on that day, before anybody is arrested. It sounds like nothing. It is understood afterwards.
  'nam.sense.spell': `
q How do you spell {x}? I always get it wrong.
q Is there an h in {x}'s other name? Do you know?
r {x}, how's it written, {x}, I just want it to be right.
r How do you write {x}, I've started twice, I smudged it.
o Spell {x}'s full name for me. Slowly.
o Write {x}'s name down for me. All of it. Clearly.
t {x}'s other name. There's a letter in it I can't place.
t {x}. Is that one word on the door, or two?
p Might I ask how {x} spells {his} name? It's for a list.
p Would you know {x}'s full name? I'd hate to get it wrong.
w How do you spell {x}? I'd hate to insult {him}.
w Remind me how {x} is spelled. My school burned down.
k How do you write {x}? I want to get it right, for once.
k I've known {x} for years. How do you spell the rest of it?`,
  're.nam.sense.spell': `
q The way it sounds. Why do you ask?
q Why? Is somebody writing to {him}?
r The way it sounds, I think, why, is something wrong?
o Go and read it off {his} door.
t It's on {his} door. Black paint.
p I believe it's on the door, if you'd care to look.
w Like everybody else does. With a pencil.
k Just how it sounds. Are you two friends again? Good.`,
  'nam.sense.door': `
q Does {x} still sit up late? Who goes there?
q Which door's {x}'s? The left one?
r Is {x} in tonight, I only ask, it's nothing, is {he} in?
r Which door's {x}'s, I'd hate to knock at the wrong one.
o Tell me which door is {x}'s.
o Tell me when {x} gets home at night.
t {x}'s door. Is it the third one, or the fourth?
t {x}'s lamp. It's lit until eleven, is it?
p Forgive me, which door would be {x}'s?
p Would {x} be at home of an evening, do you think?
w Which floor's {x} on these days? I've lost count.
w Does {x} ever go out? I'd hate to call at a bad time.
k Is {x} home in the evenings? I was thinking about {him}.
k I don't even know which door is {x}'s. Isn't that awful?`,
  're.nam.sense.door': `
q Why? Has {he} done something?
q Couldn't you ask {him} yourself?
r I don't know, I think so, why, is something wrong?
o Ask {him} yourself.
t Second floor. Blue coat on the hook.
p I'm sure {he}'d be delighted to be asked.
w Planning a party?
k {He}'d be so glad if you called. {He} gets lonely.`,
  // The same, from somebody who gave the name in the cells and has just come home.
  'nam.sense.cells': `
q Has {x} got a warm coat, do you know?
r Is {x} all right, have you seen {x}, I just wondered.
o Tell {x} to wear something warm. Don't say I said so.
t Two blankets. That's what {x} should have in the bed.
p Would you give {x} my regards? I'd rather not knock.
w Does {x} own a good coat? No reason. It's winter.
k If you see {x}, be nice to {him}. Will you? Just be nice.`,
  're.nam.sense.cells': `
q Why don't you ask {him}?
r Why, what's happened, what do you mean?
o Sit down. You've only just got home.
t It's grey. It's got two buttons.
p How thoughtful of you.
w I'll put it in the book.
k You've only just got home, and you think of others.`,
  // One went to the grate and nobody came.
  'lea.alone': `
q Did you see {x} that night? {He} never came to the grate.
r I waited at the grate for {x}, I waited, {he} never came.
o Don't ask me where I was. {x} didn't come to the grate.
t I was at the grate. {x} wasn't.
p I was to meet {x} at the grate. {He} must have been busy.
w I spent the night at the grate. {x} sends no apologies.
k I waited for {x} at the grate. I'd told myself {he}'d come.`,
  // One went, and the other one is still here.
  'lea.without': `
q Did {x} wait for me? At the fence? How long, do you think?
r {x} went, without me, I was meant to go, I had my coat on.
o Don't look at me like that. {x} went. I didn't.
t {x}'s over the fence. My bag's under the bed.
p {x} went under the fence. I'm afraid I was late.
w {x} went without me. I'd only have complained.
k {x} went without me. I'm glad {he} went. I am.`,
  // THE NIGHT AT THE GRATE, between the two, some days later: one waited and the other one did not come.
  'lea.night.stood': `
q Did you ever mean to come, {l}? To the grate?
q How long did you think I'd wait at that grate, {l}?
r I waited at the grate, {l}, I thought they'd shot you.
r You didn't come, {l}, I stood at that grate, I counted.
o Look at me, {l}. I stood at that grate. Where were you?
o Don't smile at me, {l}. I stood at that grate all night.
t The grate, {l}. All night. Both my boots were wet.
t I had two tickets' worth of bread at that grate, {l}.
p I waited at the grate, {l}. Was it the wrong night?
w It's a nice grate, {l}. You should come and see it.
w I met a rat at the grate, {l}. He was on time.
k I waited at the grate, {l}. I'd have waited till spring.
k I wasn't cold at that grate, {l}. I was afraid for you.`,
  're.lea.night.stood': `
q What was I meant to do? Leave them all asleep?
q Would you have gone, if it was you upstairs?
r I had my coat on, I had it on, I couldn't, I couldn't.
o Don't ask me that. Not here.
o Hit me, if you want. Then let it go.
t The bag was packed. It's still packed.
p I'm so very sorry. There isn't an excuse.
w I got as far as the door. It's a good door.
k I looked at them asleep, and I couldn't. I'm so sorry.`,
  // Both of them stayed.
  'lea.night.neither': `
q Would we really have gone, {l}? Under the fence?
q Do you think we'll be sorry, {l}? That we stayed?
r We nearly went, {l}, under the fence, I still shake, look.
o We don't talk about the fence again, {l}. Not one word.
o Unpack that bag, {l}. We're not going anywhere.
t Two bags, {l}. I've put the bread back in the tin.
t The grate's still loose, {l}. I walked past it.
p I'm glad we stayed, {l}. I think. One ought to be glad.
w We nearly left, {l}. It's the furthest I've ever been.
k I think of the fence, {l}. I'd have held your hand.
k I'm glad you're here, {l}. I wish we'd gone. Both.`,
  're.lea.night.neither': `
q Do you wish we had?
r Don't say it, somebody'll hear, don't say it.
o Put the bag away.
t The drain's still there.
p Perhaps it's best we leave it at that.
w There's always next winter.
k I know. I think of it too. Every night.`,

  // A PAPER signed by somebody who cannot read: the signs, the pen, the paper held up, and what is said then.
  'hid.unread.1|hid.unread.2|hid.unread.3|hid.unread.4': `
q What does it say up there? Can you see from here?
q Would you read me that? Did I leave my glasses somewhere?
r Read it to me, would you, the light's bad, it's very bad.
r I've seen it, I have, I just, what did you think it said?
o Read that out. Loud. So they can all hear.
o You tell me what it says. I want to hear you say it.
t There's a new notice. White one. Two stamps.
t My glasses are at work.
p Might I trouble you to read me that? The light's so poor.
p I seem to have the wrong glasses. Would you mind?
w Read it to me. You've got the voice for it.
w I never read notices. They only encourage them.
k Read it to me, would you? I like it when you read.
k You read it, dear. I'd only worry I'd got it wrong.`,
  'pap.sign': `
q Do you ever sign things, and wonder afterwards?
r I signed something, he held the pen out, I just signed.
o Don't ask what I signed. I signed it. It's done.
t One paper. One pen. He pointed, and I signed.
p He was waiting so patiently. I didn't like to ask. I signed.
w I signed something today. It had a lovely margin.
w I signed something. I'm told my signature's very fine.
k I signed a paper today. I've had a bad feeling ever since.
k I signed a paper, and I was too ashamed to ask what it was.`,
  'pap.statement': `
q Is this your name, {l}? Under these lies about me?
r You signed this, {l}, about me, I never said it!
o Look at this, {l}. It's about me. You signed it.
t Police paper, {l}. My name on top. Yours below.
p There's a statement about me, {l}. In your hand.
w I'm dangerous, {l}. It says so here. You signed it.
k You signed this against me, {l}. What did I do?`,
  'pap.shift': `
q Did you offer them four more hours, {l}? For us both?
r Four hours more, {l}, you signed for me, I can't!
o Four hours extra, {l}. You signed for me. Explain that.
t Four extra hours, {l}. Two names. One pen. Yours.
p It seems we've volunteered, {l}. Four hours. In your hand.
w We love our work, {l}. Four hours more of it. You signed.
k I'm so tired, {l}. Why sign us up for four more hours?`,
  'pap.card': `
q Why does it say you gave up my bread card, {l}?
r They kept my card, {l}, they said you signed it away!
o Tell me why you signed away my bread card, {l}.
t My bread card's gone, {l}. The paper has your name.
p They kept my bread card, {l}. You kindly offered it.
w I've given up bread, {l}. You signed for me.
k You gave them my bread card, {l}. Am I not to eat?`,
  'pap.room': `
q Why's the warm room sealed, {l}? Did you sign this?
r They sealed the warm room, {l}, and it's your name!
o Look at that door, {l}. You signed the room away.
t There's a seal on the warm room, {l}. And your name.
p The warm room's sealed, {l}. You seem to have signed.
w We gave them the warm room, {l}. How generous of us.
k You signed away the warm room, {l}. We'll freeze.`,
  'pap.debt': `
q Since when do we owe two sacks, {l}? Why sign that?
r Two sacks, {l}, we owe two sacks, you signed for it!
o Explain this, {l}. We owe two sacks now. You signed.
t Half a loaf, {l}. We owe two sacks. You signed.
p It seems we owe two sacks, {l}. You signed for them.
w We owe two sacks, {l}. You might have saved me some.
k They kept half our bread, {l}. Why did you sign?`,
  'pap.owned': `
q How was I to know? I can't read. Did you never notice?
q Do you know what it's like, saying it? I can't read.
r I can't read, there, I can't, I never could, I just signed.
r I looked and looked at it, I can't read, I'm sorry.
o Don't shout. I can't read. Now you know.
o Read it to me. All of it. I can't.
t It's marks. It's only ever been marks. I can't read.
t I know my name. The rest is marks.
p I'm afraid I can't read. I should have mentioned it.
p Forgive me. I never learned to read. I meant to say.
w I can't read. I thought I'd carried it off rather well.
w I nodded in the right places. I can't read a word.
k I can't read. I was ashamed. I was more ashamed than afraid.
k I can't read, {l}. I'd never have hurt you. I can't read.`,
  'pap.lied': `
q Of course I read it. What do you take me for?
r I read it, yes, I read it, of course I did, all of it.
o I read it. I signed it. Leave it.
t I had it in front of me. I read it.
p I did read it, thank you. Quite carefully.
w I read it twice. I thought it dragged in the middle.
k I read it. Don't look at me like that. I read it.`,
  'pap.unbelieved': `
q You can't read? You? Do you think I'm stupid?
r You can, you can read, I've seen you with the notice!
o Don't lie to me. Everybody can read.
t You had the notice in your hand. Every morning.
p I'm afraid I find that very hard to believe.
w You held the paper the right way up. I'll give you that.
k I wish I could believe you. I want to so much.`,
  'pap.took-back': `
q That paper I signed. What if I never read it? If I can't?
r I said I'd read it, that paper, I didn't, I can't read.
o Listen. I lied about that paper. I can't read.
t That paper. I never read it. I can't.
p I wasn't truthful about that paper. I can't read.
w About that paper I'd read twice. I can't read once.
k I'd rather you thought me cruel than stupid. I can't read.`,
  'pap.known': `
q Why didn't you just ask me? I'd have read it to you.
r Oh, no, and I kept handing you things to read.
o Next time you bring it to me. Before you sign.
t I'll read things out from now on. At supper.
p Thank you for telling me. It can't have been easy.
w And I'd wondered why you never laughed at my notes.
k Oh, come here. Come here. We'll go and get it back.`,
  'pap.torn': `
q Did you see the clerk put that paper in the stove?
r It's gone, the paper, the clerk burned it, I saw it burn!
o Forget that paper. It's in the stove. It's over.
t The clerk put the paper in the stove. With the tongs.
p They were good enough to burn that paper for us.
w The clerk burned the paper. First warmth from that office.
k They burned that paper. We held hands the whole way home.`,
  'pap.stands': `
q So a signature counts, even from somebody who can't read?
r It stands, the paper, they said it's signed, it's signed.
o Don't go back about that paper. It stands.
t They won't tear it up. It's signed. The paper stands.
p They explained it nicely. The paper is signed, so it stands.
w They said it was a good signature. The paper stands.
k They laughed at us about that paper. I was so ashamed.`,
  'pap.understood': `
q Shall I read you the notice? Just because I feel like it?
r I'll read it out, I always read out loud, I do, don't I?
o Sit down. I'm reading this out. Listen.
t New notice. "Bread at six." That's all it says.
t This tin says "peas". The big one says "soap".
p Would you mind if I read aloud? It helps me think.
w I'll read it out. I like the sound of myself.
k I'll read to you tonight. No reason. I'd just like to.`,
  'pap.kept': `
q Did {x} really know what was in that paper?
r {x} read that paper, {he} read it, and {he} still signed.
o Don't hand {x} anything to sign.
t {x} read the paper and signed it. That's what {he} says.
p {x} tells me {he} read that paper. We leave it at that.
w {x} read that paper and signed it. It takes all sorts.
k {x} knew what was in that paper. I can't get past it.`,
  'pap.too-late': `
q {x} had a paper with my name on it. What does it say?
r I found a paper, {x}'s, my name's on it, I can't read it.
o Take this paper of {x}'s away. My name's on it. Take it.
t {x}'s paper. My name at the bottom. The rest is marks.
p I found a paper of {x}'s. My name's on it. I kept it.
w {x} left me a paper. I'm told I wrote part of it.
k {x} kept a paper I signed. I'll never know what I did.`,
  'pri.dried-up': `
q Has {x} stopped asking for bread? Why?
r {x} hasn't come, not for days, for the bread, is it over?
o Nobody's to give {x} any more bread. {He}'s stopped asking.
t {x} hasn't come for the bread. The half loaf's still here.
p {x} no longer calls about the bread. I haven't enquired.
w {x}'s stopped coming for bread. I almost miss {him}.
k {x} doesn't come for bread now. I still jump at knocks.`,

  // TWO SACKS
  'bla.count|eco.count': `
q Why would I take two sacks? Do I look strong enough?
r They think it's me, two sacks, I never touched them, never!
o Get this straight. I didn't take those two sacks.
t Two sacks short. My initials on the sheet. Not my sacks.
p There's been a misunderstanding. About two sacks.
w I'm supposed to have eaten two sacks. Look at me.
k They think I stole two sacks. You saw how they looked.`,
  'bla.by': `
q They're blaming {x} for the sacks. What do I say?
r They're blaming {x}, for the sacks, I just stood there.
o Say nothing about those sacks. They're blaming {x}.
t The sheet says {x}. It ought to say me.
p {x} was blamed for the sacks. I ought to say something.
w {x} got the blame for the sacks. {He} gave me {his} salt.
k They blamed {x} for the sacks. I can't look at {him}.`,
  'bla.face|eco.blamed': `
q Were you ever going to tell me? About those two sacks?
r It was you, the sacks, they asked me, and it was you!
o Say it, {l}. You took those two sacks.
t Two sacks. Your floor. My name on the sheet.
p I believe those two sacks were yours. Do correct me.
w I've been carrying your two sacks, {l}. They're heavy.
k You let them blame me for the sacks. We were friends.`,
  'last.blamed|noe.blamed': `
q Does anybody still think about those two sacks?
r I still think about the sacks, every time they count, I do.
o Never mention those two sacks again.
t Two sacks. They've closed the book on it.
p The matter of the two sacks was never quite cleared up.
w They never found those two sacks. They were very good.
k Those two sacks. I nearly told the truth today.`,

  // AFFAIR
  'aff.late': `
q Where were you? Is that soap I can smell?
r It's late, you said ten, I sat here, I sat here, it's late.
o Tell me where you were. Look at me and say it.
t The soup's cold. The bed's not been slept in.
p I kept your supper. I'm sure you were held up.
w You smell of roses, {l}. Is that the new coal?
k I lie there listening for you. Where do you go, {l}?`,
  're.aff.late': `
q Do I have to write it down for you?
r The shift, it was the shift, it ran over, it just ran over.
o Go to sleep.
t The shift ran over. There was a pump.
p I do apologise. The shift ran over.
w I got lost. All these stairs.
k Don't wait up for me. Please. I can't bear it.`,
  'aff.left|eco.left': `
q Did everyone know about {x} but me?
r {x} didn't come home, {he} was there, in {his} socks, there!
o Send {x}'s post to the other door.
t {x}'s shirts are gone. So is the good pillow.
p {x} has moved. I'd rather not say with whom.
w {x} lives round the corner now. Shorter walk to work.
k {x} left me. I still put out two cups. I can't stop.`,
  'aff.stays|eco.stays': `
q Shall we go home? Is that what we do now?
r Come home, just come home, don't say it, don't say anything.
o Get your coat. We're going home.
t Your coat. My arm. The stairs.
p I think it's time we went home, {l}.
w Home, {l}. You remember the way.
k Come home. I still love you. I can't help it.`,
  'last.affair|noe.affair': `
q If {x} says the shift ran over, do I have to believe it?
r {x} comes home now, {he} does, on time, I still look out.
o Ask {x} nothing. {He}'s home. That's enough.
t {x} is home at six. Two plates.
p {x} is very punctual these days. We don't discuss it.
w {x}'s home at six every day. It's like having a clock.
k {x}'s back. I hold {his} hand and I still feel alone.`,

  // PRICE and too much bread
  'pri.ask': `
q What would you give me, {l}, if I forgot what you did?
r I saw you, {l}, I won't tell, but I'm hungry, see?
o Half a loaf, {l}. Every week. Or I talk to the police.
t I saw what you did, {l}. It's worth half a loaf.
p I'd so hate to have to tell the police, {l}. Half a loaf?
w I've a terrible memory, {l}. Bread makes it worse.
k I hate this, {l}. I know what you did, and I need bread.`,
  're.pri.ask': `
q How long will half a loaf last you?
r Yes, all right, here, take it, take it, don't say anything.
o Take it. Get out.
t That's Thursday's bread.
p I see. Then I suppose I must.
w And I thought you'd come about the weather.
k You've eaten at my table, {l}.`,
  'pri.home|eco.price': `
q Do you think {x} would really tell? If I stopped paying?
r It's {x}, {he} knows something, I have to give {him} bread.
o Don't ask where the bread goes. {x} gets it.
t Half goes to {x}. Every week. On the step.
p I have a small arrangement with {x}. About bread.
w I'm feeding {x} now. {He} knows how to ask.
k I'm so ashamed. I pay {x} with your bread.`,
  'pri.more': `
q Have you got it, {l}? Is that all you've got?
r I know what I said, I said once, but I need it again, {l}.
o Same again, {l}. Now.
t Half a loaf, {l}. Same as last time.
p I'm afraid it's me again, {l}. About our arrangement.
w Me again, {l}. My memory's coming back.
k I hate this, {l}. I need more bread. Don't make me say it.`,
  're.pri.more': `
q And when there's nothing left?
r You said once, you said, there's none, there's none left.
o Take it. Don't come back.
t The shelf's empty. Look.
p You'll forgive me if I don't ask you in.
w You'll have to start on the furniture.
k It's all we had, {l}. You know that. Take it.`,
  'pri.no': `
q What if I said no? What if you just told them?
r No, no more, I can't, tell them, go on, I can't any more.
o Go and tell them. Get off my step.
t There's no more bread, {l}. The police are on the left.
p I'm going to have to disappoint you, {l}. No more bread.
w Tell the police, {l}. Say hello from me.
k No, {l}. I won't be afraid of you any more.`,
  'pri.refused|pri.told-on|eco.price.no|noe.price': `
q I've stopped paying {x}. Was that stupid? Will {he} tell?
r I told {x} no more, I said it, now I hear boots all night.
o Pack me a blanket. I've told {x} there's no more bread.
t No more bread for {x}. My bag's by the door.
p I've ended my arrangement with {x}. We'll see.
w {x}'s off my bread. {He} can tell whoever {he} likes.
k I've stopped paying {x}. I'm terrified. I slept, though.`,
  'cru.lied': `
q That's a lot of bread, {l}, isn't it? Where's it from?
r That bread, {l}, whose is it, where did you, is it stolen?
o Open your coat, {l}. Whose bread is that?
t That's two loaves, {l}. You've got one card.
p I couldn't help noticing the bread, {l}. How fortunate.
w Your coat's put on weight, {l}. Is that bread?
k Is that bread, {l}? I'm not angry. We're just so hungry.`,
  're.cru.lied': `
q Can't a person be lucky?
r It fell off a cart, it was on the ground, it was.
o Mind your own coat.
t It's from a double shift.
p It was a gift. From a relative.
w It followed me home.
k Don't ask me that. Please. Have a piece.`,
  'cru.seen-through|eco.crumbs|noe.crumbs': `
q Where does {x} get all that bread? Do you know?
r {x} lied to me, about the bread, I know {he} did, I know it.
o Watch what {x} carries home. That's not {his} bread.
t {x} has one card. {x} had two loaves.
p I'm sure there's a good reason for {x}'s bread.
w {x}'s bread fell off a cart. There's been no cart.
k {x} lied to me about that bread. I only wanted the truth.`,

  // TAKING and hiding
  'theft.first|theft.home|hoard.first|hoard|hoard.home': `
q Can you keep a secret? There's bread under my coat.
q If they search us, where would they look first?
r I took it, I took a loaf, nobody saw, I think nobody saw.
r It's stolen, all right, it's stolen, eat it, quick, eat.
o Shut the door. Eat this. You never saw it.
o Lift that board. Put the bread in. Put the board back.
t One loaf from the depot. It goes behind the stove.
t There's flour under the third board. Four cups.
p I'm afraid I've taken some bread. Do have some.
p I've put a little by. I'd rather nobody mentioned it.
w I found a loaf. It was in the depot, among the others.
w We've got mice, if anybody asks. Very big, very tidy mice.
k I stole it. I couldn't watch you go to bed hungry again.
k I've hidden some bread for you. If anything happens to me.`,
  'theft.told.first|theft.told|hoard.told': `
a I saw {x} take bread from the depot.
a {x}'s been taking bread. I saw it.
a {x} has more bread than {he} should.
q Have you seen what {x} carries home from the depot?
r It's {x}, {x} takes bread, I saw, I wish I hadn't seen.
o Keep an eye on {x}. {He} takes bread from the depot.
t {x}. Two loaves. Under the coat. Tuesday.
p I may be mistaken. I believe {x} took some bread.
w {x} goes into the depot thin and comes out fat.
k {x}'s stealing bread. I feel sorry for {him}, really.`,
  'theft.faced': `
q Did you take it, {l}? The bread? How much?
r It was you, {l}, I saw you, the bread, I wish I hadn't.
o Put it back, {l}. Tonight.
t One loaf missing, {l}. Flour on your sleeve.
p Forgive me, {l}. Did you happen to take that bread?
w You've got some depot on your collar, {l}.
k Was it you, {l}? You could have come to me for bread.`,
  're.theft.faced': `
q Are you going to tell them?
r I didn't, I did, it was one, only one, don't tell.
o You saw nothing.
t It was one loaf.
p I'd be obliged if you'd forget it.
w It looked lonely.
k I had to. You'd have done it too.`,
  'theft.lie': `
q Me? What would I want in the depot?
r I wasn't there, I was, I was only looking for my gloves.
o Search me. Go on.
t I went in for a glove. Left hand.
p I was merely returning a pencil.
w I go there for the smell.
k I'd never steal from you. You know me.`,
  'petition.first|petition': `
a I've written to the office about the bread.
a I've put in a petition. For more bread.
a I asked the office for more bread today.
q How do you ask them for bread? Is there a form?
r I'm writing to them, about bread, my hand's shaking, look.
o Give me a pen. I'm telling them we need bread.
t One page. "More bread." My number at the bottom.
p "Most respectfully, might there be a little more bread?"
w I've asked the office for bread. I left out the menu.
k I've written that we lie awake hungry. Because we do.`,
  'ignored|petition.nothing': `
a There's no answer about the bread.
a The office hasn't said a word about my petition.
a I don't think they'll answer about the bread.
q Did they even read it? About the bread?
r No answer, about the bread, nothing, I check twice a day.
o Don't bother writing to them. They don't answer.
t The box is empty. Nothing about the bread.
p They haven't replied about the bread. I'm sure they will.
w Still nothing about the bread. I'd have eaten the reply.
k They never answered about the bread. I feel so small.`,
  granted: `
a They said yes. We're getting more bread.
a My petition went through. There'll be more bread.
q They said yes? To the bread? What do they want for it?
r They said yes, more bread, look, it's stamped, it's yes!
o Get your bag. They've given us more bread.
t One stamp. More bread, from tomorrow.
p They've been so good as to grant us more bread.
w They said yes to the bread. I'm having it framed.
k They said yes to the bread! I hugged the clerk.`,

  // BEATEN, HURT
  'attack.first|attack.heard': `
q Did you see what they did to {x}'s face?
r They beat {x}, I heard it, I didn't go out.
o Fetch a wet cloth. Somebody's beaten {x}.
t {x} was beaten. There's a tooth by the bins.
p I'm sorry to say that somebody struck {x}.
w Somebody's beaten {x}. {He} says you should see the bins.
k They've beaten {x}. {He} let me wash {his} face.`,
  'attack.victim.after|attack.victim|attack.after': `
q Is it bad? Don't lie to me, is it?
r I fell, I walked into something, I fell, don't ask me.
o Don't fuss. Get me some snow in a cloth.
t One tooth. Two ribs. The eye still opens.
p I'm quite all right. I'd hate anyone to worry.
w It looks worse than it is. Mind you, so did I before.
k It hurts, {l}. Stay with me until it stops.`,
  'accident.first|accident.heard': `
q Have you heard about {x}? Will {he} keep the hand?
r It was the machine, {x} was in it, I can still hear it.
o Stop the line. {x}'s hurt.
t {x}'s hurt. The belt slipped. There's sand on the floor.
p I'm afraid {x} has had an accident at work.
w {x} got hurt. The machine's fine, they were quick to say.
k {x}'s hurt. I held {him} until they came with the door.`,
  'accident.hurt': `
q Can you see my fingers? Are they all there?
r I only looked away, one second, it was only one second.
o Don't look at it. Tie it tighter.
t Two fingers. The left hand. The belt slipped.
p I'm so sorry about the floor.
w I've got another hand. It's the clever one, too.
k I'm scared to look at it, {l}. You look. Tell me.`,

  // MISSED
  'miss.held|miss.held.home|miss.held.work|miss.held.lover': `
a I miss {x}.
a I took a parcel for {x}. They kept it.
a It's too quiet without {x}.
q Do they let {x} have a blanket? Would they tell me?
q Can {x} hear the siren from in there?
r I took {x} bread, they ate it, I saw them eat it.
r I keep hearing {x} on the stairs, it's not, it never is.
o Leave {x}'s chair where it is.
o Take these socks to the hatch. Say they're for {x}.
t {x}'s cup's on the shelf. Clean.
t {x}'s side of the bench is cold. Dust on the tools.
p I left a scarf for {x} at the hatch. I hope it's allowed.
p I shouldn't complain. {x} has it so much worse.
w {x} still owes me a game. {He}'ll do anything to avoid it.
w It's very tidy without {x}. I can't stand it.
k I miss {x}. I hold {his} cup and feel silly.
k I say goodnight to {x} every night. Out loud.`,
  'miss.dead|miss.dead.home|miss.dead.work|miss.dead.lover': `
a I miss {x}.
a I went to tell {x} something today. I forgot.
a I still can't believe {x}'s dead.
q What do I do with {x}'s boots? Does anybody need boots?
r I turned round to tell {x}, I'd forgotten, I just turned.
o Don't sit there. That was {x}'s.
t {x}'s button was in the bread tin. Brown. Four holes.
p I still wish {x} good morning. I hope nobody minds.
w {x} owed me a loaf. {He} went to some lengths.
k I miss {x} so much it's in my teeth.`,
  'miss.gone|miss.gone.home|miss.gone.work|miss.gone.lover': `
a I miss {x}. I hope {he} got somewhere.
a I wonder where {x} sleeps now.
q Is {x} asleep now, do you think? Is it dark there too?
r I heard a dog, I thought of {x}, out there, in the cold.
o Give {x}'s blanket to somebody. No. Leave it.
t {x} left a comb, a spoon and one good shirt.
p I do hope {x} found somewhere to stay.
w {x} left the good spoon. {He} must have been in a hurry.
k I miss {x}. I'm not even angry. Well. A bit.`,

  // THE LAST DAYS
  'last.held': `
q How many more nights will they keep {x}? Does anyone know?
r {n} nights, {x}'s in there, {n} nights, I count them.
o Keep {x}'s place at the table. I mean it.
t {n} nights. {x}'s coat's still on the hook.
p {n} nights now. I'm sure they're looking after {x}.
w {x}'s been in there {n} nights. {He}'ll want {his} rent back.
k {n} nights without {x}. I talk to {him} in the dark.`,
  'last.dead': `
q Does anybody else still think about {x}?
r I said {x}'s name today, I just said it, nobody turned.
o Say {x}'s name now and then. All of you.
t {x}'s hook is empty. I left it empty.
p I've written {x}'s name in my book. I hope I may.
w I told {x} a joke today. {He} didn't laugh. No change there.
k I still love {x}. Nobody told me what to do with that.`,
  'last.gone': `
q If {x} was alive, would {he} find a way to say so?
r I don't know where {x} is, I'll never know, will I, never.
o Don't wait up for {x}. I do that.
t {x}'s key is still on the nail.
p Wherever {x} is, I hope they're treating {him} well.
w {x}'s been gone so long, {he}'s missed nothing at all.
k I hope {x} got there. I hope {he}'s forgotten us.`,
  'last.back': `
q Do you wake up at five as well? Is that just me?
r Somebody shut a door, I stood up, by the wall, I just did.
o Don't come up behind me. Not ever.
t I sleep on the floor now. The bed's for the coats.
p I still ask before I leave the room. I do beg your pardon.
w I wake at five for the count. There's only me. All present.
k I'm home and I'm still scared. Is that silly?`,
  'last.ill': `
a I'm still not well. I'm tired of it.
a I'd like to sit outside tomorrow, if I can.
q Will you wake me tomorrow? Will you try, at least?
r I'll be up tomorrow, I said that yesterday, I'll be up.
o Give my bread to somebody. Don't argue.
t The window. A bit of sky. Leave the curtain.
p You really needn't sit there. I'm being such a nuisance.
w I'll be up tomorrow. I say that every day. It's a hit.
k Hold my hand, {l}. No, don't talk. Just that.`,
  'last.hungry': `
a I'm hungry. I'm always hungry now.
a There's a bit of bread left. We'll share it.
q When did we last have a whole loaf? Do you remember?
r I dreamt about bread, I ate it, I ate all of it, I woke up.
o Don't talk to me about food.
t Another hole in the belt. That's five.
p I could manage a little soup, if nobody else wants it.
w I've stopped being hungry. My stomach's given up asking.
k I'm so tired of being hungry, {l}. I'm just so tired.`,
  'last.plain': `
a I'm tired. I'm going to bed.
a We're still here, then.
a I hope tomorrow's quiet.
a Goodnight, {l}.
a I don't know what we'll eat tomorrow.
q Is it getting lighter, or have I got used to it?
q Do you ever think something was going to happen?
r I counted us, on the stairs, twice, it's fewer, I counted.
r I'm not worried, I'm not, it's just quiet, isn't it quiet?
o Go to bed. Same time tomorrow.
o Fix that step. I've said it all winter.
t There's bread for two days. The lamp's nearly out.
t Snow on the sill. One set of prints.
p Well, goodnight. Thank you for today.
p I mustn't keep you. It's been very pleasant, this winter.
w Well, that was a month. I'd give it back.
w Same again tomorrow, then. I'll wear the other sock.
k I'm glad you're here, {l}. I don't say it enough.
k I don't know what it was all for. But I had you.`,
  'last.taker': `
q Would they still arrest me for it? After all this time?
r Every time they count I think, that's me, they've found it.
o Don't thank me for the bread. I told you.
t There's half a sack left. It'll do till spring.
p I do sometimes feel I ought to have asked.
w I walked past the depot with my hands out. So they'd see.
k I'd do it again, for you. I'm not proud. I'd do it again.`,

  // What those closest say to it.
  're.arrest.first.kin|re.arrest.first|re.arrest.kin|re.arrest.again': `
q What for? What did they say it was for?
q Who let them in?
r No, no, no, not {x}, what do we do, what do we do?
r They'll come for us next, they will, won't they, they will.
o Shut the door. Sit down.
o Don't cry here. Go home first.
t The other coat's gone, then.
t It's cold in there. There's one blanket.
p Oh. I'm so very sorry. Is there anything one can do?
p How dreadful. Please, take my seat.
w What for? No, don't tell me. I'd only do it too.
w And {he}'d just paid for that haircut.
k Oh, no. Come here. Come here to me.
k I can't believe it. I was with {him} only yesterday.`,
  're.arrest.why': `
q And you believe that?
r That's nothing, that's nothing, they can't, not for that.
o Don't repeat it. Not to anyone.
t That's six weeks, on the table.
p I'm sure it will all be cleared up.
p I'm sure somebody has made a mistake.
w If that's a crime, we'll need more cells.
w Next it'll be whistling.
k I don't care what {he} did. I want {him} home.`,
  're.lea.yes': `
q You're sure? You won't be sorry?
r Thank God, thank God, I thought I'd be all alone.
o Good. Eat something. Sleep.
t Bring the short rope.
p I'm more grateful than I can say.
w I'll reserve us a table.
k I could cry. I'll hold on to you the whole way.`,
  're.lea.cost': `
q Why are you telling me this now?
r Why, where are you going, you're not going, are you?
o Stop that. Tell me tomorrow.
t It's always been there.
p Of course. Though I'm sure it won't be needed.
w You're not dying, are you? It's my week for the stairs.
k You're frightening me. Come and sit down.`,
  're.pri.home': `
q What does {he} know?
r Oh no, what did you do, what is it, will they come here?
o Tell me what {he}'s got on you. All of it.
t That's a loaf in two weeks.
p I'd rather not know, if it's all the same.
w Does {he} take buttons?
k You should have told me. We'd have faced it together.`,
  're.released': `
q Did they hit you?
r All right, it's on, the lamp's on, I won't touch it.
o Eat first. Talk after.
t There's hot water in the pan.
p Whatever you need. You only have to say.
w You look terrible. It suits you.
k You're safe now. I've got you.`,
  're.cough.heard|re.failing|re.failing.worn|re.nurse.about': `
q Is it the same as the others had?
r It's nothing, isn't it, it'll be nothing, it has to be.
o Boil some water. Now.
t There's one powder left in the tin.
p I'm sure it's only the season.
w It's the soup. I've said so for years.
k I know. I lie there and listen too.`,
  're.nam.found': `
q Are you certain? How do you know?
r {x}, no, not {x}, {he} was here, {he} sat right here!
o Say nothing yet. Let me think.
t That explains the bread.
p I'd prefer to hear it from {x}, before I judge.
w And {he} complained about my soup.
k I don't want it to be {x}. I really don't.`,
  're.deb.lend|re.nam.bread|re.theft.first|re.hoard.first|re.theft.home': `
q And what do we eat on Thursday?
r Oh God, oh God, did anybody see you, are you sure?
o Next time, ask me first.
t That leaves four slices.
p I'm sure you did what you thought was right.
w Lovely. I'll chew more slowly.
k You did it for us. I know you did.`,
  're.last.plain|re.last.back|re.last.hungry': `
q Will it be the same tomorrow?
r Don't say that, don't, it'll be all right, won't it?
o Go to sleep.
t The lamp's nearly out.
p It's been a long day for all of us.
w I'll put it in the book.
k I know. I know. Stay here a minute.`,
  're.ple.no|re.ple.ask': `
q How long do they usually take?
r They'll write, they will, they've got to, haven't they?
o Go back tomorrow. Make them look at you.
t The office opens at eight.
p One has to be patient with them, I suppose.
w Perhaps they're out of stamps.
k You're doing all you can. {x} knows that.`,

  // The notice on the wall
  'ration.down': `
q Have they cut the bread again? How are we meant to live?
r They've cut it, again, it's less, it's so much less, look!
o Cut it thinner. They've lowered the ration.
t The slice is a finger thinner.
p They've had to reduce the bread. I'm sure it wasn't easy.
w They've cut the bread. I can see you through my slice.
k They've cut the bread. I looked at it and went cold.`,
  'ration.up': `
q More bread? What do they want from us?
r It's more, it's really more, eat it before they notice!
o Eat it now. They'll take it back.
t The loaf's four slices bigger.
p How very generous. More bread.
w More bread. Somebody up there has made a mistake.
k More bread! I could kiss somebody. Come here.`,
  'fac.doubt.no': `
q Has anybody ever met one person from the Capital?
r What if there's nobody, up there, what if nobody reads it?
o Stop saying "the Capital". Show me one of them.
t The stamp's the same every week. The same crack in it.
p I wouldn't say there's nobody there. One does wonder.
w The Capital sends its love. It's a very neat signature.
k I wish that just once somebody up there sounded tired.`,
  'fac.doubt.yes': `
q Who sends the coal, then? Who, if there's nobody there?
r They're there, they must be, who else would it be?
o Don't talk like that. Somebody up there is working for us.
t The coal comes on Mondays. Somebody loads it.
p I'm sure the Capital is doing everything it can.
w Of course they're there. Nobody else would write like that.
k I believe in them. I have to. It keeps me warm.`,

  // SMALL TALK: only who somebody is.
  'idle.home': `
a I'll see to the stove.
a Is there any water left?
a I think I'll go to bed early.
a It's snowing again.
a My feet are still wet.
a That lamp needs oil.
q Do you think fish sleep? Where would they?
q Why's it always my sock that goes?
q Did you dream? What about? Was I in it?
q What would you eat first, if it was all over?
r I locked it, did I lock it, I did, I'll just go and see.
r There was a noise, no, it's the pipe, it's only the pipe.
r I talk too much, I know I do, I'll stop, I'm stopping.
r If it snows we'll be stuck, if it doesn't it'll freeze, so.
o Elbows. Sit up. Eat.
o Give me that shirt. Hold still. Button.
o Wipe your feet. Both of them.
o Shut that door. The draught's putting the stove out.
t The stove's down to a hand of coal.
t This knife was longer once.
t The kettle has a new noise.
t Three spoons. There were four.
p After you with the salt, if you've quite finished.
p I hope I didn't snore. Do tell me if I snored.
p Would anybody object if I moved the lamp? Slightly?
p Thank you for the soup. It was very hot.
w It's not soup. It's a rumour about a carrot.
w I've darned this sock so often it's a different sock.
w The mouse has moved out. I try not to take it personally.
w Coldest room in the block, and the draught comes free.
k Give me your feet. They're like ice. There.
k I like it when we're all in. I count you, you know.
k You sing when you think nobody's listening. I like it.
k I'm in a good mood. I don't know why. Don't spoil it.`,
  'idle.work': `
a Can you hold this end?
a I'll finish this one and then stop.
a We're one short again.
a Has anyone seen the small hammer?
a My gloves are through.
q Is it meant to make that noise? Who'd know?
q Did they say who's paying us? Or when?
r I've counted these twice, I'll count them again, to be safe.
r Is it straight, it isn't straight, wait, I'll do it again.
o Lift with your knees. How often do I have to say it?
o Faster. No, not like that. Give it here.
t Good shovel, this. The handle's ash.
t That bolt's off a tram.
p Would you be so kind as to hold the other end?
p Do forgive me, I believe that's my hammer.
w I've been promoted. I'm holding two shovels.
w If it breaks, we were at lunch.
k Sit a minute. I'll do yours as well. You look done in.
k I like working next to you. There, I've said it.`,
  'idle.out': `
a The queue's long today.
a It's colder than yesterday.
a I've got to be back by six.
a Have they opened yet?
a Somebody's cleared the steps.
q Is it Tuesday? Does it matter?
q Who decides where the queue starts?
q Have you ever seen the top of that tower?
q Is that your own coat? Was it always that long?
r I nearly didn't come out, I thought I'd slip, I didn't slip.
r Is that a guard, no, it's a coat, it's only a coat.
r I'm early, I'm always early, I'd die if I was late.
r Don't look now, I think he's looking, is he, don't look.
o Stand up straight. You're not dead yet.
o Tie that scarf properly. Come here.
o One line. Move up. Keep moving.
t The ice on the pump's two fingers thick.
t Eleven steps. The ninth one's loose.
p After you. No, I insist. No, really, after you.
p Excuse me, I think I'm standing on your foot. Forgive me.
p Good morning. I hope the night was tolerable.
p I wonder if I might have my hat back. When it suits you.
w Lovely morning. You can nearly see it.
w If I stand here any longer they'll paint me.
w They say it's good for you, cold. They say it indoors.
k You look tired, {l}. Lean on me a bit.
k Take my gloves. I've got pockets. Go on.
k I like this bit of the day. Before anyone's cross.
k I worry about you, {l}. I do. Somebody has to.`,
};
