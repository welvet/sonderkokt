// What people say when an earlier answer brings them back (src/rules/asks/back.js). The rule's own request is one of the versions, and its keys
// and what comes of it stay as they are. Signs as in asks.js; "a:floor" is a request that fits only if that was answered the first time.
// {w} asks; {x} and {y} are the second and third of the rule's people.
export default {
  'my-turn': `
? a You let {x} sleep. Who did {his} work? I did. When do I get to sit down?
? a I did {x}'s work while {he} slept, and I haven't complained. But I still feel it in my back.
> sleep An hour. Wake me if I snore.
> sleep Now? Then I'll lie down before you change your mind.
> share Good. I'll sit where {x} can see me.
> share Tomorrow, then. I'll tell {x} myself.
> no Once. I'll remember that it was once.
> no Then I'll go back in.`,
  'next-note': `
? a I wrote one note, as you said. Now {x} wants one, and so does {y}. They're both worn out.
> b {x}, then. I'll write fever again.
> b One for {x}. And {y} will ask me why.
> c {y}, then. I'll write fever again.
> c One for {y}. And {x} will ask me why.
> no I'll tell them. They'll still be tired.
> no No more. Then I'll shut the door early.`,
  'left-over': `
? a I still have the pills {y} didn't get. {x} is ill too, and gets none from the machine. May I?
> give I'll take them over in my apron.
> give Good. I won't say whose they were.
> keep Then I'll write {y}'s name on the bag.
> keep For {y}. And I'll tell {x} there's nothing.
> back Back they go. Every one of them.
> back I'll log it. {x} will have to wait.`,
  'well-again': `
? a You sent me home with that cough. It's gone. Nearly. {x} won't let me in. Will you?
> back Today? I've got my coat on already.
> back Good. I'll cough outside, if I have to.
> half Outside, then. They say air is good for me.
> half Half a day is better than the ceiling at home.
> wait Then I'll look at the wall a bit longer.
> wait And if I hold my breath? No. All right.`,
  'guard-back': `
? a You gave {x} to {y}'s stairs. Now I lie awake and think of my door. Can I have {x} back?
> depot Thank you. I'll tell {y} it wasn't my idea.
> depot Good. Then I'll sleep, and {y} won't.
> stay Then I'll count the sacks twice a day.
> stay And if they come for the flour? All right.
> self Me? Between the sacks? Well. It's dry there.
> self I'll bring a mattress. And a big spoon.`,
  'the-bed': `
? a:a You gave {x} the bed. {He}'s better, and {y} isn't. Do I swap them?
? a:b You gave {x} the bed. {He}'s better, and {y} isn't. Do I swap them?
? a:floor {x} and {y} are both on my floor, as you said. Now one bed is free. Whose is it?
> x {x}, then. I'll tell {y}.
> x All right. I'll make it up for {x}.
> y {y}, then. I'll tell {x}.
> y All right. I'll make it up for {y}.
> turns Then I'll change the sheet twice a day.
> turns Day and night. I'll have to write that down.`,
  'next-cart': `
? a:hall You sent the last cart to the hall. I've got half a cart now. {y} is still cold in the clinic.
? a:clinic You sent the last cart to the clinic. I've got half a cart now. {x} is still cold in the hall.
> hall To the hall. {x} can help me unload.
> hall The hall, then. I won't pass the clinic.
> clinic To the clinic. I'll put it by {y}'s bed.
> clinic The clinic, then. I won't pass the hall.
> stove A bucket each. I'll need new arms.
> stove Every stair? Then I'd better start now.`,
  'same-bench': `
? a:apart You put {x} and me on two shifts. It's quiet now. Too quiet. Can we have one bench again?
? a:talk You locked me in with {x}. Now we talk. I mean, {x} talks. Can one of us move?
> together One bench. I'll draw a line down the middle.
> together All right. But I'm not starting the talking.
> window By the window. Then I'll need gloves.
> window Good. There's light there, and nobody else.
> switch {x} moves? I won't help carry.
> switch Good. Will you tell {x}, or do I have to?`,
  'on-my-stairs': `
? a While {y} works, {x} sits at my door. I can't eat in front of {him}, so I give {him} half.
> bread Thank you. Then {x} can have a whole bowl.
> bread A loaf. I'll tell {y} not to worry.
> hall The hall. I'll walk {x} over in the morning.
> hall All right. It's warmer than my stairs.
> stop No. But {x} is on my stairs, all the same.
> stop Then I'll eat with the door shut.`,
  'who-gets-the-coat': `
? a I didn't get the coat, {x} did. All right. But it hangs there at night, and I'm out before light.
> turns I'll have it back before {x} is up.
> turns In the dark. Then nobody sees us share it.
> stays {x}'s. Yes. I only wanted to ask.
> stays Then I'll walk faster.
> blanket A blanket. With sleeves it would be a coat.
> blanket From the clinic? Then somebody there has none.`,
  'by-hand': `
? a You were good to {x} about the bread. Now the whole queue wants the same, and I've got two hands.
> help {x}? Good. Then {he} can explain it to them.
> help Two of us. I'll cut, and {he} can argue.
> scale Back to the scale. I'll be home by six.
> scale All right. {x} won't like it.
> slow Until ten again. I'll need a candle.
> slow Like this. Then somebody bring me a stool.`,
  'in-the-book': `
? a I've looked all over for the sacks {x} wrote down. {y} is already cooking with them. Now what?
> tell I'll go over. {y} had better sit down first.
> tell The real one. And if {y} asks who wrote it?
> thin Then I say nothing. They'll taste it, though.
> thin More water. {y} will know why.
> mice Mice. They'd have to be big ones.
> mice I'll write it small.`,
  'spoons': `
? a:share You had me cook for the stairs. The onions are gone, and {x} is still at the door with a spoon.
? a:search They took everything when you had my flat searched. {x} still thinks I'm hiding something.
> look {x} can look. I'll open the cupboard, too.
> look Let {him} come in, then. Shoes off.
> onions Two. I'll cut them very thin.
> onions Onions. Then they'll all smell it again.
> bear I'll cook with the lid on.
> bear It'll pass. So did the onions.`,
  'hall-again': `
? a You let us have the hall once. Now they hum at me in the queue. {x} says power isn't free. Again?
> week By candle. {x} can't say anything to that.
> week Every week? Then I'll have to learn new songs.
> once Once more. I'll tell {x} it's the last time.
> once With lamps! I'll tell the stairs.
> no Then I'll tell them it was only the once.
> no All right. We'll hum.`,
  'to-the-depot': `
? a:work You had {x} work off the window. That's done. But {he}'s here again at six, and asks what's next.
? a:let You let {x} go. Now {he} stands where the glass was and counts my sacks along with me.
? a:pay The window is paid for. {x} comes and stands at it all the same, every day, and looks in.
> stay Then {he} gets a stool and a pencil.
> stay Good. {He} counts faster than I do.
> school I'll send {him} over. {He}'ll look back.
> school The hall, then. There's nothing to count there.
> chase I'll send {him} off. {He} won't ask why.
> chase All right. It'll be quieter here.`,
  'my-room': `
? a I took {x}'s people in, as you said. They're nice. They're always in my kitchen. Always.
> go I'll carry the first pillow down myself.
> go Thank you. I'll be kind about it.
> hours After six. I'll write it on the door.
> hours Good. Then I'll sit down at one minute past.
> stay I know they do. I'll sit in the bedroom.
> stay Then I'll put the clock beside my bed.`,
  'one-loaf-again': `
? a One loaf left over again, I see. {x} had the last one. I went home and said nothing. And today?
> y Mine? Then I'll go before {x} sees me.
> y Thank you. I'd already told them there was none.
> x {x} again. Then I'll go home the long way.
> x More than us? I see.
> pot In the soup. Then I'll look for it with a spoon.
> pot For all. Then nobody has to look away.`,
  'make-him-stop': `
? a You gave {x} the extra work. There's bread now, and nobody to eat it with. Can {he} stop?
> stop One shift. I'll wait up and tell {him}.
> stop Thank you. We'll eat less, but together.
> on For me. I know. I didn't ask for it.
> on Then I'll leave {him} a note again.
> noon At noon? I'll put a lid on it and run.
> noon Then I'll see {him} by daylight, at least.`,
  'only-once': `
? a I've kept quiet, as you wanted, for {x}'s sake. But the children ask me every day. One evening?
> once One. I'll leave the door open for them.
> once Thank you. I'll stop before {x} notices. Nearly.
> ask Ask {x}? I'd rather ask the wall.
> ask All right. I'll knock. Quietly.
> no Then I'll tell the children. They'll ask why.
> no Quiet. Yes. It's very quiet.`,
  'three-more': `
? a You were easy on {y} about the time. Now {x} comes at seven as well, and says: like {y}.
> same Both. Then I'll be alone here at six.
> same All right. I'll drink my tea slowly.
> only I'll tell {x}. {He}'ll want to know why.
> only Only {y}. Then {x} can hold a grudge at six.
> none Six, for all. I'll tell {y} first.
> none Then {y} will have to run again.`,
};
