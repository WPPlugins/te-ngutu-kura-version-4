// Word lists for the NZ English + te reo Māori checker.
// Edit here, then rebuild (npm run build). Site-specific words are better added
// through Settings → Te Ngutu Kura, which needs no rebuild.

// Te reo Māori words written without macrons.
// "fix": a reliable correction. "check": the form without a macron is also a real
// word or name, so the writer has to decide (never changed by "Fix all").
export const MACRONS = {
	// fix
	maori: { to: 'Māori', type: 'fix' },
	maoritanga: { to: 'Māoritanga', type: 'fix' },
	whanau: { to: 'whānau', type: 'fix' },
	hapu: { to: 'hapū', type: 'fix' },
	pakeha: { to: 'Pākehā', type: 'fix' },
	matauranga: { to: 'mātauranga', type: 'fix' },
	korero: { to: 'kōrero', type: 'fix' },
	kaumatua: { to: 'kaumātua', type: 'fix' },
	powhiri: { to: 'pōwhiri', type: 'fix' },
	wananga: { to: 'wānanga', type: 'fix' },
	kohanga: { to: 'kōhanga', type: 'fix' },
	whakatauki: { to: 'whakataukī', type: 'fix' },
	kawanatanga: { to: 'kāwanatanga', type: 'fix' },
	kingitanga: { to: 'Kīngitanga', type: 'fix' },
	papatuanuku: { to: 'Papatūānuku', type: 'fix' },
	tawhirimatea: { to: 'Tāwhirimātea', type: 'fix' },
	tumatauenga: { to: 'Tūmatauenga', type: 'fix' },
	ruaumoko: { to: 'Rūaumoko', type: 'fix' },
	maui: { to: 'Māui', type: 'check', note: 'Māui the ancestor; "Maui" may be Hawaiʻi or a name' },
	whakama: { to: 'whakamā', type: 'fix' },
	tamaki: { to: 'Tāmaki', type: 'fix' },
	otautahi: { to: 'Ōtautahi', type: 'fix' },
	otepoti: { to: 'Ōtepoti', type: 'fix' },
	poneke: { to: 'Pōneke', type: 'fix' },
	ngai: { to: 'Ngāi', type: 'fix' },
	ngati: { to: 'Ngāti', type: 'fix' },
	ngapuhi: { to: 'Ngāpuhi', type: 'fix' },
	nga: { to: 'ngā', type: 'fix' },
	turangawaewae: { to: 'tūrangawaewae', type: 'fix' },
	purakau: { to: 'pūrākau', type: 'fix' },
	putaiao: { to: 'pūtaiao', type: 'fix' },
	whangai: { to: 'whāngai', type: 'fix' },
	wahi: { to: 'wāhi', type: 'fix' },
	matawaka: { to: 'mātāwaka', type: 'fix' },
	kaiawhina: { to: 'kaiāwhina', type: 'fix' },
	kaiarahi: { to: 'kaiārahi', type: 'fix' },
	akonga: { to: 'ākonga', type: 'fix' },
	matapono: { to: 'mātāpono', type: 'fix' },
	matanga: { to: 'mātanga', type: 'fix' },
	runanga: { to: 'rūnanga', type: 'fix' },
	tuhoe: { to: 'Tūhoe', type: 'fix' },
	tuwharetoa: { to: 'Tūwharetoa', type: 'fix' },
	atiawa: { to: 'Ātiawa', type: 'fix' },
	whakatohea: { to: 'Whakatōhea', type: 'fix' },
	whatua: { to: 'Whātua', type: 'fix' },
	aupouri: { to: 'Aupōuri', type: 'fix' },
	rangitane: { to: 'Rangitāne', type: 'fix' },
	rongoa: { to: 'rongoā', type: 'fix' },
	kokiri: { to: 'Kōkiri', type: 'fix' },
	kahui: { to: 'Kāhui', type: 'fix' },
	pepi: { to: 'pēpi', type: 'fix' },
	moteatea: { to: 'mōteatea', type: 'fix' },
	putea: { to: 'pūtea', type: 'fix' },
	rahui: { to: 'rāhui', type: 'fix' },
	tohuto: { to: 'tohutō', type: 'fix' },
	kowhai: { to: 'kōwhai', type: 'fix' },
	pohutukawa: { to: 'pōhutukawa', type: 'fix' },
	kereru: { to: 'kererū', type: 'fix' },
	kumara: { to: 'kūmara', type: 'fix' },
	paua: { to: 'pāua', type: 'fix' },
	kakapo: { to: 'kākāpō', type: 'fix' },
	aromatai: { to: 'aromātai', type: 'fix' },
	purongo: { to: 'pūrongo', type: 'fix' },
	pukenga: { to: 'pūkenga', type: 'fix' },
	tuapapa: { to: 'tūāpapa', type: 'fix' },
	panui: { to: 'pānui', type: 'fix' },
	ngakau: { to: 'ngākau', type: 'fix' },
	ahuarangi: { to: 'āhuarangi', type: 'fix' },
	motika: { to: 'mōtika', type: 'fix' },
	mohiotanga: { to: 'mōhiotanga', type: 'fix' },
	tena: { to: 'tēnā', type: 'fix' },
	tenei: { to: 'tēnei', type: 'fix' },
	// check: both forms are real words or names
	wahine: { to: 'wāhine', type: 'check', note: 'wahine = one woman, wāhine = women' },
	tangata: { to: 'tāngata', type: 'check', note: 'tangata = one person, tāngata = people' },
	tupuna: { to: 'tūpuna', type: 'check', note: 'tupuna = one ancestor (some dialects), tūpuna = ancestors' },
	tipuna: { to: 'tīpuna', type: 'check', note: 'tipuna = one ancestor (some dialects), tīpuna = ancestors' },
	kainga: { to: 'kāinga', type: 'check', note: 'kainga = eaten, kāinga = home' },
	tane: { to: 'Tāne', type: 'check', note: 'Tāne the atua; "Tane" may be a personal name; tāne = men' },
	tatau: { to: 'tātau', type: 'check', note: 'tatau = door or count, tātau = we (all)' },
	tatou: { to: 'tātou', type: 'check', note: 'tātou = we (all)' },
	tui: { to: 'tūī', type: 'check', note: 'tūī the bird; "Tui" may be the brand or a name' },
};

// Te reo Māori words (correctly written) added to the dictionary so they aren't flagged.
export const TE_REO = `
aroha atua awa hapori hapū hauora hui iwi kai kaimahi kaitiaki kaitiakitanga kaumātua
kaupapa karakia kawa kōrero kuia koro koroua kura mahi mana manaakitanga motuhake marae
mātauranga mauri mihi moana mokopuna maunga ngā noa Pākehā pēpeha pūrākau rangatahi
rangatira rangatiratanga raraunga reo rohe rongoā rūnanga Rūnanga tamariki tangata tāngata
taonga tapu tauiwi tautoko te tēnā tika tikanga tino tīpuna tūpuna tupuna tipuna tohunga
tūrangawaewae utu wahine wāhine waiata wairua waka wānanga whakaaro whakapapa whakataukī
whakawhanaungatanga whānau whanaungatanga whāngai whare whenua whakamā whakapono whakamana
ako ārahi hinengaro tinana wai ora Matariki Aotearoa Waitangi Tiriti Māori Māoritanga
kāwanatanga Kīngitanga Papatūānuku Ranginui Rangi Tāwhirimātea Tūmatauenga Tangaroa Tāne
Rongo Haumiatiketike Rūaumoko Māui Kupe Hawaiki Tāmaki Makaurau Ōtautahi Ōtepoti Pōneke
Kirikiriroa Waipounamu Ahuriri Ngāi Kāi Tahu Ngāti Ngāpuhi Tainui Waikato Tūhoe Tūwharetoa
Ātiawa Whakatōhea Whātua Aupōuri Rangitāne Kahungunu Porou Arawa Raukawa Toa Maniapoto
Rarawa Hauraki Mataatua Taranaki Whanganui Rongomaiwahine Kōkiri Puni Kāhui kōhanga
mātāwaka taurahere tangihanga tangi pōwhiri manuhiri haka poi pou pounamu kōwhai pōhutukawa
kererū kūmara pāua kākāpō tūī kiwi rāhui wāhi ira pūtaiao hangarau matihiko ipurangi
rorohiko atamai mōhiohio pūmanawa pūrongo aromātai rautaki mahere here tūāpapa kaiārahi
kaiāwhina kaiako ākonga tauira pūkenga mātanga rangahau kairangahau whakaruruhau tohu tohutō
tuakiri mōtika āhuarangi hurihanga taiao toru rua tahi whā rima ono whitu waru iwa tekau
kia pai nui rawa mō mā ki ko he nō nā rā kei hei me ana ai nei tēnei tērā koutou katoa
tātou tātau mātou rātou kōrua rāua tāua māua ahau koe ia mōhio whai kite haere mai atu ake
tonu anō hoki ngākau aronga mātāpono uara hononga whakawhiti pānui pānuitanga pukapuka
tuhinga kupu rārangi pātai whakautu kōwhiringa nāku mōteatea pūtea mōhiotanga kāinga
kainga wānanga tātai kōrero ahi kā kaupapa tūpāpaku whakairo raranga tukutuku kōwhaiwhai
moko tā wharenui wharekai pā kāinga hīkoi kōhatu Tāwhaki Hineahuone Hinenuitepō
Karaitiana Taiuru Kaiāwhina Ātārangi Karetao Tangata Kāwanatanga
`;

// NZ English words the Australian dictionary doesn't include.
export const NZ_EXTRA = `
programme programmes programmed jandal jandals tramping tramper bach baches chilly
Aotearoa Zealander Zealanders Kiwis kiwifruit Pasifika Pākehā
`;

// US spellings that the rules below can't work out, with the NZ form.
export const US_PAIRS = {
	gray: 'grey', grays: 'greys', grayed: 'greyed',
	aluminum: 'aluminium',
	airplane: 'aeroplane', airplanes: 'aeroplanes',
	mom: 'mum', moms: 'mums',
	pajamas: 'pyjamas',
	maneuver: 'manoeuvre', maneuvers: 'manoeuvres', maneuvering: 'manoeuvring',
	plow: 'plough', plows: 'ploughs',
	mold: 'mould', molds: 'moulds', moldy: 'mouldy',
	artifact: 'artefact', artifacts: 'artefacts',
	jewelry: 'jewellery',
	aging: 'ageing',
	acknowledgment: 'acknowledgement', acknowledgments: 'acknowledgements',
	cozy: 'cosy',
	skeptic: 'sceptic', skeptical: 'sceptical', skepticism: 'scepticism',
	math: 'maths',
	esthetic: 'aesthetic', esthetics: 'aesthetics',
	fulfill: 'fulfil', fulfills: 'fulfils', fulfillment: 'fulfilment',
	enroll: 'enrol', enrolls: 'enrols', enrollment: 'enrolment', enrollments: 'enrolments',
	skillful: 'skilful', willful: 'wilful',
	pretense: 'pretence', defense: 'defence', offense: 'offence',
};
