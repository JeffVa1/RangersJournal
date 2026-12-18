import { readFile, writeFile } from 'node:fs/promises';

// Keep the website and the complete table guide on the same book rules and catalogue.
const root = 'content/world-lore/cities/Thalmyre';
const moduleRoot = `${root}/Modules/The-Grand-Library`;
const { categories, books } = JSON.parse(await readFile(`${root}/library-catalogue.json`, 'utf8'));
if (new Set(books.map(book => book.id)).size !== books.length) throw Error('Duplicate library book ID');
for (const category of categories) {
  if (books.filter(book => book.category === category.name).length < 3) throw Error(`Incomplete book category: ${category.name}`);
}
for (const book of books) {
  if (!book.information || !book.benefit || !book.learningSkill || !Number.isInteger(book.dc) || !(book.hours > 0)) throw Error(`Incomplete book: ${book.id}`);
}

const rules = `1. **Study time:** Use the time and learning check printed beside the book: public introductions usually take **1 hour / DC 10**, scholarly works **2 hours / DC 13**, and special works **4 hours / DC 15**. All copies use Common or a Common parallel translation; equivalent accessible study is allowed. One physical copy serves one focused reader at a time. A one-sentence summary is not study.
2. **Learning check:** At the end of the listed uninterrupted study time, make the listed skill check. Success earns the book's one-use benefit. Failure still gives its ordinary information, but no benefit; another attempt takes half the listed time, at least 30 minutes, at the same DC. Failed attempts do not consume the weekly title limit. A reader may instead spend twice the full listed study time to learn without a check. These are homebrew library rules, not published item rules.
3. **Benefit limit:** Earn at most **one book benefit between long rests** and hold only **one active book benefit**. A new permitted benefit replaces an unused old one. Declare use before the qualifying roll; it grants advantage once, then is spent, even if disadvantage cancels that advantage.
4. **Duration and rereading:** The benefit expires **24 hours after successful learning or when used**, whichever comes first. A long rest does not extend it. Each title can benefit the same character once per seven days. Copies and borrowed editions do not bypass this limit. Benefits cannot stack or transfer.
5. **Scope:** Use only the benefit's listed check and situation. A Wisdom ability check is not a Wisdom saving throw. Reading grants no attacks, spells, proficiency, automatic success, healing points, or unrecorded campaign revelations.
6. **Information and permissions:** Ordinary information can be read even if the learning roll fails. Catalogue discovery does not grant access to controlled text; borrowing does not automatically grant a benefit. Books cannot reveal missing evidence, a private pupil seal, the Gilded Hand facility, or an NPC's fate beyond what their entry actually states.
7. **Record:** Note reader, book ID, successful-learning time, expiry, qualifying check, whether used, and the next eligible date for that title.`;

const cell = value => String(value).replaceAll('|', '\\|').replaceAll('\n', ' ');
const catalogue = level => categories.map(category => `${'#'.repeat(level)} ${category.name}

| Book | Information available | Learning check and time | One-use reading benefit |
| --- | --- | --- | --- |
${books.filter(book => book.category === category.name).map(book => `| **${cell(book.id)} · ${cell(book.title)}** — ${cell(book.author)} | ${cell(book.information)} | **DC ${book.dc} ${cell(book.learningSkill)} · ${book.hours} ${book.hours === 1 ? 'hour' : 'hours'}**. ${book.access} access. | ${cell(book.benefit)} |`).join('\n')}`).join('\n\n');

const exhibit = `A modest display in the public exhibition alcove of the Grand Library. The heading reads **Relics of Irillis**. The collection offers Rellim a tangible encounter with his heritage; the armor is the only substantial treasure.

| Object | Brief description |
| --- | --- |
| **Serpent Scale Armor** | A complete suit on a plain stand inside a locked glass case. This is the intended armor reward for Rellim; use the item's agreed rules. It is not ordinary shop stock or an item available through a library deposit. |
| Carved lintel fragment | A worn stone fragment with a simple geometric border and part of an old civic inscription. Interesting for the exhibit, not a treasure cache or secret key. |
| Courtyard rubbing | A modern charcoal rubbing of a weathered Irillian relief showing readers beneath an arch. A copy, with no enchantment or valuable hidden map. |
| Three manuscript facsimiles | Modern copies of a household account, a lesson in measurement, and a fragmentary civic history. They show ordinary life and scholarship; no new forbidden cosmology or laboratory evidence. |
| Painted reconstruction | An academic artist's small reconstruction of an Irillian reading court, clearly labeled as interpretation rather than an eyewitness image. |

**At the table:** The armor is behind a mundane case lock; suggested DC 15 Dexterity with thieves' tools if a theft is attempted. Breaking glass is noisy. Nymara has custody, with Bessa recording exhibition handling. Establish actual witnesses and any staff accountability before the attempt. No automatic curse or unavoidable punishment follows a clever recovery. Other objects are nonmagical teaching pieces with modest decorative or copying value; there are no additional major rewards hidden in them.

**Read aloud:**

> Beneath the words “Relics of Irillis,” a suit of overlapping scales catches the lamplight inside a glass case. Around it are a worn carving, charcoal rubbings, and copies of old pages. The armor is the one object displayed as though its usefulness has not ended.

**Nymara, if asked to buy or borrow the armor:** “The reading copies can be studied. The armor is an exhibited relic. Its custody is a different matter.” The party may investigate provenance, bargain, forge a transfer, or plan a theft; no outcome is predetermined.`;

const staff = `- **Nymara Vell:** Copper dragonborn chief librarian. Authorizes defined research and special consultations; protects the collection. “Tell me the question. Titles are what we use when the question is still vague.”
- **Bessa Quill:** Halfling lending clerk in a red waistcoat. Handles deposits, contacts, return dates, and exhibition handling records. “A deposit is a promise with arithmetic.”
- **Kett Fenwick:** Dwarf conservator with a stout apron and tied beard. Repairs damp bindings and argues for usable copies. “Water moves faster than an apology. Lift that shelf.”
- **Inspector Drazek Venn:** Blue dragonborn doctrinal visitor. Requires narrow requests and documented permissions. “Availability is not the same as permission.” No secret faction allegiance is established.
- **Toma Reed:** Human apprentice cartographer with a patched satchel. Wants a wrongly recorded missing book cleared; can offer ordinary city directions. “I can draw the route. I cannot pay them to believe I brought the book back.”`;

await writeFile(`${root}/library.md`, `# Library

DM session reference. The Grand Library is Thalmyre's main civic and intercollegiate library, beside the inner-ring approach to Scholars' Commons. The public door faces the outer ring; the scholars' entrance is controlled. It is distinct from the Hall of Histories and each school's specialist collection. New catalogue titles, DCs, times, and exhibit details are DM preparation options.

## Relics of Irillis

${exhibit}

## Reading and Research

**Open:** Dawn until two hours after dusk. Public reading is free. A public loan requires a contact, a 5 gp refundable deposit, and return within seven days; one loan per character. A sponsor can accept responsibility for a waived deposit. Scholarly and special holdings do not leave on an ordinary loan.

**Scholars' access:** Verified credentials, a sponsor, a defined staff favor, or a permitted supervised two-hour technical session for 2 gp per reader. Special titles require Nymara's explicit approval or a named sponsor and sufficient supervised time for that book. A borderline request may use DC 15 Charisma (Persuasion); failure produces a specific requirement or appointment, not permanent refusal of public reading.

${rules}

**Ordinary research:** Directions and public facts need no learning roll. A genuine available research question generally takes an hour; a relevant DC 13–15 Intelligence check can shorten the search or improve the citation. A failed research check offers a narrower answer or next source. No roll creates evidence absent from the collection.

**Useful leads:** Staff can direct visitors to Veythar's former office, Sarth's faculty desk, and the public disposition counter for Durlin's execution record. They do not know Veythar's private destination, locate Kronos, identify the wretch's victims, or reveal the under-lake facility through ordinary catalogue research.

## Books

${books.length} titles in ${categories.length} categories. Browse for a topic without a discovery check; each row gives usable information, the exact learning requirement, shelf permission, and its narrowly scoped benefit. Public, Scholars, and Special denote access, not character level. Related surnames and proposed faculty publications do not establish family ties or faction membership.

${catalogue(3)}

## Library Staff

${staff}
`);

await writeFile(`${moduleRoot}/books-and-benefits.md`, `# Books and Reading Benefits

**DM ONLY.** ${books.length} proposed titles in ${categories.length} categories. Information, learning DCs, times, and benefits are homebrew preparation. The existing 36 titles and their benefit scopes are retained; use the current learning rules below for all titles.

## Shared reading rules

${rules}

${catalogue(2)}

## Benefit tracking card

| Reader | Book ID | Learned at | Expires | Qualifying check | Used? | Reread eligible |
| --- | --- | --- | --- | --- | --- | --- |
| ______ | ______ | ______ | ______ | ______ | ______ | ______ |
`);

let guide = await readFile(`${moduleRoot}/run-guide.md`, 'utf8');
const start = guide.indexOf('### Public shelves');
const generatedStart = guide.indexOf('<!-- catalogue:start -->');
const end = guide.indexOf('**Carry forward:** Selected book IDs');
const from = generatedStart >= 0 ? generatedStart : start;
if (from < 0 || end <= from) throw Error('Cannot locate run-guide catalogue insertion');
guide = guide.slice(0, from) + `<!-- catalogue:start -->\n${catalogue(3)}\n\n` + guide.slice(end);
const learningStart = guide.indexOf('### For a book benefit');
const learningEnd = guide.indexOf('### Benefit card', learningStart);
if (learningStart < 0 || learningEnd <= learningStart) throw Error('Cannot locate guide study rules');
guide = guide.slice(0, learningStart) + `### For a book benefit\n\n${rules}\n\n**Run the learning:** Confirm the title and access, track its listed study time, resolve the printed learning check or double-time option, and fill the benefit card only after success. Interruptions do not complete an uninterrupted study period. A failed learning roll grants no benefit but preserves ordinary information and the stated retry route.\n\n` + guide.slice(learningEnd);
if (!guide.includes('<!-- exhibit:start -->')) {
  const marker = '<!-- catalogue:start -->';
  guide = guide.replace(marker, `<!-- exhibit:start -->\n### Relics of Irillis exhibit\n\n${exhibit}\n\n${marker}`);
} else {
  const exhibitStart = guide.indexOf('<!-- exhibit:start -->');
  const exhibitEnd = guide.indexOf('<!-- catalogue:start -->', exhibitStart);
  guide = guide.slice(0, exhibitStart) + `<!-- exhibit:start -->\n### Relics of Irillis exhibit\n\n${exhibit}\n\n` + guide.slice(exhibitEnd);
}
guide = guide.replace(/all \d+ books and benefits/, `all ${books.length} books and benefits`);
guide = guide.replace(/(?:Public holdings, including )*P01–P16, free to read\./g, 'Public holdings, including P01–P16, free to read.');
guide = guide.replace(/(?:Scholars holdings, including )*S01–S12, with a defined/g, 'Scholars holdings, including S01–S12, with a defined');
guide = guide.replace('R01–R08 retrieved by staff', 'Special holdings, including R01–R08, retrieved by staff');
await writeFile(`${moduleRoot}/run-guide.md`, guide);

let overview = await readFile(`${moduleRoot}/README.md`, 'utf8');
overview = overview.replace(/all \d+ titles/, `all ${books.length} titles`).replace(/\[\d+ books and reading benefits\]/, `[${books.length} books and reading benefits]`);
overview = overview.replace('One hour of focused study earns one bounded homebrew benefit.', 'The book’s listed study time and successful learning check earn one bounded homebrew benefit.');
await writeFile(`${moduleRoot}/README.md`, overview);
let encounters = await readFile(`${moduleRoot}/encounters-and-research.md`, 'utf8');
encounters = encounters.replace('The party still needs one hour of study and remains subject to the benefit limits.', 'The reader still needs that title’s listed study time and learning check, and remains subject to the benefit limits.');
await writeFile(`${moduleRoot}/encounters-and-research.md`, encounters);
let index = await readFile(`${root}/Modules/README.md`, 'utf8');
index = index.replace(/all \d+ books/, `all ${books.length} books`);
await writeFile(`${root}/Modules/README.md`, index);
console.log(`Prepared Thalmyre library: ${books.length} books, ${categories.length} categories; website and table guide synchronized.`);
