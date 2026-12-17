// Browser side: the editor box (post and page edit screens) and the site scan (Tools page).
import { createChecker, replaceInText, replaceInHtml, splitHtml, wordRegex, maskedRanges } from './core.js';
import { isBlockEditor, blockAdapter } from './blocks.js';

const CFG = window.NZSC || {};
const SKIP = /^(CODE|PRE|SCRIPT|STYLE|KBD|SAMP|VAR|TEXTAREA)$/;

const GROUPS = [
	{ kind: 'macron', title: 'Missing macrons', help: 'Te reo Māori words written without their macrons.' },
	{ kind: 'us', title: 'US spellings', help: 'Changed to the New Zealand spelling.' },
	{ kind: 'macron-check', title: 'Check the macrons', help: 'Te reo Māori words that may need macrons. Both forms can be correct, so decide which one you mean.' },
	{ kind: 'typo', title: 'Possible typos', help: 'Not in the dictionary. Add names and terms you use often to the site dictionary.' },
	{ kind: 'reo', title: 'Not recognised', help: 'Possibly te reo Māori or a name. Check the spelling and macrons, then add it to the dictionary.' },
];

let checkerPromise = null;
function getChecker() {
	if ( ! checkerPromise ) {
		checkerPromise = Promise.all( [
			fetch( CFG.dictUrl + 'en_AU-aff.txt' ).then( ( r ) => r.text() ),
			fetch( CFG.dictUrl + 'en_AU-dic.txt' ).then( ( r ) => r.text() ),
			fetch( CFG.dictUrl + 'mi_NZ.txt' ).then( ( r ) => ( r.ok ? r.text() : '' ) ),
			fetch( CFG.dictUrl + 'mi_macrons.txt' ).then( ( r ) => ( r.ok ? r.text() : '' ) ),
			fetch( CFG.dictUrl + 'mi_williams.txt' ).then( ( r ) => ( r.ok ? r.text() : '' ) ),
		] ).then( ( [ aff, dic, reo, mac, williams ] ) => createChecker( aff, dic, CFG.siteWords || [], reo + '\n' + williams, mac ) );
	}
	return checkerPromise;
}

function el( tag, attrs = {}, ...kids ) {
	const n = document.createElement( tag );
	for ( const [ k, v ] of Object.entries( attrs ) ) {
		if ( k === 'class' ) {
			n.className = v;
		} else if ( k.startsWith( 'on' ) ) {
			n.addEventListener( k.slice( 2 ), v );
		} else {
			n.setAttribute( k, v );
		}
	}
	kids.flat().forEach( ( k ) => k != null && n.append( k ) );
	return n;
}

function addToDictionary( word ) {
	const body = new URLSearchParams( { action: 'nzsc_add_word', nonce: CFG.nonce, word } );
	return fetch( CFG.ajaxUrl, { method: 'POST', credentials: 'same-origin', body } )
		.then( ( r ) => r.json() )
		.then( ( j ) => {
			if ( ! j || ! j.success ) {
				throw new Error( ( j && j.data ) || 'Could not save the word.' );
			}
			return getChecker().then( ( c ) => c.addWord( word ) );
		} );
}

/* ---------------- Editor box ---------------- */

function editorBox( box ) {
	const out = box.querySelector( '.nzsc-out' );
	const run = box.querySelector( '.nzsc-run' );
	const ignored = new Set();
	const showPos = new Map();
	let blocks = null; // set when the block editor is in use
	const gutenberg = () => {
		if ( ! blocks && isBlockEditor() ) {
			blocks = blockAdapter();
		}
		return blocks;
	};

	const tmce = () => {
		const ed = window.tinymce && window.tinymce.get( 'content' );
		return ed && ! ed.isHidden() ? ed : null;
	};
	const textarea = () => document.getElementById( 'content' );
	const getHtml = () => {
		if ( gutenberg() ) {
			return gutenberg().getHtml();
		}
		const ed = tmce();
		const title = ( document.getElementById( 'title' ) || {} ).value || '';
		const body = ed ? ed.getContent() : ( textarea() ? textarea().value : '' );
		return '<p>' + title.replace( /</g, '&lt;' ) + '</p>' + body;
	};

	function textNodes( root ) {
		const walker = document.createTreeWalker( root, NodeFilter.SHOW_TEXT, {
			acceptNode( n ) {
				for ( let p = n.parentNode; p && p !== root; p = p.parentNode ) {
					if ( SKIP.test( p.nodeName ) ) {
						return NodeFilter.FILTER_REJECT;
					}
				}
				return NodeFilter.FILTER_ACCEPT;
			},
		} );
		const list = [];
		while ( walker.nextNode() ) {
			list.push( walker.currentNode );
		}
		return list;
	}

	function fix( word, to ) {
		if ( gutenberg() ) {
			gutenberg().fix( word, to );
			return;
		}
		const titleEl = document.getElementById( 'title' );
		if ( titleEl ) {
			titleEl.value = replaceInText( titleEl.value, word, to );
		}
		const ed = tmce();
		if ( ed ) {
			textNodes( ed.getBody() ).forEach( ( n ) => {
				const v = replaceInText( n.nodeValue, word, to );
				if ( v !== n.nodeValue ) {
					n.nodeValue = v;
				}
			} );
			ed.undoManager.add();
			ed.setDirty( true );
			ed.fire( 'change' );
		} else if ( textarea() ) {
			textarea().value = replaceInHtml( textarea().value, word, to );
			textarea().dispatchEvent( new Event( 'input', { bubbles: true } ) );
		}
	}

	// Select the next place the word appears, so it can be seen in context.
	function show( word ) {
		const n = ( showPos.get( word ) || 0 );
		if ( gutenberg() ) {
			if ( gutenberg().show( word, n ) ) {
				showPos.set( word, n + 1 );
			} else if ( n > 0 && gutenberg().show( word, 0 ) ) {
				showPos.set( word, 1 );
			}
			return;
		}
		let i = 0;
		const ed = tmce();
		if ( ed ) {
			for ( const node of textNodes( ed.getBody() ) ) {
				const ranges = maskedRanges( node.nodeValue );
				const re = wordRegex( word );
				let m;
				while ( ( m = re.exec( node.nodeValue ) ) ) {
					if ( ranges.some( ( r ) => m.index >= r[0] && m.index < r[1] ) ) {
						continue;
					}
					if ( i++ === n ) {
						const rng = ed.getDoc().createRange();
						rng.setStart( node, m.index );
						rng.setEnd( node, m.index + word.length );
						ed.focus();
						ed.selection.setRng( rng );
						ed.selection.scrollIntoView();
						showPos.set( word, n + 1 );
						return;
					}
				}
			}
		} else if ( textarea() ) {
			let offset = 0;
			for ( const p of splitHtml( textarea().value ) ) {
				if ( ! p.skip ) {
					const ranges = maskedRanges( p.raw );
					const re = wordRegex( word );
					let m;
					while ( ( m = re.exec( p.raw ) ) ) {
						if ( ranges.some( ( r ) => m.index >= r[0] && m.index < r[1] ) ) {
							continue;
						}
						if ( i++ === n ) {
							const ta = textarea();
							ta.focus();
							ta.setSelectionRange( offset + m.index, offset + m.index + word.length );
							showPos.set( word, n + 1 );
							return;
						}
					}
				}
				offset += p.raw.length;
			}
		}
		// Past the last one (or it's only in the title): start again next time.
		showPos.set( word, 0 );
		if ( n > 0 ) {
			show( word );
		}
	}

	function render( checker, issues ) {
		out.textContent = '';
		issues = issues.filter( ( i ) => ! ignored.has( i.word ) );
		if ( ! issues.length ) {
			out.append( el( 'p', { class: 'nzsc-ok' }, 'No problems found.' ) );
			return;
		}
		const sure = issues.filter( ( i ) => i.kind === 'macron' || i.kind === 'us' );
		if ( sure.length ) {
			out.append( el( 'p', {}, el( 'button', { type: 'button', class: 'button button-primary', onclick() {
				sure.forEach( ( i ) => fix( i.word, i.to ) );
				go();
			} }, `Fix all macrons and US spellings (${ sure.length })` ) ) );
		}
		for ( const g of GROUPS ) {
			const list = issues.filter( ( i ) => i.kind === g.kind );
			if ( ! list.length ) {
				continue;
			}
			out.append( el( 'h4', { class: 'nzsc-h' }, `${ g.title } (${ list.length })` ), el( 'p', { class: 'description' }, g.help ) );
			const ul = el( 'ul', { class: 'nzsc-list' } );
			for ( const i of list ) {
				const li = el( 'li', { class: 'nzsc-item' } );
				const head = el( 'div', { class: 'nzsc-word' }, el( 'strong', {}, i.word ) );
				if ( i.kind === 'macron-check' && i.options && i.options.length ) {
					head.append( ' → ', el( 'strong', {}, i.options.join( ' or ' ) ) );
				} else if ( i.to ) {
					head.append( ' → ', el( 'strong', {}, i.to ) );
				}
				if ( i.count > 1 ) {
					head.append( el( 'span', { class: 'nzsc-count' }, ` ×${ i.count }` ) );
				}
				li.append( head );
				if ( i.note ) {
					li.append( el( 'div', { class: 'nzsc-note' }, i.note ) );
				}
				const acts = el( 'div', { class: 'nzsc-acts' } );
				if ( i.kind === 'macron-check' ) {
					( i.options || [] ).forEach( ( o ) => acts.append( el( 'button', { type: 'button', class: 'button button-small', onclick() {
						fix( i.word, o );
						go();
					} }, `Change all to ${ o }` ) ) );
				} else if ( i.to ) {
					acts.append( el( 'button', { type: 'button', class: 'button button-small', onclick() {
						fix( i.word, i.to );
						go();
					} }, 'Fix' ) );
				}
				if ( i.kind === 'typo' ) {
					checker.suggest( i.word ).forEach( ( s ) => acts.append( el( 'button', { type: 'button', class: 'button button-small', onclick() {
						fix( i.word, s );
						go();
					} }, s ) ) );
				}
				acts.append( el( 'button', { type: 'button', class: 'button-link', onclick() {
					show( i.word );
				} }, 'Show' ) );
				acts.append( el( 'button', { type: 'button', class: 'button-link', onclick() {
					ignored.add( i.word );
					li.remove();
				} }, 'Ignore' ) );
				if ( i.kind === 'typo' || i.kind === 'reo' || i.kind === 'macron-check' || i.kind === 'macron' ) {
					acts.append( el( 'button', { type: 'button', class: 'button-link', onclick( e ) {
						e.target.disabled = true;
						addToDictionary( i.word ).then( () => li.remove(), ( err ) => {
							e.target.disabled = false;
							window.alert( err.message );
						} );
					} }, 'Add to dictionary' ) );
				}
				li.append( acts );
				ul.append( li );
			}
			out.append( ul );
		}
	}

	function go() {
		run.disabled = true;
		out.textContent = 'Checking…';
		getChecker().then( ( checker ) => {
			render( checker, checker.checkHtml( getHtml() ) );
		}, () => {
			out.textContent = 'The dictionary could not be loaded. Reload the page and try again.';
		} ).finally( () => {
			run.disabled = false;
		} );
	}

	run.addEventListener( 'click', go );
}

/* ---------------- Site scan (Tools page) ---------------- */

function siteScan( root ) {
	const btn = root.querySelector( '.nzsc-scan' );
	const status = root.querySelector( '.nzsc-status' );
	const out = root.querySelector( '.nzsc-results' );

	async function fetchAll( type ) {
		const items = [];
		for ( let page = 1; ; page++ ) {
			const url = `${ CFG.restUrl }wp/v2/${ type }?context=edit&status=publish&per_page=50&page=${ page }&_fields=id,title,link,content`;
			const r = await fetch( url, { credentials: 'same-origin', headers: { 'X-WP-Nonce': CFG.restNonce } } );
			if ( ! r.ok ) {
				if ( page > 1 && r.status === 400 ) {
					break;
				}
				throw new Error( `Could not load ${ type } (${ r.status }).` );
			}
			items.push( ...( await r.json() ) );
			status.textContent = `Loading ${ type }… ${ items.length }`;
			if ( page >= parseInt( r.headers.get( 'X-WP-TotalPages' ) || '1', 10 ) ) {
				break;
			}
		}
		return items;
	}

	async function scan() {
		btn.disabled = true;
		out.textContent = '';
		try {
			status.textContent = 'Loading the dictionary…';
			const checker = await getChecker();
			const items = [ ...( await fetchAll( 'posts' ) ), ...( await fetchAll( 'pages' ) ) ];
			const all = new Map();
			let n = 0;
			for ( const it of items ) {
				const title = ( it.title && ( it.title.raw ?? it.title.rendered ) ) || '';
				const html = '<p>' + title + '</p>' + ( ( it.content && ( it.content.raw ?? it.content.rendered ) ) || '' );
				for ( const i of checker.checkHtml( html ) ) {
					const key = i.kind + '|' + i.word;
					if ( ! all.has( key ) ) {
						all.set( key, { ...i, count: 0, pages: [] } );
					}
					const a = all.get( key );
					a.count += i.count;
					a.pages.push( { id: it.id, title: title || '(no title)', link: it.link } );
				}
				if ( ++n % 20 === 0 ) {
					status.textContent = `Checking… ${ n } of ${ items.length }`;
					await new Promise( ( r ) => setTimeout( r ) );
				}
			}
			status.textContent = `Checked ${ items.length } published posts and pages.`;
			render( checker, [ ...all.values() ] );
		} catch ( e ) {
			status.textContent = e.message;
		}
		btn.disabled = false;
	}

	function render( checker, issues ) {
		if ( ! issues.length ) {
			out.append( el( 'p', {}, 'No problems found.' ) );
			return;
		}
		for ( const g of GROUPS ) {
			const list = issues.filter( ( i ) => i.kind === g.kind ).sort( ( a, b ) => b.count - a.count || a.word.localeCompare( b.word ) );
			if ( ! list.length ) {
				continue;
			}
			const tbody = el( 'tbody' );
			for ( const i of list ) {
				const sug = el( 'td', {}, i.kind === 'macron-check' && i.options ? i.options.join( ' or ' ) : ( i.to || '' ) );
				if ( i.kind === 'typo' ) {
					sug.append( el( 'button', { type: 'button', class: 'button-link', onclick( e ) {
						e.target.replaceWith( checker.suggest( i.word ).join( ', ' ) || 'No suggestions' );
					} }, 'Suggest' ) );
				}
				if ( i.note ) {
					sug.append( el( 'div', { class: 'description' }, i.note ) );
				}
				const pages = el( 'td' );
				i.pages.forEach( ( p, k ) => {
					if ( k ) {
						pages.append( ', ' );
					}
					pages.append( el( 'a', { href: `${ CFG.adminUrl }post.php?post=${ p.id }&action=edit`, target: '_blank' }, p.title ) );
				} );
				const add = el( 'td' );
				if ( i.kind !== 'us' ) {
					add.append( el( 'button', { type: 'button', class: 'button-link', onclick( e ) {
						e.target.disabled = true;
						addToDictionary( i.word ).then( () => {
							e.target.closest( 'tr' ).remove();
						}, ( err ) => {
							e.target.disabled = false;
							window.alert( err.message );
						} );
					} }, 'Add to dictionary' ) );
				}
				tbody.append( el( 'tr', {}, el( 'td', {}, el( 'strong', {}, i.word ) ), sug, el( 'td', {}, String( i.count ) ), pages, add ) );
			}
			out.append(
				el( 'h2', {}, `${ g.title } (${ list.length })` ),
				el( 'p', { class: 'description' }, g.help ),
				el( 'table', { class: 'widefat striped nzsc-table' },
					el( 'thead', {}, el( 'tr', {}, el( 'th', {}, 'Word' ), el( 'th', {}, 'Should be' ), el( 'th', {}, 'Times' ), el( 'th', {}, 'Where' ), el( 'th', {}, '' ) ) ),
					tbody )
			);
		}
	}

	btn.addEventListener( 'click', scan );
}

function start() {
	const once = ( fn ) => ( n ) => {
		if ( ! n.dataset.nzsc ) {
			n.dataset.nzsc = '1';
			fn( n );
		}
	};
	document.querySelectorAll( '.nzsc-box' ).forEach( once( editorBox ) );
	document.querySelectorAll( '.nzsc-site' ).forEach( once( siteScan ) );
}
if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', start );
} else {
	start();
}
