/*!
 * ${copyright}
 */

/**
 * Initialization Code and shared classes of library lmco.ces.core.
 */

Date.prototype.YYYYMMDD = function(){
	return this.getFullYear()+String(this.getMonth()+1).padStart(2,'0')+String(this.getDate()).padStart(2,'0')
}

String.prototype.tokenize = function(sfilter){

	let filters = sfilter || ['a','the','this', 'is','was','be','what','which','there','where','that','and','or','when','then','than'];

	let _tkn =  [... new Set(this.toLowerCase().split(/\W+/).filter(function(token) {
		return token.length > 1 && filters.indexOf(token) == -1;
	  }))].join(';')

	return _tkn;
}

String.prototype.tokenArr = function(sfilter){

	let filters = sfilter || ['a','the','this', 'is','was','be','what','which','there','where','that','and','or','when','then','than'];

	let _tkn =  [... new Set(this.toLowerCase().split(/\W+/).filter(function(token) {
		return token.length > 1 && filters.indexOf(token) == -1;
	  }))]

	return _tkn;
}

async function genSHA256Hash(sVal){
	const encoder = new TextEncoder();
	const data = encoder.encode(sVal);
	hashBuffer = await crypto.subtle.digest('SHA-256', data)
	let hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map(b=>b.toString(16).padStart(2,'0')).join('');
}

String.prototype.generateSHA256Hash = function(){
	const encoder = new TextEncoder();
	const data = encoder.encode(this);
	crypto.subtle.digest('SHA-256', data)
	.then(function(hashBuffer){
		let hashArray = Array.from(new Uint8Array(hashBuffer));
		return hashArray.map(b=>b.toString(16).padStart(2,'0')).join('');
	})

}

sap.ui.define([
	"sap/ui/core/library"
], function () {
	"use strict";

	// delegate further initialization of this library to the Core
	// Hint: sap.ui.getCore() must still be used to support preload with sync bootstrap!
	sap.ui.getCore().initLibrary({
		name: "lmco.ces.core",
		version: "${version}",
		dependencies: [ // keep in sync with the ui5.yaml and .library files
			"sap.ui.core"
		],
		types: [
			"lmco.ces.core.YesNo"
		],
		interfaces: [],
		controls: [
			"lmco.ces.core.Example",
			"lmco.ces.core.newPRR",
			"lmco.ces.core.XLSUpload",
			"lmco.ces.core.EWPSearch",
			"lmco.ces.core.Tooltip"
		],
		elements: [],
		noLibraryCSS: false // if no CSS is provided, you can disable the library.css load here
	});

	/**
	 * Some description about <code>core</code>
	 *
	 * @namespace
	 * @name lmco.ces.core
	 * @author Breslavets, Sergey
	 * @version ${version}
	 * @public
	 */
	var thisLib = lmco.ces.core;

	/**
	 * Semantic Colors of the <code>lmco.ces.core.Example</code>.
	 *
	 * @enum {string}
	 * @public
	 */
	thisLib.YesNo = {
		Yes : true,
		No : false
	};

	return thisLib;

});
