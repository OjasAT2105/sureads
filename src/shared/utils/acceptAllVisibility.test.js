import { isAcceptAllVisible, filterButtonOrder } from './acceptAllVisibility';

describe( 'isAcceptAllVisible', () => {
	it.each( [
		[ true, true ],
		[ 1, true ],
		[ '1', true ],
	] )(
		'returns true for truthy boolean-ish input %p',
		( value, expected ) => {
			expect( isAcceptAllVisible( { accept_all_enabled: value } ) ).toBe(
				expected
			);
		}
	);

	it.each( [
		[ false ],
		[ 0 ],
		[ '0' ],
		[ '' ],
		[ 'false' ],
		[ null ],
		[ undefined ],
	] )( 'returns false for falsy-or-untrusted input %p', ( value ) => {
		expect( isAcceptAllVisible( { accept_all_enabled: value } ) ).toBe(
			false
		);
	} );

	it( 'returns false when settings are missing', () => {
		expect( isAcceptAllVisible( undefined ) ).toBe( false );
		expect( isAcceptAllVisible( null ) ).toBe( false );
		expect( isAcceptAllVisible( {} ) ).toBe( false );
	} );
} );

describe( 'filterButtonOrder', () => {
	it( 'splits comma strings and preserves order when enabled', () => {
		const out = filterButtonOrder(
			'accept_all,accept,preferences,decline',
			{ acceptAllEnabled: true }
		);
		expect( out ).toEqual( [
			'accept_all',
			'accept',
			'preferences',
			'decline',
		] );
	} );

	it( 'strips accept_all when disabled', () => {
		const out = filterButtonOrder(
			'accept_all,accept,preferences,decline',
			{ acceptAllEnabled: false }
		);
		expect( out ).toEqual( [ 'accept', 'preferences', 'decline' ] );
	} );

	it( 'accepts array input', () => {
		const out = filterButtonOrder( [ 'accept_all', 'decline' ], {
			acceptAllEnabled: false,
		} );
		expect( out ).toEqual( [ 'decline' ] );
	} );

	it( 'returns a fresh array for arrays (no mutation)', () => {
		const input = [ 'accept_all', 'decline' ];
		const out = filterButtonOrder( input, { acceptAllEnabled: true } );
		expect( out ).not.toBe( input );
		expect( input ).toEqual( [ 'accept_all', 'decline' ] );
	} );

	it( 'handles empty / missing inputs', () => {
		expect( filterButtonOrder( '', { acceptAllEnabled: true } ) ).toEqual(
			[]
		);
		expect(
			filterButtonOrder( null, { acceptAllEnabled: false } )
		).toEqual( [] );
		expect(
			filterButtonOrder( undefined, { acceptAllEnabled: true } )
		).toEqual( [] );
	} );

	it( 'trims whitespace around entries', () => {
		const out = filterButtonOrder(
			' accept_all , accept , preferences , decline ',
			{ acceptAllEnabled: false }
		);
		expect( out ).toEqual( [ 'accept', 'preferences', 'decline' ] );
	} );
} );
