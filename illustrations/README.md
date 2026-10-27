# Illustrations plan

Slovko's lessons get their own illustrations. This folder plans them (which
exercise gets a picture, what the picture shows, and which page of the
Krížom-krážom A1 textbook illustrated the same thing) and renders them (see
Rendering). Where this fits in the whole course workflow:
[CONTENT-PIPELINE.md](../CONTENT-PIPELINE.md). How the pictures came about, with
the brief their descriptions were written to: [HISTORY.md](HISTORY.md).

- `plan/unitN.json`: one entry per exercise that gets a picture. Entries name
  exercises by lesson and exercise id (`u1-l1#dobre-rano`), so adding or moving
  other exercises leaves them alone.
- `book-refs/`: crops of the textbook's pictures, matched to entries. **Not in
  git** (the repo is public and the book is copyrighted). Rebuild them from the
  PDF in the project root; see "Book crops" below.
- A2's plan is in `plan/a2/` and its crops in `book-refs/a2/` (the two books'
  page numbers would clash). Every tool takes `--course a2` for it; its pictures
  map is `src/lib/course/a2/illustrations.json`, and an A2 entry may reuse an A1
  picture. Renders and web pictures share their folders, named by the ids.
  B1's are the same with `b1` (`plan/b1/`, `--course b1`); a B1 entry may reuse
  an A1 or A2 picture.

## Rules

- **Our pictures are our own.** The book crops show what the textbook chose
  to depict, so we can check that we covered the same situations. Never give a
  crop to an image model as input, and don't describe a book picture's layout
  in a `picture` description. Describe the scene the lesson needs.
- **No words in pictures.** The app shows the phrase in three languages next
  to the picture. No speech bubbles with text, no signs to read. An empty name
  badge or a blank sign is fine.
- **A crop and its picture show the same situation.** When an entry has a
  book crop, its `picture` shows what happens in that crop (the kind of place,
  who does what) with our cast in the roles. Describe the situation, not the
  drawing: no layout, poses or framing. If the exercise's own text sets a
  different scene ("Emma bumps into pán Kováč in the corridor"), follow the
  text and set `book` to null. Never link a crop only because it has the same
  phrase.
- **Use the cast.** Recurring characters look the same everywhere (see below).
  Name them in `picture` descriptions; the image prompt adds their look.
- **Style comes from the references** (see Rendering). Keep descriptions about
  content (who, where, doing what, mood), not about style or medium.

## Which exercises get a picture

- `intro` cards: yes, when the word or phrase can be shown.
- `choice` exercises that describe a situation ("Emma walks into a bakery"):
  yes. Reuse an earlier picture when it shows the same situation.
- `grammar` cards: only when a scene carries the point (ty vs vy).
- Everything else (`listen`, `speak`, `build`, `fill`, `match`): no.
- Pronunciation lessons: no.

## Entry format

```jsonc
{
  "lesson": "u1-l1",
  "exercise": "dobre-rano",   // the exercise's id
  "type": "intro",
  "text": "Dobré ráno. = Good morning.",   // snapshot, to spot edits to the exercise
  "picture": "…",             // what to draw; omitted when reusing
  "reuse": "u1-l1#dobry-den", // instead of picture: show that entry's picture
  "book": {                   // null when the book has no matching picture
    "pdfPage": 6, "printedPage": 9, "panel": "6",
    "crop": "book-refs/panels/p6-6.jpg"
  }
}
```

## Cast

| Name | Look |
| --- | --- |
| **Emma** | 21, Irish exchange student. Fair skin, auburn shoulder-length wavy hair, freckles. Mustard-yellow cardigan over a white T-shirt, jeans, canvas tote bag. (B1) The cardigan stays, over a white blouse at the office. From April she rides a used city bike: pale blue, a wicker basket on the front, a black lock (stolen and found again in b1-u8). |
| **Lucia** | 19, Slovak student, Emma's roommate. Fair skin, long dark-brown hair in a high ponytail, round glasses. Navy-and-white striped top, dark trousers. (B1) A black camera on a strap when she's taking photos (her exhibition in b1-u7, ujo Pavol's leaflet in b1-u9). |
| **Tomáš** | 30, programmer from Košice. Tall, fair skin, short black hair, neat short black beard. Grey hoodie, laptop backpack. (B1) Team leader from November, living in Rača from January. The beard stays: Bara recognises him by it on their blind date. B1 calls his style classic (b1-u7): a dark jacket and a dark shirt at work and out, a dark suit with no tie for the premiere; the grey hoodie at home and on the hike. |
| **Marek** | 28, Lucia's brother, a cook. Stocky, fair skin, short curly dark-brown hair. White chef's jacket at work, red flannel shirt otherwise. |
| **pani Horváthová** | About 55, Slovak teacher at the university. Fair skin, short silver bob, glasses on a chain, teal blazer, patterned scarf. |
| **pán Kováč** | About 65, porter at the dormitory. Fair, ruddy skin, grey moustache, flat cap, brown cardigan, a big ring of keys. |
| **Veronika** | (A2) About 28, a young doctor at the hospital who treats Marek's broken arm, later his girlfriend. Tall and slim, fair skin, long straight black hair, big dark eyes. At work: a white coat over blue scrubs, hair tied back, a stethoscope. For the dinner: a new dark-red dress, hair loose. |
| **Bara** | (B1) Barbora, about 30, a violinist in a Bratislava theatre orchestra; plays chess online with Tomáš and is his girlfriend from February. Cheerful and spontaneous. Slim, a head shorter than Tomáš, fair skin, a mass of curly honey-blonde hair to her shoulders, a wide, cheeky smile. A long camel coat and a cherry-red beret, a black violin case on her back; in warm weather a navy dress with small white dots. Playing: the orchestra's all-black clothes. On the hike up Chleb (b1-u5): white trainers, no water bottle. |
| **pani Bednárová** | (B1) Emma and Lucia's landlady, about 70, a retired dressmaker; lives two floors below them with her husband. Strict about quiet after ten, kind underneath. Small and upright, fair skin, short neat curls dyed a deep aubergine-red, large brown-framed glasses (she doesn't see well). A neatly pressed dress she sewed herself, in a dark-green print with a white collar and a brooch. At her door at night (b1-u3): a quilted pale-blue dressing gown. The dress in her portrait (b1-u7): a long seventies dress in bright orange and yellow flowers, which she sewed herself. |

Minor characters who appear in more than one picture. The course doesn't name
Oksana or Dušan; the names are only handles for the image prompt.

| Name | Look |
| --- | --- |
| **Oksana** | 20, Ukrainian student in Emma's Slovak class. Long straight blonde hair in a side braid, green bomber jacket. |
| **Dušan** | About 35, the waiter at Marek's restaurant. Tall and thin, slicked-back dark hair, black waistcoat over a white shirt, notepad in his apron pocket. |
| **the baker** | About 50, runs the neighbourhood bakery. Round face, bald, white apron, flour on his forearms. |
| **the salesman** | About 25, at the clothes shop. Short fair hair, black polo shirt, a tape measure round his neck. |
| **the woman with the shopping bag** | About 70, a Bratislava local who gives Emma directions. Grey perm, beige raincoat, a string shopping bag. |
| **the pensioner** | About 80. Felt hat, long dark coat, walking stick. |
| **the clerk at the international office** | About 25, at the university's international office. Neat side parting, light-blue shirt, lanyard. |
| **the shop assistant** | About 60, at the corner shop near the dorm. Fair skin, short grey hair, a green checked shirt under a dark-green apron. |
| **Emma's mum** | About 50, at home in Ireland. Fair skin, rosy cheeks, shoulder-length wavy light-brown hair, a cream jumper with a patterned yoke. (B1) Mrs Walsh. In Slovakia for Emma's graduation and a week's touring in July (b1-u10): a cream linen shirt, sunglasses pushed up on her head. |
| **Emma's dad** | About 55, at home in Ireland. Tall, fair skin and freckles, thinning auburn hair going grey, a short ginger-grey beard, a navy knitted jumper. (B1) Mr Walsh, first seen in B1 in b1-u10. In Slovakia in July: a navy polo shirt and a cotton sun hat; from the folk festival on, the fujara he bought (a long wooden shepherd's flute) under his arm. |
| **Emma's brother and sister** | Liam and Sarah, younger than Emma, both fair and freckled with auburn hair. Her brother Liam, 15: tall and lanky, messy hair, a green football shirt. Her sister Sarah, 11: two plaits, a red jumper (a red T-shirt in summer). |
| **pán Horváth** | About 60, pani Horváthová's husband. Tall and broad, fair skin, white hair combed back, a short white beard, a brown corduroy jacket over a checked shirt. |
| **the doctor** | About 45, a woman GP. Fair skin, short dark-brown hair tucked behind her ears, a white coat over a sage-green blouse, a stethoscope round her neck. |
| **Lucia's mum** | (A2) Katarína Šimková, about 52, a nurse at the hospital in Žilina. Slim, fair skin, chin-length dark-brown hair with a few grey strands, round glasses like Lucia's, a warm, slightly worried smile. A burgundy cardigan over a cream blouse. |
| **Lucia's dad** | (A2) Jozef Šimko, about 55, a bus driver in Žilina. Stocky like Marek, fair skin, short curly dark hair going grey, clean-shaven, a round, cheerful face. A dark-green fleece over a light-blue shirt. |
| **babka Helena** | (A2) About 80, Lucia's dad's mother; lives with the family in Žilina. Short and slim, fair wrinkled skin, rosy cheeks, white hair in a small bun. A dark-blue dress with small white flowers, a plain white apron, a grey knitted cardigan. |
| **ujo Pavol** | (A2) About 45, Lucia's mum's brother. Tall and broad, fair skin, short brown hair, a full bushy brown beard, laughing eyes. A moss-green jumper. (B1) Standing for mayor in June (b1-u9): a moss-green shirt with the sleeves rolled up, a dark jacket over it for the meeting and Lucia's leaflet photo. |
| **teta Mirka** | (A2) About 42, ujo Pavol's wife. Small and lively, fair skin, short bright copper-red hair, big hoop earrings. A purple jumper. |
| **Samko** | (A2) 8, ujo Pavol and teta Mirka's son, Lucia's cousin. Small and lively, fair skin, sandy hair sticking up, a gap in his front teeth. A bright-blue jumper with a rocket on it. (B1) Plays ice hockey (b1-u3): a plain blue jersey and a white helmet on the ice. At home, nearly always his tablet in his hands. |
| **Daniel** | (A2) 19, history student from Munich, half Slovak; on Emma's quiz team. Tall, fair skin, short fair hair, rectangular black-framed glasses, a wide grin. A navy track jacket over a white T-shirt, trainers. |
| **Kristína** | (A2) 20, first-year economics student from Trenčín, Emma's classmate; shy and quiet. Fair skin, short curly black hair, green eyes. A lilac jumper, jeans, a small crossbody bag. |
| **Martina** | (A2) About 22, reporter for the student radio. Fair skin, a short dark-brown pixie cut, big headphones round her neck, a handheld microphone. A denim jacket over a black T-shirt. |
| **Filip** | (A2) About 20, a quiet, shy student from the dorm's second floor. Thin, fair skin, straight brown hair to his shoulders, falling over his face. An oversized dark-blue hoodie. |
| **Filip's dog** | (A2) Small, white and scruffy, a very friendly mongrel with a red collar. |
| **the nurse** | (A2) About 40, at Emma's doctor's surgery. Fair skin, short light-brown hair, a white tunic and trousers, a small watch pinned to her chest. |
| **the pharmacist** | (A2) About 45, a woman at the pharmacy. Fair skin, dark hair with grey streaks in a low bun, half-moon glasses, a white coat. |
| **Petra** | (A2) Petra Bartošová, about 30, the receptionist at Tomáš's company. Fair skin, a sleek blonde bob, a phone headset. A coral blouse. |
| **pán Hudák** | (A2) Pán inžinier Hudák, about 55, Tomáš's boss and Emma's at her internship. Heavy-set, fair skin, short receding grey hair, rimless glasses. A dark-grey suit, white shirt, burgundy tie. |
| **pani Kollárová** | (A2) Pani inžinierka Kollárová, about 40, Tomáš's colleague. Slim, fair skin, chin-length black hair with a straight fringe, red-framed glasses. A charcoal trouser suit. |
| **pani Sokolová** | (A2) Viera Sokolová, about 60, owner of the guesthouse in the Tatras and its receptionist. Sturdy, rosy cheeks, grey-blonde hair pinned up, reading glasses pushed up on her head. A red-and-white patterned knitted cardigan over a white blouse. |
| **pán Bednár** | (B1) About 75, pani Bednárová's husband; mends things in the girls' flat (the tap, the washing machine). Tall and thin, a little stooped, fair skin, bald with a white fringe, bushy white eyebrows. A beige knitted waistcoat over a light-blue shirt, an old canvas tool bag. |
| **Rasťo** | (B1) About 35, Emma's colleague in the sales department: interrupts, makes remarks, sings karaoke at the Christmas party, is always on the phone, keeps trying to stop smoking. Medium height, a bit of a belly, fair skin, gelled spiky light-brown hair, stubble. A shiny electric-blue jacket over a black T-shirt, his phone in his hand. |
| **pán Mráz** | (B1) About 50, the estate agent who shows Tomáš the flats (b1-u2). Short and round, fair skin, neatly parted grey hair, a big salesman's smile. A camel-brown blazer over a pale-blue open-neck shirt, a leather folder of offers. |
| **pán Mikula** | (B1) About 50, ujo Pavol's rival for mayor (b1-u9); owns a firm in Žilina. Tall and lean, tanned, slicked-back dark hair going silver, clean-shaven. A sharp dark-blue suit, an open white shirt, a big watch. |
| **the police officer** | (B1) About 35, the policewoman at the Karlova Ves station who takes Emma's statement about her bike (b1-u8). Sturdy, fair skin, dark-blonde hair in a tight low bun. The police's dark-blue uniform with a light-blue shirt, a blank name badge. |
| **the bike thief** | (B1) About 27, the man pani Bednárová sees by the block and describes to the police (b1-u8); keep him to her description. About 180 cm, slim, short dark hair, a thin moustache, a small scar on one cheek. A dark hoodie (the hood up at night), black trousers. |
| **Tomáš's parents** | (B1) At home in Košice: Sunday lunch, his calls home, helping with his move to Rača (b1-u2, b1-u4). His mother, about 58: short and round, fair skin, short dark-brown hair, a plum-coloured blouse, a string of pearls on Sundays. His father, about 60: tall and lean like Tomáš, fair skin, thick black hair grey at the temples, clean-shaven, a dark-blue V-neck jumper over a shirt. |
| **Sarah's dog** | (B1) Sarah's Christmas present in Dublin (b1-u3): a floppy-eared puppy, brown with white paws and a white patch on its chest, a blue collar. |

## Recurring places

Places that come back in several units. Keep their layout the same each time.

| Place | What it looks like | First in |
| --- | --- | --- |
| Emma and Lucia's dorm room | Small and cosy. Seen from the door: two desks along the left wall, Lucia's at the front by the door and Emma's at the back under the window, with a map of Europe above it; the two beds along the right wall; a tall wooden wardrobe at the back; plants on the windowsill. | u1-l1#choice-dobru-noc, u3-l1#izba, u3-l3#vlavo-vpravo |
| Dorm kitchen | Shared. Small stove, fridge, sink, microwave, kettle, a washing machine under the counter, a table by the window. Lucia's birthday party is here. | u1-l2#ano-prosim, u3-l1#kuchyna |
| Dorm bathroom | Shower with a curtain, sink with two toothbrushes in a mug, towels on hooks. | u3-l1#kupelna |
| Dormitory building | Tall concrete student block with rows of windows; long corridors of identical doors, a staircase, a narrow balcony. | u3-l1#byvam-na-internate |
| Porter's lodge | Just inside the dormitory entrance: pán Kováč sits behind a window onto the entrance hall, with a computer, a small TV and a big clock on the wall. Notices get pinned to the entrance door. (B1) Pán Kováč retires in b1-u6: electronic gates with card readers go in at the entrance. | u3-l1#vratnica, u7-l2#kolko-je-hodin |
| Slovak classroom | Desks in rows facing pani Horváthová's desk and a whiteboard. Pushed into one big table for seminars. | u2-l2#choice-odkial-ste, u7-l1#seminar |
| University | Main building with a clock over the entrance; a sunny courtyard; tiered lecture hall; library with tall shelves, long tables and green lamps; canteen; international office counter. | u1-l1#ahoj, u7-l1#prednaska |
| Café near the university | Small round tables, a big street window, a counter with a coffee machine. | u1-l4#choice-ako-sa-mate-2, u4-l2#kaviaren |
| Marek's restaurant | Dining room with checked tablecloths and leather-bound menus; a busy kitchen with big pots. | u1-l2#choice-nech-sa-paci, u4-l3#co-robis-som, u6-l1#jedalny-listok |
| Marek's flat | Hallway in the middle; bright living room with a big window, sofa, rug and TV; small dim bedroom facing a courtyard. (A2) A narrow kitchen off the hallway; for the dinner with Veronika, a small table by the living-room window, laid for two with a white cloth, candles and flowers. (B1) Veronika lives here from November (b1-u2): a tall shelf of her books, more of them in boxes in the cellar. | u3-l5#byt, a2-u9-l13#choice-stol-je-prestrety |
| Corner shop | Near the dorm. Shelves of groceries, crates of fruit and vegetables, a deli counter with scales, a small till with a card reader. | u5-l1#kolko-stoji-sunka, u5-obchod#ovocie-a-zelenina |
| Clothes shop | Racks and shelves of clothes, a mirror, a counter with high shelves behind it. | u4-l3#predavac, u5-l3#tricko-a-sveter |
| Neighbourhood bakery | Small; shelves of rolls and loaves behind the counter. | u1-l1#dobry-den |
| Tomáš's company | An office building with several floors: a reception desk at the entrance, a canteen, a meeting room, a training room, a room for staff parties, the technical department. Tomáš's own office is untidy: a desk with a lamp above it, a printer, shelves. (A2) Emma interns here: Petra's reception desk has a phone and a computer; a small office kitchen with a coffee machine and a fridge; pán Hudák's glass-walled corner office. (B1) Hudák's Bratislava office, where Emma works 20 hours a week in the sales department from b1-u1: an open-plan room with desks in pairs, Rasťo's next to hers; Tomáš, team leader from November, keeps his untidy office. Friends talk in the office kitchen; the Christmas party (b1-u3) is in the party room, with a karaoke screen. | u8-l1#firma, u6-l5#grammar-where-pred-za, a2-u6-l3#recepcia |
| Bratislava Old Town | Square with a fountain and pastel houses, narrow streets, a church with a tall spire; the white castle with four corner towers on its hill; the bridge with one pylon and a round saucer on top; café tables on the Danube embankment. | u4-l1#mesto |
| Park bench | Tomáš's bench from the weather pictures (sunny, partly cloudy, cloudy, rain); the pensioner feeds pigeons in the same park. | u1-l3#mam-sa-dobre, u10-l2#je-oblacno |
| Conference centre | Foyer with a registration desk and posters; a hall with a lectern and a big screen. | u9-l1#konferencia |
| Emma's family home in Ireland | A small terraced house with a red front door; a cosy living room with a sofa, an armchair, plants and patterned wallpaper; a small back garden. | u4-rodina#mama-a-otec, u9-l1#pozvanka, u9-l5#trvale-bydlisko |
| Doctor's surgery | Small and bright: the doctor's desk with a computer, an examination couch with a paper sheet, a glass cabinet of medicines, a window with blinds. | u9-lekar#mam-horucku |
| Ice rink (A2) | Indoor, the zimný štadión: a big hall with a curved roof, white ice inside low boards, rows of seats, a counter that hires out skates. | a2-u2-l6#zimny-stadion |
| Zoo (A2) | Bratislava's zoo on a wooded hillside: paths between enclosures of rocks and trees for the lions, tigers and bears; giraffes and an elephant in big paddocks; monkeys and gorillas behind glass; benches and an ice-cream kiosk. | a2-u2-l8#zoo, a2-u9-l2#lev |
| The Šimkos' house in Žilina (A2) | Lucia's family home: a two-storey house with a small front garden on a quiet street, snowy at Christmas. A hallway with the home phone; a living room with the Christmas tree in the corner, a big dining table and a sofa; a warm kitchen where Lucia's mum and babka Helena cook. | a2-u3-navsteva#mate-krasny-dom, a2-u3-stedry-vecer#vianocny-stromcek |
| Railway station (A2) | Žilina station: a hall with ticket-office windows, benches and a big clock; platforms reached by an underpass. Bratislava's main station looks much the same, with taxis waiting outside. | a2-u4-l2#stanica, a2-u4-l5#objednat-si-taxik |
| The train (A2) | An InterCity carriage with compartments: two facing rows of three seats, a window with a small fold-out table, luggage racks overhead, a sliding glass door onto the corridor. Tomáš commutes from Košice on the same kind of train. | a2-u4-l3#vozen |
| Hospital (A2) | Where Veronika works and Marek's arm goes into plaster: an A&E waiting area with rows of plastic chairs; a bright treatment room with a couch, an X-ray on a screen, a sink and a trolley of bandages. | a2-u5-l7#nemocnica, a2-u5-l8#sadra |
| Tomáš's car (A2) | An old dark-blue estate car with a roof box, bags piled in the boot. It takes the four friends round Slovakia in May and Tomáš to the festival. | a2-u7-l2#som-na-ceste |
| Orava Castle (A2) | Pale walls and dark roofs built in tiers up a steep rock high above a river, wooded hills around; a ticket office at the gate at the bottom. | a2-u7-l4#vstupenka |
| Guesthouse in the Tatras (A2) | Pani Sokolová's: a chalet-style house with a steep roof and wooden balconies, the mountains behind. A small reception desk with a rack of keys; a breakfast room with wooden tables and a view of the peaks; bedrooms upstairs with pine furniture. | a2-u7-l6#penzion |
| Festival by the lake (A2) | A meadow by a lake with woods around: the main stage at the water's edge, a big white main tent for the workshops, a smaller theatre tent, food stalls, and a campsite of small tents, the friends' big orange tent among them. | a2-u8-l1#festival, a2-u8-l4#podium |
| Circus (A2) | A circus without animals: a red-and-white striped big top; inside, a round ring with tiered seats all around, a rope stretched high above it for the performers, spotlights. | a2-u9-l4#cirkus, a2-u9-l5#artistka |
| Emma and Lucia's flat (B1) | Lipová 8, Karlova Ves, rented furnished from pani Bednárová, a little old-fashioned. The fourth floor of a long, pale panelák on a housing estate: grass, trees, two playgrounds and parking between the blocks; letterboxes and a lift in the entrance hall; a bike stand by the front door; a cellar storeroom for each flat in the basement. Seen from the front door: a narrow hallway with a coat rack and a shoe cabinet. On the left, the kitchen: sink, stove and fridge along one wall, a table with four chairs by the window. On the right, the bathroom: a bath with a shower curtain, the dripping tap, the washing machine. At the end of the hallway the two rooms side by side. Lucia's, on the left, is the bigger and serves as the living room: her sofa under the window, a low table on pani Bednárová's red patterned carpet, a bookcase, her photos on the wall, and a glass door to the loggia; the party and the little Christmas tree are here. Emma's, on the right, is smaller: a sofa bed, her desk under the window with her laptop and thesis papers and the map of Europe from the dorm above it, a wardrobe, plants. The loggia, off Lucia's room: set into the building with walls on three sides and a waist-high front wall; two folding chairs, a small table, a drying rack, herbs in pots, a view of the estate's trees and the other blocks. | b1-u1 |
| Pani Bednárová's flat (B1) | Two floors below the girls', with the same layout, but full of her life: lace doilies, a glass-fronted cabinet with the good china, framed family photos, a ticking wall clock; her old sewing machine by the window with a basket of fabric; a row of old radios on a shelf. Coffee and biscuits at a small table with an embroidered cloth. From b1-u6, a computer on a little desk. | b1-u3 |
| Tomáš's flat in Rača (B1) | A light-coloured new-build block in Rača, a garage in the basement, vineyards on the hills behind. Two rooms: a living room with a kitchen corner, a grey sofa, a big desk with two screens where he plays chess online at night; a bedroom. A balcony much like the girls' loggia. Empty with new floors at the viewing (b1-u2); boxes and bare walls when he moves in in January; furnished by February. | b1-u2 |
| Bistro Helena (B1) | Marek's own bistro, opening in July: in Karlova Ves, five minutes' walk from the girls' block, near a tram stop, nowhere to park. A small, bright room: big windows onto the street with the tables set between them, wooden tables and chairs, a counter with a big coffee machine and a glass case of buns, the kitchen behind a hatch where Marek cooks; a blank sign over the door. | b1-u6 |
| Ujo Pavol's house (B1) | In a village of about 800 near Žilina (never named): a one-storey house with a steep roof, a wooden fence and gate, a yard with ujo Pavol's car. Behind it a long garden: apple trees, teta Mirka's vegetable beds (tomatoes, peppers), a henhouse and run for ten hens and two ducks. A big kitchen with a table for everyone; apples stored in the cellar. Next door, an old house a young family from Bratislava is doing up, with a new roof. | b1-u2 |
| Ujo Pavol's village (B1) | A main road through the village with no pavement to the school; a small square with a church, where the maypole goes up at the end of April; the cemetery, full of candles at All Saints'; the school, which is the polling station; the village hall (kultúrny dom), a plain one-storey building with a hall inside, a small stage and rows of chairs or long tables for meetings and dances; the Saturday market on stalls outside it. Fields, meadows and woods all round. | b1-u2, b1-u9 |
| University great hall (B1) | The aula, where Martina and later Emma graduate: tall windows, rows of seats facing a raised stage; on it the rector, the dean and the professors in black gowns with chains of office at a long table, a lectern for the speeches; the graduates in their best clothes in the front rows, families behind them. | b1-u1 |
| Bara's theatre (B1) | An old theatre in the centre of Bratislava (never named): a grand foyer with mirrors and a bar serving champagne at the interval, a cloakroom; the auditorium with rows of red velvet seats and gilded balconies; a stage with a heavy red curtain; the orchestra pit in front of the stage, where Bara plays. | b1-u7 |
| Lucia's gallery (B1) | A small gallery in the Old Town: two white rooms with wooden floors. In the first, Lucia's portraits: pán Kováč, babka Helena in her kitchen with a big spoon, Samko, pani Bednárová in her seventies dress. In the second, paintings and sculptures. At the opening: a crowd with glasses of wine. | b1-u7 |
| Police station in Karlova Ves (B1) | A small, plain station: a counter with the police officer at a computer, a bench to wait on, a desk where statements are typed and signed, a noticeboard of blank notices. | b1-u8 |
| Spa hotel in the Low Tatras (B1) | Marek and Veronika's spa week: a big modern four-star hotel at a thousand metres, wooded mountains behind it and a building site with a crane right next door. A reception desk; the indoor pool, closed and roped off; a sauna and a massage room; a dining room; their double room with a balcony and a view of the mountains. | b1-u5 |

## Book crops

The PDF has no text layer; pages are scans. PDF page numbers differ from the
printed ones by an offset that grows where the scan skips a page (Lekcia 1 is
PDF 4 = printed 7). Read the printed number off the page.

| Lekcia | PDF pages | Printed minus PDF |
| --- | --- | --- |
| 1–5 | 4–80 | 3 |
| 6–8 | 81–128 | 5 |
| 9–10 | 129–151 | 7 |

Lekcia 6 and 9 have no title page in the scan. The answer key starts at PDF 152.

## Workflow per unit

1. `npx tsx illustrations/tools/list-exercises.ts . N` lists the unit's
   exercises with their ids.
2. Read the book lesson's pages and pick the pictures that match.
3. Write the panel boxes to `plan/book-panels-uN.txt` (committed), then
   `sh illustrations/tools/cut-panels.sh N` cuts the crops. Check them on a
   contact sheet (`magick montage …`) and fix boxes that cut off a picture.
4. Write `plan/map-uN.json` (see `map-u1.json`), keyed `"uN-lM#exercise-id"`, then
   `npx tsx illustrations/tools/build-plan.ts . N <printed minus PDF page>`
   writes `plan/unitN.json`. It checks that every crop exists and that every
   reuse points at an entry with a picture. A reuse may point into an earlier
   unit (`"reuse": "u1-l3#mam-sa-vyborne"`); prefer that to describing the same scene again.
   Unused crops in `book-panels-uN.txt` are fine: they show what the book
   pictured that we chose not to.

## Rendering

- `npx tsx illustrations/tools/render-plan.ts [--unit N] [--concurrency 8]`
  renders every entry with a `picture` that has no file in `renders/` yet
  (git-ignored, `renders/<lesson>-<exercise id>.jpg`), converts it to
  `public/illustrations/<lesson>-<exercise id>-<hash>.webp` and writes
  `src/lib/course/illustrations.json` (`"u1-l1#dobre-rano"` → picture), which the
  lesson page reads.
  The hash comes from the render, so a redrawn picture gets a new URL and no
  cache shows the old one. To redo a picture, delete its file in `renders/` and
  run it again. Entries whose exercise text changed since the plan are left out.
- `npx tsx illustrations/tools/render-test.ts [--dry-run] u1-l1#dobre-rano …` renders
  single entries into `test-renders/` (git-ignored) to try prompt changes.
- `npx tsx illustrations/tools/check-edges.ts` flags renders whose painting
  runs into the image border instead of fading out on paper.
- Model: Nano Banana 2.1 (`gemini-nano-banana-2.1`) at 1K, about $0.05 a
  picture (October 2026). The key is `GEMINI_API_KEY` in `.env.local`.
- Style: three pages of Beatrice Alemagna's *On a Magical Do-Nothing Day* in
  `style-refs/` (git-ignored, from the PDF in the project root), sent with every
  prompt ([gemini.ts](tools/gemini.ts)). The renders blend them with the course's
  own setting into a look of their own (the owner's judgement, October 2026).
