// Block editor (Gutenberg) connection: read, fix and show words inside blocks.
import { replaceInHtml, splitHtml, wordRegex, maskedRanges } from './core.js';

// Blocks whose text is code or raw HTML: never checked or changed.
const SKIP_BLOCKS = new Set( [ 'core/code', 'core/html', 'core/shortcode', 'core/freeform' ] );
const TEXT_SOURCES = new Set( [ 'html', 'rich-text', 'text' ] );

export function isBlockEditor() {
	const wp = window.wp;
	return !! (
		wp && wp.data && wp.blocks &&
		document.body.classList.contains( 'block-editor-page' ) &&
		wp.data.select( 'core/block-editor' )
	);
}

const toHtml = ( v ) => {
	if ( typeof v === 'string' ) {
		return v;
	}
	if ( v && typeof v.toHTMLString === 'function' ) {
		return v.toHTMLString();
	}
	return null;
};

// Give the new HTML back in the same form the block stored it in.
const fromHtml = ( orig, html ) => {
	if ( typeof orig !== 'string' && orig && orig.constructor && typeof orig.constructor.fromHTMLString === 'function' ) {
		return orig.constructor.fromHTMLString( html );
	}
	return html;
};

export function blockAdapter() {
	const wp = window.wp;
	const sel = () => wp.data.select( 'core/block-editor' );
	const editorSel = () => wp.data.select( 'core/editor' );
	const dispatch = ( store ) => wp.data.dispatch( store );

	function allBlocks( list = sel().getBlocks(), out = [] ) {
		for ( const b of list ) {
			out.push( b );
			if ( b.innerBlocks && b.innerBlocks.length ) {
				allBlocks( b.innerBlocks, out );
			}
		}
		return out;
	}

	/**
	 * Every editable piece of text in a block: { get(), set(html) }.
	 * Covers rich-text attributes (paragraphs, headings, lists, quotes, captions…)
	 * and the "content" fields inside table cells.
	 */
	function textFields( block ) {
		if ( SKIP_BLOCKS.has( block.name ) ) {
			return [];
		}
		const type = wp.blocks.getBlockType( block.name );
		const schema = ( type && type.attributes ) || {};
		const fields = [];
		for ( const [ key, def ] of Object.entries( schema ) ) {
			const val = block.attributes[ key ];
			if ( val == null ) {
				continue;
			}
			if ( TEXT_SOURCES.has( def.source ) && toHtml( val ) !== null ) {
				fields.push( {
					get: () => toHtml( val ),
					set: ( html ) => dispatch( 'core/block-editor' ).updateBlockAttributes( block.clientId, { [ key ]: fromHtml( val, html ) } ),
				} );
			} else if ( def.source === 'query' && Array.isArray( val ) ) {
				// Table sections: rows → cells → content.
				const has = JSON.stringify( val ).length > 2;
				if ( ! has ) {
					continue;
				}
				fields.push( {
					get: () => collectQuery( val ).join( ' ' ),
					set: null,
					query: { key, val },
				} );
			}
		}
		return fields;
	}

	function collectQuery( v, out = [] ) {
		if ( Array.isArray( v ) ) {
			v.forEach( ( x ) => collectQuery( x, out ) );
		} else if ( v && typeof v === 'object' && toHtml( v ) === null ) {
			for ( const [ k, x ] of Object.entries( v ) ) {
				if ( k === 'content' && toHtml( x ) !== null ) {
					out.push( toHtml( x ) );
				} else {
					collectQuery( x, out );
				}
			}
		}
		return out;
	}

	function replaceQuery( v, word, to ) {
		if ( Array.isArray( v ) ) {
			return v.map( ( x ) => replaceQuery( x, word, to ) );
		}
		if ( v && typeof v === 'object' && toHtml( v ) === null ) {
			const copy = {};
			for ( const [ k, x ] of Object.entries( v ) ) {
				copy[ k ] = k === 'content' && toHtml( x ) !== null ? fromHtml( x, replaceInHtml( toHtml( x ), word, to ) ) : replaceQuery( x, word, to );
			}
			return copy;
		}
		return v;
	}

	const title = () => editorSel().getEditedPostAttribute( 'title' ) || '';

	return {
		getHtml() {
			const parts = [ '<p>' + title().replace( /</g, '&lt;' ) + '</p>' ];
			for ( const b of allBlocks() ) {
				for ( const f of textFields( b ) ) {
					parts.push( '<p>' + f.get() + '</p>' );
				}
			}
			return parts.join( '' );
		},

		fix( word, to ) {
			const t = title();
			const nt = replaceInHtml( t, word, to );
			if ( nt !== t ) {
				dispatch( 'core/editor' ).editPost( { title: nt } );
			}
			for ( const b of allBlocks() ) {
				for ( const f of textFields( b ) ) {
					if ( f.query ) {
						const before = JSON.stringify( collectQuery( f.query.val ) );
						const next = replaceQuery( f.query.val, word, to );
						if ( JSON.stringify( collectQuery( next ) ) !== before ) {
							dispatch( 'core/block-editor' ).updateBlockAttributes( b.clientId, { [ f.query.key ]: next } );
						}
						continue;
					}
					const html = f.get();
					const nh = replaceInHtml( html, word, to );
					if ( nh !== html ) {
						f.set( nh );
					}
				}
			}
		},

		/** Select the n-th block that contains the word. Returns false if there is none. */
		show( word, n ) {
			let i = 0;
			for ( const b of allBlocks() ) {
				const text = textFields( b ).map( ( f ) => f.get() ).join( ' ' );
				let count = 0;
				for ( const p of splitHtml( text ) ) {
					if ( p.skip ) {
						continue;
					}
					const ranges = maskedRanges( p.raw );
					const re = wordRegex( word );
					let m;
					while ( ( m = re.exec( p.raw ) ) ) {
						if ( ! ranges.some( ( r ) => m.index >= r[0] && m.index < r[1] ) ) {
							count++;
						}
					}
				}
				if ( count && i++ === n ) {
					dispatch( 'core/block-editor' ).selectBlock( b.clientId );
					const find = ( doc ) => doc && doc.querySelector( `[data-block="${ b.clientId }"]` );
					const frame = document.querySelector( 'iframe[name="editor-canvas"]' );
					const node = find( document ) || find( frame && frame.contentDocument );
					if ( node && node.scrollIntoView ) {
						node.scrollIntoView( { block: 'center' } );
					}
					return true;
				}
			}
			return false;
		},
	};
}
