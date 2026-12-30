// What somebody says when they are asked about something at the police. Pools: quiz.<subject>.<says>, letters as in ways.js.
// An answer, a lie and an honest mistake come out of the same pool. No line may hint that it could be a lie ("honestly", "to tell the truth").
// {x} is whoever is named or asked about, {r} the one at home, {did} what they are said to have done.
export default {
  // THE THEFT
  'quiz.theft.did': `
a It was {x}. I saw {him}.
a {x} took it. That's all I know.
a Ask {x}. {He} had something under {his} coat.
a {x} did it. Can I go now?
q Have you asked {x}? Why was {he} out that late?
q It was {x}. Does {he} have to know it was me?
r It was {x}, I didn't want to say it, it was {x}.
r {x} did it, I only saw {his} back, but it was {him}.
o Go to {x}. Look under the bed.
o Write down {x}. And leave my name out of it.
t {x}. A sack on {his} shoulder. No lamp.
t {x} came home late. {His} coat was full.
p I'm sorry to say it. It was {x}.
p I'd rather not, but you're asking. It was {x}.
w {x}. {He} isn't very good at it, either.
w It was {x}. Half the district could've told you.
k It was {x}. Please don't be hard on {him}.
k {x} did it. {He} was hungry. Can't you let {him} off?`,
  'quiz.theft.self|quiz.bread.self.theft': `
a It was me.
a I took it. Nobody helped me.
a I did it. We had nothing left at home.
a I took it. I'd do it again tomorrow.
q It was me. What happens now?
q I took it. Will you tell them at home?
r It was me, I was going to bring it back, I was.
o Write it down. I took it. Leave the others alone.
t I took it. One bag. It's eaten.
p It was me. I'm sorry for the trouble.
w It was me. You took your time.
k I took it. I'm so ashamed. Don't tell {r}.
k It was me. I couldn't watch {r} go hungry.`,
  'quiz.theft.home': `
a I was at home. All night.
a I was in bed by ten.
a I was at home. {r} can tell you.
a I didn't go out that night.
q Me? I was at home. Where else would I be?
q I was asleep. What was I meant to hear?
r I was at home, the whole time, I never went out.
r I was in bed, I'd been in bed for hours, ask {r}.
o Ask {r}. I was at home. Write that down.
o Look at my boots. They were dry. I was at home.
t At home. Door locked. Stove out by nine.
t I had washing to hang. I was at home.
p I was at home, I'm afraid. I can't help you.
p I'm sorry, I was already in bed.
w I was at home. It was as exciting as it sounds.
w In bed. I can recommend it.
k I was at home with {r}. We sat up and talked.
k I was at home. {r} had cold feet, I made tea.`,

  // SOMEBODY IS MISSING
  'quiz.missing.left': `
a {x} wanted to leave. {He} told me.
a {x} talked about the fence. More than once.
a {x} had a bag packed.
a {x} asked me how cold it gets out there.
q Didn't you know? {x} always wanted to go.
q Why would {x} stay? {He} said that to me.
r {x} said {he}'d go, I didn't believe it, I should have.
o Stop looking in here. {x} wanted out.
t {x} had a bag. And the good boots on.
t {x} was saving bread. For the road.
p I'm sorry. {x} did speak of leaving.
w {x} said {he}'d go. Everybody says that. {He} went.
k {x} wanted to go. I asked {him} to stay.
k {x} said goodbye to me. I thought it was goodnight.`,

  // A NEIGHBOUR
  'quiz.person.did.theft': `
a {x} takes things. I've seen it.
a {x} has been stealing. Write that down.
q Did you never wonder about {x}? {He} steals.
r {x} stole something, I saw it, I wish I hadn't.
o Search {x}. You'll find what's missing.
t {x} goes out with an empty bag. It comes back full.
p I'm sorry, but {x} has been stealing.
w {x} finds things. Before they're lost.
k {x} stole. {He} isn't a bad person. Please.`,
  'quiz.person.did.hoard': `
a {x} is hiding food.
a {x} has more bread at home than {he} should.
q Have you asked yourself why {x} is never hungry?
r {x} has food hidden, I saw it, I didn't touch it.
o Look behind the stove at {x}'s.
t {x} has bread. In a tin. I've seen the tin.
p It's not my place, but {x} is keeping food back.
w {x} is saving bread. For a rainy year.
k {x} hides food. {He}'s scared, that's all it is.`,
  'quiz.person.did.other': `
a {x} has {did}.
a I'll tell you once. {x} has {did}.
q Did you know {x} has {did}?
r {x} has {did}, I wasn't meant to say it.
o Write this down. {x} has {did}.
t {x} has {did}. That's what I know.
p I'm sorry to tell you. {x} has {did}.
w {x} has {did}. And how was your day?
k {x} has {did}. Don't be hard on {him}.`,
  'quiz.did.any': `
a Look at {x}. That's all I'll say.
a {x} is the one you want.
q Why don't you ask {x} what {he} did?
r It's {x}, it's {him}, please don't say I told you.
o Go and talk to {x}. Not to me.
t {x}. That's the name.
p I'm sorry. You should speak to {x}.
w You'd do better with {x}. {He} has more to tell.
k It's {x}. I feel sick saying it.`,
  'quiz.person.well': `
a {x} is all right.
a There's nothing wrong with {x}.
a {x} gets up, eats, goes to bed. Like everybody.
a I've got nothing against {x}.
q {x}? What would {he} have done?
q Do you mean {x}? {He} wouldn't hurt anybody.
r {x} is good, {x} is fine, there's nothing about {x}.
r Not {x}, no, {he}'s kind, {he}'s always been kind.
o Leave {x} alone. {He}'s done nothing.
o Find somebody else. {x} is all right.
t {x} keeps the stairs clean. No noise.
t {x} says good morning. {He} shuts the door quietly.
p I can only speak well of {x}.
p {x} is always polite. I've no complaints.
w {x}? The worst I can say is the singing.
w {x} is as dull as I am. That's a compliment.
k {x} is a good person. I'd swear to it.
k I like {x}. {He} asks how I am.`,

  // THE BREAD AT HOME
  'quiz.bread.did': `
a {x} has bread. More than we do.
a It isn't us. Go and look at {x}.
q Why ask me? Have you been to see {x}?
r It's {x}, {he} has some put away, we've got nothing.
o Go to {x}. Count {his} bread, not mine.
t {x} has a full tin. Ours is empty.
p I'm sorry to say it. {x} has more than {his} share.
w We've got crumbs. {x} has the rest of the loaf.
k {x} has bread put by. I don't like telling you.`,
  'quiz.bread.self.hoard': `
a Yes. I've put some bread aside.
a There's some under the floor. It's mine.
q Is it wrong to save a bit? I've got some at home.
r I kept some back, only a bit, only for the winter.
o It's behind the stove. Take it and let me go.
t Half a loaf. In a tin. Under the floor.
p Yes. I've kept some back. I'm sorry.
w I've got bread hidden. I suppose I had.
k I saved some. I get so scared there won't be any.`,
  'quiz.bread.self.other': `
a We've had more than our share. It was my doing.
q We've had bread we weren't due. What happens now?
r We took more than we were due, it was me, only me.
o Write it down. More bread than we're due. My doing.
t More bread than the card says. My doing.
p I'm sorry. We've had more than we were due.
w The sums at our table don't add up. That's me.
k I got us more than our share. Don't blame {r}.`,
  'quiz.bread.hungry': `
a We're hungry. Write that down.
a There isn't enough. There hasn't been for days.
a I go to bed hungry. So does {r}.
a I gave {r} my slice yesterday. Look at me.
q Have you seen what we get? Could you live on it?
q When does the ration go up? We're hungry.
r We're hungry, every day, it doesn't stop, we're hungry.
r I dream about bread, I wake up, I'm still hungry.
o Look at my hands. Then ask me about bread.
o Eat what we eat for a week. Then ask.
t One slice in the morning. Water at night.
t Two new holes in my belt. That's the bread.
p I don't like to complain. We're hungry.
p Forgive me, I feel faint. I haven't eaten today.
w We've got bread on our minds. Nowhere else.
w I chew slowly. It makes no difference.
k {r} says {rhe} isn't hungry. I say it too.
k I hear {r} at night. You can't sleep on that bread.`,
  'quiz.bread.little': `
a There's hardly any. A heel and some crumbs.
a What we got today. Nothing more.
a You can look. There's nothing there.
a Half a slice. It's for tomorrow.
q Bread? Where would we get bread from?
q Do you want to look? There's one crust.
r There's hardly any, come and look, it's nothing.
r It's only a crust, it's all we've got, only a crust.
o Come and look. It won't take you long.
o Open the cupboard yourself. It isn't locked.
t One heel. One potato. Salt.
t The tin's empty. I can bring you the tin.
p There's very little, I'm afraid.
p You're welcome to look. There's hardly a slice.
w We've got a very clean bread tin.
w There's a crust. It's older than you are.
k There's one slice left. I'm keeping it for {r}.
k Hardly any. I'd still share it if you came by.`,

  // THEY REFUSE
  'quiz.theft.refuses|quiz.missing.refuses|quiz.person.refuses|quiz.bread.refuses': `
a I'm not saying anything.
a I've got nothing to say to you.
a No. I won't answer that.
a I'd like to go home now.
q Do I have to answer that?
q And if I don't say anything? What then?
r I can't, please, don't ask me that, I can't.
o Write down that I said nothing.
t Nothing from me. Not today.
p With respect, I'd rather not answer.
w You've got a pencil. Make something up.
k I have to live with these people. I won't.`,
  'quiz.theft.refuses': `
a I won't give you a name.
q Why should I do your work for you?
r Don't make me say a name, please, I won't.
o Find your own thief.
t No name from me.
p I'm sorry. I won't give you a name.
w I can tell you the time. Not a name.
k Somebody was hungry. I won't tell you who.`,
  'quiz.missing.refuses': `
a Stop looking for {x}.
q What do you want with {x} now?
r Please, I can't talk about {x}, I can't.
o Leave {x} be.
t {x} is gone. That's all from me.
p Forgive me. I won't talk about {x}.
w You should've asked while {x} was here.
k I hope {x} is warm. That's all you'll get.`,
  'quiz.person.refuses': `
a I won't talk about {x}.
q Would you want {x} to talk about you like this?
r Not {x}, don't ask me about {x}, please.
o Leave {x} out of this.
t {x}. No. Next question.
p I don't discuss {x}. I'm sorry.
w About {x}? I'd sooner tell you about my teeth.
k I won't do that to {x}. I won't.`,
  'quiz.bread.refuses': `
a What we eat is our business.
q Do you ask everybody what they eat?
r Don't ask me about the bread, please, not that.
o Count your own bread.
t Our cupboard has a door. It stays shut.
p I'd rather not say what we have at home.
w Come to supper and see. No, don't.
k I won't talk about bread. I'm too tired.`,

  // THEY KNOW NOTHING
  'quiz.theft.nothing|quiz.missing.nothing|quiz.person.nothing|quiz.bread.nothing': `
a I don't know.
a I don't know anything about it.
a I'd tell you if I knew.
a Nobody's told me anything.
q Why me? How would I know?
r I don't know, I've heard nothing, I don't know.
o Ask somebody who knows. I don't.
t I go out. I come home. I don't look round.
p I'm afraid I can't help you. I'm sorry.
w You've got the wrong one. I never know anything.
k I don't know. I'd help you, you know that.`,
  'quiz.theft.nothing': `
a I heard about it in the queue. Same as you.
a I didn't know anything was missing.
q Something's gone? Since when?
r I didn't see anybody, nobody, I was on my way home.
o Count it again. Then ask me.
t It was dark. I saw nobody.
p I'm sorry. I only heard about it afterwards.
w First I've heard of it. Was it good?
k I don't know who it was. I hope they ate it.`,
  'quiz.missing.nothing': `
a {x} didn't say a word to me.
a I don't know where {x} is.
q Have you found {x}? Is {he} alive?
r I don't know where {x} is, I keep looking, I don't know.
o You find {x}. That's your job.
t I saw {x} in the queue. The next day I didn't.
p I'm sorry, I've no idea where {x} went.
w {x} didn't leave me an address.
k I don't know. I keep thinking I hear {x} come in.`,
  'quiz.person.nothing': `
a I don't know what {x} does all day.
a {x} doesn't tell me things.
q What's {x} supposed to have done?
r I don't know anything about {x}, nothing, please.
o Ask {x}. Not me.
t {x} goes out. {x} comes in. I don't count.
p I'm sorry, I couldn't tell you a thing about {x}.
w {x} and I talk about the weather. It's cold.
k I know {x} is tired. We all are. That's all.`,
  'quiz.person.nothing.far': `
a I hardly know {x}.
a I say good morning to {x}. That's all.
q {x}? Which one is that?
t {x}. I know the coat. Not the rest.`,
  'quiz.bread.nothing': `
a I don't know what's in the cupboard.
q Bread? What about it?
r I don't know about any bread, I don't, I just eat it.
o Ask the kitchen. They hand it out.
t We get what the card says.
p I'm sorry, I've never counted it.
w I only eat it. I don't ask where it's been.
k I don't know. I give half of mine away.`,

  // Somebody who has been fetched before.
  'quiz.again.refuses': `
a You've had me here before. It's still no.
q How often will you ask? It's still no.
r Not again, please, I said no, I say no.
o Stop fetching me. I won't talk.
t Same chair. Same lamp. No.
p I'm sorry you went to the trouble again. No.
w You could've saved us the walk. It's still no.
k Look at me. I said no last time, didn't I?`,
  'quiz.again.nothing': `
a I'm here again, and I still don't know.
q How often do I have to come? I don't know.
r Me again, why me again, I don't know anything.
o Take me off your list. I don't know.
t Same chair. Same lamp. I don't know.
p I'm sorry, it's still nothing. I don't know.
w Me again. Still no wiser.
k I wish I knew. They look at me when I get home.`,

  // AFTERWARDS. What they said stays open here as well: nothing in these lines may tell it.
  'fetched.home': `
a They fetched you. What did they want?
a You're back. Sit down. What did they ask?
a I saw you go off with the guard. What was it?
q What did you tell them? Did you think first?
q Did they touch you? Show me your hands.
r I counted the minutes, I thought they'd keep you.
o Next time they fetch you, you say nothing at all.
t Your soup's on the stove. It's been there since they came.
p I don't want to pry. What did they ask you?
w Back already? I'd nearly let your bed.
k You're home. You're home. I was so frightened.`,
  're.fetched.home': `
a Questions. I don't want to talk about it.
a They asked. I answered. Leave it.
q Can I eat first?
r It's nothing, it was nothing, don't look at me like that.
o Don't ask me. Not tonight.
t A chair. A lamp. An hour.
p I'm all right, thank you. I'd like to sit.
w They were very interested in me. It wore off.
k Hold my hand a minute. I'm still cold.`,
  'fetched.heard': `
a They fetched {x} for questions. The whole stairs saw.
a Careful what you say to {x}. They've had {him} in.
q What did they want with {x}? What did {he} say?
q Was that {x} with the guard? Did {he} look at us?
r They had {x} in, what if {he} said my name?
o Don't stop and talk to {x}. They've just had {him} in.
t {x} went in with a guard and came out without one.
p Forgive me, I'd rather not stand next to {x} just now.
w They've had {x} in for a chat. I hope {he} enjoyed it.
k Poor {x}. They had {him} in. Nobody sits with {him} now.`,
  're.fetched.heard': `
a I saw. I looked the other way.
q Do you think {he} gave them somebody?
r I know, I know, I've stopped talking on the stairs.
o Then we don't know {him} for a week.
t Door shut. Voice down. That's how we do it now.
p I'm sure {x} was very careful.
w It'll be my turn on Thursday, I expect.
k I'll take {him} some soup. Somebody should.`,
};
