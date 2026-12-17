// Core checker: shared by the editor box and the site scan. No DOM needed here.
import NSpell from 'nspell';
import { MACRONS, TE_REO, NZ_EXTRA, US_PAIRS } from './data.js';

const MACRON_CHARS = /[āēīōūĀĒĪŌŪ]/;
const REO_SHAPE = /^((ng|wh|[hkmnprtw])?[aeiouāēīōū])+$/i;
const WORD = /[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*(?:-[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*)*/gu;
// Things that are never checked: web and email addresses, domain names, shortcodes.
const MASK = /\[[^\]\n]{1,200}\]|https?:\/\/\S+|www\.\S+|\S+@\S+\.\S+|[\p{L}\d-]+(?:\.[\p{L}\d-]+)+/gu;
const SKIP_TAGS = /^(code|pre|script|style|kbd|samp|var|textarea)$/i;

export function applyCase( orig, target ) {
	const letters = orig.replace( /[^\p{L}]/gu, '' );
	if ( letters.length > 1 && letters === letters.toUpperCase() ) {
		return target.toUpperCase();
	}
	if ( target[0] === target[0].toUpperCase() ) {
		return target;
	}
	if ( orig[0] === orig[0].toUpperCase() ) {
		return target[0].toUpperCase() + target.slice( 1 );
	}
	return target;
}

/** Ranges [start, end) of text that must not be checked or changed. */
export function maskedRanges( text ) {
	const out = [];
	MASK.lastIndex = 0;
	let m;
	while ( ( m = MASK.exec( text ) ) ) {
		out.push( [ m.index, m.index + m[0].length ] );
	}
	return out;
}

const inRanges = ( i, ranges ) => ranges.some( ( r ) => i >= r[0] && i < r[1] );

export function decodeEntities( s ) {
	const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…', macr: '¯' };
	return s.replace( /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, ( all, e ) => {
		if ( e[0] === '#' ) {
			const n = e[1].toLowerCase() === 'x' ? parseInt( e.slice( 2 ), 16 ) : parseInt( e.slice( 1 ), 10 );
			return Number.isFinite( n ) ? String.fromCodePoint( n ) : all;
		}
		return named[ e.toLowerCase() ] ?? all;
	} );
}

/**
 * Split HTML into pieces. Text pieces are { text, skip:false } and can be checked;
 * tags, comments and the inside of <code>, <pre> etc. are kept as { raw, skip:true }.
 */
export function splitHtml( html ) {
	const parts = [];
	const re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][\w-]*)\b[^>]*>/g;
	let last = 0;
	let skipDepth = 0;
	let skipTag = '';
	let m;
	while ( ( m = re.exec( html ) ) ) {
		if ( m.index > last ) {
			parts.push( { raw: html.slice( last, m.index ), skip: skipDepth > 0 } );
		}
		parts.push( { raw: m[0], skip: true } );
		const tag = m[1];
		if ( tag ) {
			const closing = m[0][1] === '/';
			if ( ! skipDepth && ! closing && SKIP_TAGS.test( tag ) ) {
				skipDepth = 1;
				skipTag = tag.toLowerCase();
			} else if ( skipDepth && tag.toLowerCase() === skipTag ) {
				skipDepth += closing ? -1 : 1;
			}
		}
		last = re.lastIndex;
	}
	if ( last < html.length ) {
		parts.push( { raw: html.slice( last ), skip: skipDepth > 0 } );
	}
	return parts;
}

/** Plain-text pieces of some HTML that should be checked. */
export function textPieces( html ) {
	return splitHtml( html ).filter( ( p ) => ! p.skip ).map( ( p ) => decodeEntities( p.raw ) );
}

/** Regex that matches one whole word, not part of a longer word. */
export function wordRegex( word ) {
	const esc = word.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
	return new RegExp( '(?<![\\p{L}\\p{M}\\p{N}_])' + esc + '(?![\\p{L}\\p{M}\\p{N}_])', 'gu' );
}

/** Replace a whole word in plain text, leaving addresses and shortcodes alone. */
export function replaceInText( text, word, to ) {
	const ranges = maskedRanges( text );
	return text.replace( wordRegex( word ), ( m, offset ) => ( inRanges( offset, ranges ) ? m : to ) );
}

/** Replace a whole word in HTML, only in checkable text (never in tags, attributes or code). */
export function replaceInHtml( html, word, to ) {
	// Text pieces are changed in their raw (entity-encoded) form; the words we change never contain entities.
	return splitHtml( html ).map( ( p ) => ( p.skip ? p.raw : replaceInText( p.raw, word, to ) ) ).join( '' );
}

export const stripMacrons = ( s ) => s.normalize( 'NFD' ).replace( /[\u0304]/g, '' ).normalize( 'NFC' );

export function createChecker( aff, dic, siteWords = [], reoList = '', macronList = '' ) {
	// Words that only ever appear with macrons (Te Ngutu Kura Version 2).
	const always = new Map();
	macronList.split( /\r?\n/ ).forEach( ( line ) => {
		if ( ! line || line[0] === '#' ) {
			return;
		}
		const [ plain, withMacrons ] = line.split( '\t' );
		if ( plain && withMacrons ) {
			always.set( plain.trim().toLowerCase(), withMacrons.trim() );
		}
	} );
	// Te reo Māori word list (Te Ngutu Kura). reo: every word; variants: plain form → forms with macrons.
	const reo = new Set();
	const variants = new Map();
	reoList.split( /\r?\n/ ).forEach( ( line ) => {
		const w = line.trim().toLowerCase();
		if ( ! w || w[0] === '#' ) {
			return;
		}
		reo.add( w );
		if ( MACRON_CHARS.test( w ) ) {
			const plain = stripMacrons( w );
			if ( ! variants.has( plain ) ) {
				variants.set( plain, [] );
			}
			variants.get( plain ).push( w );
		}
	} );

	const spell = NSpell( aff, dic );
	const words = ( s ) => s.split( /\s+/ ).filter( Boolean );
	words( TE_REO ).concat( words( NZ_EXTRA ) ).forEach( ( w ) => spell.add( w ) );

	let site = new Set();
	const setSiteWords = ( list ) => {
		site = new Set();
		list.forEach( ( w ) => {
			w = String( w ).trim();
			if ( w ) {
				site.add( w );
				site.add( w.toLowerCase() );
				spell.add( w );
			}
		} );
	};
	setSiteWords( siteWords );

	const cache = new Map();

	const isCorrect = ( w ) => spell.correct( w ) || spell.correct( w.toLowerCase() );

	function usForm( w ) {
		const lower = w.toLowerCase();
		if ( US_PAIRS[ lower ] ) {
			return US_PAIRS[ lower ];
		}
		const rules = [
			[ /ization(s?)$/, 'isation$1' ],
			[ /iz(e|es|ed|ing|er|ers)$/, 'is$1' ],
			[ /yz(e|es|ed|ing|er|ers)$/, 'ys$1' ],
			[ /or(s|ed|ing|ful|fully|able|ably|less|ite|ites|al|ally|hood|hoods|ist|ists)?$/, 'our$1' ],
			[ /([^aeiou])ered$/, '$1red' ],
			[ /([^aeiou])er(s?)$/, '$1re$2' ],
			[ /ense(s?)$/, 'ence$1' ],
			[ /og(s?)$/, 'ogue$1' ],
			[ /([aeiou])l(ed|ing|er|ers)$/, '$1ll$2' ],
			[ /^ped/, 'paed' ],
			[ /^(an)?esth/, '$1aesth' ],
			[ /^hem/, 'haem' ],
			[ /^orthoped/, 'orthopaed' ],
		];
		for ( const [ re, rep ] of rules ) {
			if ( re.test( lower ) ) {
				const cand = lower.replace( re, rep );
				if ( cand !== lower && spell.correct( cand ) ) {
					return cand;
				}
			}
		}
		return null;
	}

	/** Classify one word. Returns null if fine, or an issue. */
	function classify( word ) {
		if ( cache.has( word ) ) {
			return cache.get( word );
		}
		let res = null;
		const lower = word.toLowerCase();
		const letters = word.replace( /[^\p{L}]/gu, '' );
		const base = word.replace( /['’]s$/i, '' );

		if (
			letters.length < 2 ||
			( letters === letters.toUpperCase() && letters !== letters.toLowerCase() ) || // acronym: AI, WAI, NZ
			/\p{Ll}\p{Lu}/u.test( word ) || // WordPress, YouTube
			site.has( word ) || site.has( lower ) || site.has( base ) || site.has( base.toLowerCase() )
		) {
			res = null;
		} else if ( MACRONS[ stripMacrons( base ).toLowerCase() ] ) {
			// Curated list. Also catches macrons in the wrong place (maōri → Māori).
			const m = MACRONS[ stripMacrons( base ).toLowerCase() ];
			if ( base.toLowerCase() === m.to.toLowerCase() ) {
				res = null;
			} else if ( m.type === 'check' && MACRON_CHARS.test( base ) ) {
				res = null; // e.g. "wāhine" written deliberately
			} else {
				res = { kind: m.type === 'fix' ? 'macron' : 'macron-check', word: base, to: applyCase( base, m.to ), options: [ applyCase( base, m.to ) ], note: m.note || '' };
			}
		} else if ( always.has( stripMacrons( base ).toLowerCase() ) && ! isCorrect( base ) ) {
			// Only ever written with macrons. A capitalised word may be a name its owner
			// spells without macrons, so those are left for the writer to check.
			const to = applyCase( base, always.get( stripMacrons( base ).toLowerCase() ) );
			if ( base === to ) {
				res = null;
			} else if ( /^\p{Lu}/u.test( base ) ) {
				res = { kind: 'macron-check', word: base, to: '', options: [ to ], note: 'Always written with macrons, unless this is a name spelt without them.' };
			} else {
				res = { kind: 'macron', word: base, to };
			}
		} else if ( isCorrect( word ) || isCorrect( base ) ) {
			res = null;
		} else if ( reo.has( base.toLowerCase() ) ) {
			// A te reo word. If it's written without macrons and the word list also has it
			// with macrons, ask the writer to check (never fixed automatically).
			const v = ! MACRON_CHARS.test( base ) && base.length >= 4 ? variants.get( base.toLowerCase() ) : null;
			res = v ? { kind: 'macron-check', word: base, to: '', options: v.slice( 0, 3 ).map( ( x ) => applyCase( base, x ) ), note: 'Te Ngutu Kura also lists this word with macrons.' } : null;
		} else if ( word.includes( '-' ) && word.split( '-' ).every( ( p ) => p.length < 2 || ! classify( p ) ) ) {
			res = null; // every part of a hyphenated word is fine
		} else if ( word.includes( '-' ) ) {
			res = 'split'; // report the bad parts instead
		} else {
			const us = usForm( base );
			if ( us ) {
				res = { kind: 'us', word: base, to: applyCase( base, us ) };
			} else if ( MACRON_CHARS.test( word ) || ( REO_SHAPE.test( base ) && base.length >= 4 ) ) {
				res = { kind: 'reo', word, to: '' };
			} else {
				res = { kind: 'typo', word, to: '' };
			}
		}
		cache.set( word, res );
		return res;
	}

	/**
	 * Check HTML. Returns a list of issues, one per distinct word, with a count.
	 */
	function checkHtml( html ) {
		const found = new Map();
		const note = ( issue ) => {
			const key = issue.kind + '|' + issue.word;
			const cur = found.get( key );
			if ( cur ) {
				cur.count++;
			} else {
				found.set( key, { ...issue, count: 1 } );
			}
		};
		for ( const text of textPieces( html ) ) {
			const ranges = maskedRanges( text );
			WORD.lastIndex = 0;
			let m;
			while ( ( m = WORD.exec( text ) ) ) {
				if ( inRanges( m.index, ranges ) ) {
					continue;
				}
				// Skip words joined to digits or underscores (WAI2522, file_name).
				const before = text[ m.index - 1 ] || '';
				const after = text[ m.index + m[0].length ] || '';
				if ( /[\d_]/.test( before ) || /[\d_]/.test( after ) ) {
					continue;
				}
				const w = m[0].replace( /['’]+$/, '' );
				const r = classify( w );
				if ( r === 'split' ) {
					w.split( '-' ).forEach( ( p ) => {
						const pr = p.length > 1 ? classify( p ) : null;
						if ( pr && pr !== 'split' ) {
							note( pr );
						}
					} );
				} else if ( r ) {
					note( r );
				}
			}
		}
		const order = { macron: 0, us: 1, 'macron-check': 2, typo: 3, reo: 4 };
		return [ ...found.values() ].sort( ( a, b ) => order[ a.kind ] - order[ b.kind ] || a.word.localeCompare( b.word ) );
	}

	const sugCache = new Map();
	function suggest( word ) {
		if ( ! sugCache.has( word ) ) {
			sugCache.set( word, spell.suggest( word ).slice( 0, 5 ) );
		}
		return sugCache.get( word );
	}

	return {
		checkHtml,
		suggest,
		addWord( w ) {
			site.add( w );
			site.add( w.toLowerCase() );
			spell.add( w );
			cache.clear();
		},
		setSiteWords( list ) {
			setSiteWords( list );
			cache.clear();
		},
	};
}
