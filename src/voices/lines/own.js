// What somebody says when it happens to their own: husband, wife, parent, child, brother, sister. Closeness goes before the way of speaking, so nobody here is polite or funny about it.
// Letters as in ways.js; a is anybody. Every line says what has happened, because it may be the first the player hears of it. A line that begins with * in 'children' is for twelve and under.
export default {
  'arrest.own': `
a They've arrested {x}.
a They came for {x}. {He}'s in the cells.
a {x} has been arrested. I don't know what to do.
a The guards have taken {x}.
a They've got {x}. I saw them go down the stairs.
a {x} is in the cells. They won't let me in.
a They've arrested {x}. Nobody will tell me anything.
a They took {x}. I can't think.
a {x} has been taken. I've only just heard.
a They've taken {x} down to the cells.
q They've arrested {x}. What did {he} do? What do I do?
q They've taken {x}. When do they let people out again?
q They've got {x} in the cells. Will they feed {him}?
q Where do they put them first? They've taken {x}.
r They've taken {x}, just now, I couldn't stop them.
r It's {x}, they came for {x}, I can't, I can't breathe.
r {x} is in the cells, {x}, not anybody else, {x}.
r They've arrested {x}, I shouted, nobody came out, nobody.
o They've got {x}. Get your coat. We're going down there.
o They've arrested {x}. Don't talk to me. Not now.
o Let me through. They've taken {x}.
o They've taken {x}. Don't you dare say it'll be all right.
t They've arrested {x}. {His} coat's still here. It's cold.
t They took {x}. {His} plate's on the table.
t {x} is in the cells. I've got {his} other shirt in my bag.
t They've taken {x}. The door won't shut now.
p They've arrested {x}. No. Don't be kind to me. Please.
p They've taken {x}. I didn't even ask them why.
p I'm not all right. They've arrested {x}.
p They've got {x}. I shouted at them. I've never shouted.
w They've arrested {x}. I've got nothing to say about it.
w They took {x}. It isn't funny. It isn't funny at all.
w They've got {x}. Say something. I can't.
w {x} is in the cells. No. I'm not joking.
k They've taken {x}. I want {him} back. I just want {him} back.
k They've arrested {x}. I'm so frightened. Stay with me.
k They took {x} and I held on, and they pulled {him} away.
k {x} is in the cells and I can't hold {him}. I can't bear it.`,
  'arrest.own.again': `
a They've taken {x} again.
a {x} is back in the cells.
a They came for {x} again.
a They've arrested {x}. Again.
a {x} was only just home. They've taken {him} again.
q They've got {x} again. How many times can they do that?
q They've taken {x} again. Will {he} come home this time?
r They've taken {x} again, {he}'d only just slept, only just.
r They came back for {x}, I knew it, I heard them, I knew.
o They've got {x} again. Nobody tell me to be patient.
o They've taken {x} again. Leave me be.
t They've taken {x} again. The bag was still packed.
t {x} is in the cells again. Same two guards.
p They've taken {x} again. I've no manners left for them.
p They've arrested {x} again. I can't be reasonable now.
w They've taken {x} again. I had a joke last time. Not now.
w {x} is in the cells again. I've stopped being clever.
k They've taken {x} again. I'd only just got {him} warm.
k They've got {x} again. I can't do this twice. I can't.`,
  // To the one who is home, when nobody has said yet where they were.
  'release.own.to': `
a You're out. They let you out of the cells.
a You're home. I didn't think they'd let you go.
a They've let you out. Sit down. Sit down.
q They let you go? Out of the cells? Is it over?
r You're out, they let you out, you're here, you're here.
o Out of those cells. Never again. Sit by the stove.
t You're out of the cells. Your bed's made.
p They let you go. Oh, thank God. Thank God.
w You're out of the cells. I can't think of a joke.
k You're home from the cells. Let me hold you.`,
  'release.own': `
a {x} is home.
a They've let {x} go.
a {x} is out of the cells. {He}'s home.
a They let {x} out. {He}'s asleep now.
a {x} is back. I can hardly believe it.
a They've let {x} out of the cells.
a {x} came home. {He} just walked in.
q They've let {x} go. They won't come back, will they?
q {x} is home from the cells. What do I give {him} first?
r {x} is home, {he}'s home, they let {him} go, {he}'s home!
r They let {x} out, {he}'s thin, but {he}'s out, {he}'s out!
o {x} is home from the cells. Nobody bothers {him} today.
o They've let {x} out. Keep your voices down. {He}'s asleep.
t {x} is out of the cells. {His} boots are by the stove.
t {x} is home. I've put water on.
p {x} is home. I cried in front of the guard. I don't care.
p They've let {x} out of the cells. I can't stop smiling.
w {x} is out of the cells. I'd no clever words. I cried.
w They've let {x} go. Best thing they've done all winter.
k {x} is home. I keep going in to look at {him}.
k They let {x} out. I held {him} until {he} laughed.`,
  'released.own': `
a They've let me out of the cells.
a I'm home. They let me go.
a I'm out. They opened the door and I walked.
q They let me out of the cells. Is everybody here?
r I'm out, they let me out, don't let me fall, I'm out.
o They've let me out. Shut that door behind me.
t I'm out of the cells. They kept my belt.
p They let me go. May I just sit with you?
w They've let me out of the cells. I didn't argue.
k I'm home from the cells. I thought of you all the time.`,
  'death.own': `
a {x} is dead.
a {x} died. I don't know what to say.
a We've lost {x}.
a {x} is dead. I was going to see {him} today.
a {x} died. It doesn't feel true.
a They've told me {x} is dead.
a {x} is gone. {He} died.
a {x} is dead. I have to sit down.
q {x} is dead. How can {he} be dead? I spoke to {him}.
q {x} died. What do I do with {his} things?
q {x} is dead. Did I do something wrong?
r {x} is dead, {he}'s dead, I keep saying it, {he}'s dead.
r It's {x}, {x} died, I touched {his} hand, it was cold.
r {x} is dead, don't look at me like that, {x} is dead.
o {x} is dead. Go away. All of you. Go away.
o {x} is dead. Nobody touches {his} things.
o Stop talking. {x} is dead.
t {x} is dead. I shut {his} eyes. I washed {his} face.
t {x} died. {His} card's on the table.
t {x} is dead. The bed's still warm on one side.
p {x} is dead. Please don't say you're sorry.
p {x} died. I can't be polite today. Forgive me.
p {x} is dead. I don't want your seat. I want {him}.
w {x} is dead. I've no words. I always have words.
w {x} died. {He} laughed at all my jokes. All of them.
w {x} is dead. I've stopped talking after this.
k {x} is dead. I loved {him} so much. I still do.
k {x} died. I held {him}. I'm still holding {him}.
k My heart's gone. {x} is dead.`,
  'escape.own': `
a {x} is gone. Under the fence, in the night.
a {x} is gone. {He} didn't say a word to me.
a {x} got out by the drain. {He}'s gone.
a {x} is gone. {His} bed was empty this morning.
a {x} went under the fence. I didn't know.
a {x} is gone. They say {he} got through the fence.
a {x} left. Under the fence. {He}'s not coming back.
q {x} is gone, under the fence. Why didn't {he} tell me?
q {x} is gone. Did {he} say anything to you? Anything?
q {x} went under the fence. Is it far, to anywhere?
r {x} is gone, under the fence, {he} never said, not a word.
r {x}'s bed's empty, {he}'s gone, the fence, {he}'s gone.
r {He} went without telling me, {x}, under the fence, {x}.
o {x} is gone under the fence. Don't ask me if I knew.
o {x} is gone. Don't you say one word against {him}.
o {x} went under the fence. Leave it. Leave me alone.
t {x} is gone. {His} coat's not on the hook.
t {x} went under the fence. {He} left {his} card on the pillow.
t {x} is gone. The bread for tomorrow's gone too.
p {x} is gone. Under the fence. I can't be civil about it.
p {x} went under the fence. I'd have liked a goodbye.
p {x} is gone. Please don't ask me how I am.
w {x} is gone under the fence. I haven't got a joke for it.
w {x} is gone. {He} left me here. That's all.
w {x} went under the fence. I'd have gone with {him}.
k {x} is gone under the fence. I never got to hold {him}.
k {x} is gone. I'd have let {him} go. I'd have kissed {him}.
k {x} went under the fence. I keep listening for {him}.`,
  // Sent for by the Capital, or sent north. Nobody knows what that means, and no line may say.
  'sent.own': `
a They've sent for {x}. {He}'s gone.
a {x} has been sent away. I don't know where.
a The Capital wanted {x}. {He} left today.
a {x} has been sent for. They took {him} from the gate.
a They've sent {x} away. {He} had one bag.
a {x} is gone. The Capital sent for {him}.
q They've sent for {x}. Do people write, from there?
q {x} has been sent away. For how long? Did they say?
q The Capital sent for {x}. Why {him}? What's {he} done?
r They sent for {x}, {he}'s gone, one bag, {he} just went.
r {x} has been sent away, I ran to the gate, {he}'d gone.
o They've sent {x} away. Don't tell me it's an honour.
o They've got {x} up there now. Don't congratulate me.
t They've sent for {x}. One bag. One coat.
t {x} was sent for. {His} name's off the list already.
p They've sent for {x}. I don't care if it's an honour.
p {x} has been sent away. I didn't thank them. I couldn't.
w They've sent for {x}. No. I've nothing funny for you.
w The Capital wanted {x}. So did I.
k They've sent {x} away. I want {him} here. With me.
k The Capital sent for {x}. I waved until I couldn't see.`,
  // Somebody who is not family.
  'sent.heard': `
a They've sent for {x}.
a {x} has been sent away.
a {x} was at the gate with a bag. {He}'s been sent for.
a The Capital sent for {x}, I heard.
q Did you hear {x} has been sent for? By the Capital?
r They've sent for {x}, just like that, who's next, us?
o Take {x} off the list. The Capital's sent for {him}.
t {x} has been sent for. The bed's free from tonight.
p I hear {x} has been sent for. I hope it's good news.
w The Capital's sent for {x}. They never send for me.
k They've sent {x} away. I'll miss {him} on the stairs.`,
  'miss.sent': `
a There's nothing from {x} yet.
a I went to the gate again. Nothing from {x}.
a I miss {x}. I don't know who to write to.
q Do you think {x} has a window, where {he} is?
q Who carries {x}'s bag, up there?
r No letter from {x}, no, nothing, it's the snow, isn't it?
o Ask the driver about {x}. I did. Ask again.
t {x}'s cup's on the shelf. Nobody uses it.
p I'm sure {x} would write, if {he} could.
w I asked the driver about {x}. He just drives, he says.
k I keep {x}'s blanket folded and ready. It's silly.`,
  'last.sent': `
a I still don't know where they sent {x}.
a {x} never wrote. I keep looking.
q Would they tell us, if {x} wasn't there?
r They sent {x} somewhere, it must be somewhere, mustn't it?
o Nobody uses {x}'s hook. {He}'s only been sent away.
t No letter from {x}. The lorry came twice.
p I do hope they're treating {x} well, up there.
w {x} must like it there. {He} hasn't said otherwise.
k I hope {x} is warm, up there. I say it every night.`,
  // Said by one of the family to another who brings the news.
  're.own.arrest|re.own.gone|re.own.sent': `
q No. When? Where were you?
q Did {he} say anything? Did {he} ask for me?
r No, no, not {x}, no, please, no.
r I was just with {him}, I was just with {him}.
o Say that again. Slowly.
o Don't. Don't say anything. Give me a minute.
t {His} coat. Did {he} have {his} coat?
t {He} hasn't eaten.
p I can't. I'm sorry. I can't.
p Please stop. Please. Just hold my hand.
w No. Not {x}.
w I can't. Not this one.
k Not {x}. Please, not {x}.
k Come here. Hold on to me. Don't let go.`,
  're.own.death': `
q No. Are you sure? Did you look?
r No, no, no, don't, don't say it.
o Take me to {him}. Now.
o Say nothing. Just stand here.
t I'll get the good sheet.
t {His} hands were cold yesterday.
p No. Please. Please, no.
p I can't be good about this. I can't.
w No.
w Don't. There's no joke in this.
k Poor {x}. Oh, poor {x}.
k Hold me. I can't stand up.`,
  're.own.home': `
q Is {he}? Where? Can I see {him}?
r {He}'s home? {He}'s really home?
o Then what are we standing here for? Come on.
t I'll put water on. {He}'ll want to wash.
p Oh, thank God. Thank you. Thank you.
w I'd started to think I'd have to be nice to people.
k Oh. Oh, come here. I'm so happy I could shout.`,
};
export const children = {
  'arrest.own': `
*They took {x}. When's {he} coming back?
*The guards took {x}. I hid.
*They've got {x}. I didn't cry. Only a bit.
*{x} is in the cells. Is it dark in there?`,
  'arrest.own.again': `
*They took {x} again.
*{x} is in the cells again. I put {his} shoes ready.`,
  'release.own': `
*{x} is home! {He} smells funny.
*{x} came back. {He} picked me up.
*They let {x} go. I knew they would.`,
  'release.own.to': `
*You came back!
*Are you back for good now?`,
  'released.own': `
*They let me out. I want to go home.
*I'm out. I was brave.`,
  'death.own': `
*{x} is dead. They said I could hold {his} hand.
*{x} died. Is {he} cold?
*{x} is dead. I don't want to talk about it.
*{x} died. Who's going to wake me up now?`,
  'escape.own': `
*{x} is gone. {He} didn't take me.
*{x} went under the fence. Can I go too?
*{x} is gone. I looked under all the beds.`,
  'sent.own': `
*They sent {x} away. I waved.
*{x} is gone in the car. {He} had a bag.
*They sent for {x}. Who's going to do my buttons?`,
};
