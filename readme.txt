=== Te Ngutu Kura Version 4 ===
Contributors: karaitianataiuru
Tags: spell check, spelling, te reo maori, macrons, new zealand
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Spell check in New Zealand English and te reo Māori. Finds missing macrons, US spellings and typos, in the editor and across your site.

== Description ==

Most spell checkers treat te reo Māori as a mistake and US spelling as correct. Te Ngutu Kura Version 4 does the opposite: it checks your writing in New Zealand English, recognises more than 58,000 te reo Māori words from Te Ngutu Kura and the Williams Dictionary of the Maori Language, and tells you when a te reo word is missing its macrons, using about 7,500 words from Te Ngutu Kura Version 2 that are only ever written with macrons.

It was built for [taiuru.co.nz](https://www.taiuru.co.nz/) by Karaitiana Taiuru, and is shared for anyone in Aotearoa who writes in English and te reo Māori.

= In the editor =

A **Spell check** box sits in the sidebar of every post and page. Click **Check spelling** and it lists problems in the title and body, grouped by type:

* **Missing macrons** – te reo Māori words written without their macrons, such as Maori → Māori, whanau → whānau, hapu → hapū and Ngai Tahu → Ngāi Tahu, plus about 7,500 words that are only ever written with macrons. Macrons in the wrong place are caught too (maōri → Māori).
* **US spellings** – organized → organised, center → centre, color → colour, traveled → travelled, analyze → analyse, and many more.
* **Check the macrons** – te reo words that may need macrons. Some have two correct forms with different meanings, such as wahine (a woman) and wāhine (women), or kainga (eaten) and kāinga (home), and a short note explains the difference. Others, such as hikoi → hīkoi, are words the Te Ngutu Kura list also has with macrons. You choose; these are never changed automatically.
* **Possible typos** – words that aren't in the dictionary, with suggested corrections you can apply in one click.
* **Not recognised** – words that look like te reo Māori or a name. Check the spelling and macrons, then add them to your dictionary.

For each word you can **Fix** it everywhere in the post, **Show** where it is, **Ignore** it, or **Add to dictionary**. **Fix all** corrects every missing macron and US spelling at once.

= Across the whole site =

**Tools → Spell check site** scans every published post and page and lists each problem with the pages it appears on, linked to their editors. It's a quick way to find every "Maori" that should be "Māori". The scan never changes your content.

= Your own dictionary =

**Settings → Te Ngutu Kura** holds your site dictionary: names, organisations, places and te reo Māori terms the checker doesn't know. Words added with **Add to dictionary** are saved here, and you can edit the list at any time.

= What it leaves alone =

Web and email addresses, domain names, shortcodes, code blocks, link addresses, acronyms (AI, NZ) and words like WordPress or YouTube are not checked, and they are never changed by a fix.

= New Zealand spellings =

* **judgment** is accepted, as used by New Zealand courts and the Waitangi Tribunal.
* **program** is accepted for computer programs, and **programme** for everything else.

= Privacy =

Everything runs in your browser and on your own site. No text is sent to any outside service, and the plugin sets no cookies.

== Installation ==

1. In WordPress, go to **Plugins → Add New**, search for "Te Ngutu Kura" and click **Install Now**, then **Activate**. Or upload the plugin zip under **Plugins → Add New → Upload Plugin**.
2. Open any post or page. The **Spell check** box is in the sidebar.
3. To check the whole site, go to **Tools → Spell check site** and click **Scan site**.
4. Add your own names and terms under **Settings → Te Ngutu Kura**.

== Frequently Asked Questions ==

= Does it work with the block editor (Gutenberg)? =

Yes. It works in both the block editor and the Classic editor. In the block editor the Spell check box is in the post sidebar, and it checks the title and the text of every block, including blocks inside groups and columns, and table cells. Code, Custom HTML and Shortcode blocks are not checked. **Show** selects the block that contains the word.

= Where do the te reo Māori words come from? =

From Te Ngutu Kura, a te reo Māori word list of more than 58,000 words compiled by Dr Karaitiana Taiuru between 2002 and 2016. Words that are only ever written with macrons come from Te Ngutu Kura Version 2. A short list of common corrections (Maori → Māori, whanau → whānau and so on) was compiled for this plugin and checked against Te Ngutu Kura.

A capitalised word on the "only with macrons" list goes under **Check the macrons** rather than being fixed, because it may be a name that its owner spells without macrons.

= Why does it use an Australian English dictionary? =

There is no openly licensed New Zealand English dictionary for the spelling engine. Australian and New Zealand English follow the same spelling conventions (colour, organise, centre, travelled), so the plugin uses the Australian dictionary and adds New Zealand words and te reo Māori on top.

= A te reo word is flagged but it's correct. What do I do? =

Click **Add to dictionary**. It won't be flagged again anywhere on your site. If you think it should be in the built-in list for everyone, please let us know in the support forum.

= An organisation spells its name without macrons. Will the plugin keep "fixing" it? =

No, as long as you add the name to your dictionary. Words in your dictionary are never flagged or changed.

= Why are some words in "Check the macrons" instead of being fixed? =

Because both spellings are real words. For example, *tangata* is one person and *tāngata* is people. Only you know which one you mean.

= The first check takes a moment. Why? =

The first check on each screen loads the dictionary (about 550 KB). After that, checks are almost instant.

= Does it replace my browser's spell checker? =

No. Your browser's own spell checker keeps working in the editor. This plugin adds te reo Māori, macron checks and New Zealand spelling, which browsers don't handle well.

== Screenshots ==

1. The Spell check box in the editor, showing missing macrons, US spellings and possible typos.
2. Tools → Spell check site, listing problems across all published posts and pages.
3. Settings → Te Ngutu Kura, where you keep your own dictionary.

== Changelog ==

= 1.0.0 =
* First release.

== Upgrade Notice ==

= 1.0.0 =
First release.

== Credits and licences ==

* English word list: the en_AU Hunspell dictionary from SCOWL, by Kevin Atkinson and contributors (MIT and BSD licences). Stored as `dict/en_AU-aff.txt` and `dict/en_AU-dic.txt`; see `dict/LICENSE-en_AU.txt`.
* Spelling engine: [nspell](https://github.com/wooorm/nspell) by Titus Wormer (MIT licence). See `assets/LICENSE-nspell.txt`.
* Te reo Māori word list: Te Ngutu Kura, © 2002–2016 Karaitiana N Taiuru, http://www.taiuru.maori.nz. This copy is released by the author under the GNU General Public License v2 or later. See `dict/mi_NZ.txt`.
* Te reo Māori headwords (words only, no definitions) from the Williams Dictionary of the Maori Language, 7th edition (1971). See `dict/mi_williams.txt`.
* Words only written with macrons: Te Ngutu Kura Version 2. Filtered for this plugin. See `dict/mi_macrons.txt`.
* Common macron corrections and New Zealand word lists: Karaitiana Taiuru.

== Source code ==

`assets/nzsc.js` is built from the readable source in the `src/` folder:

`npx esbuild src/main.js --bundle --minify --format=iife --target=es2020 --outfile=assets/nzsc.js`

The macron corrections and US spelling lists are in `src/data.js`. The te reo Māori word list is `dict/mi_NZ.txt`, one word per line.
