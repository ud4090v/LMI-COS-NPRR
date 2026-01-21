sap.ui.define([
	"sap/ui/core/Control", "./library"
], function (Control, library) {
	"use strict";
	return Control.extend("lmco.ces.core.newPRR", {
		constructor: function (mSettings) {
			var _self = this;

			this._plants = mSettings.sites;

			this._goBtn = new sap.m.Button({
				text: 'Create PRR',
				visible: false,
				press: function (oEvent) {
					_self.__completePopup(oEvent);
				}
			});

			this._dcmaName = '';
			if (!!this._plants) {
				this._pLabel = this._plants.text || '{label}';
				this._pValue = this._plants.key || '{key}';
				this._dcmaName = (!!this._plants.dcma) ? this._plants.dcma.replace(/[\{\}']+/g, '') : '';
				this._dcmaFld = this._dcmaName.includes('>') ? this._dcmaName.split('>')[1] : this._dcmaName;
				this._plKey = (!!this._plants.key) ? this._plants.key.replace(/[\{\}']+/g, '') : '';
				this._plTitle = (!!this._plants.text) ? this._plants.text.replace(/[\{\}']+/g, '') : '';
				this._plKeyFld = this._plKey.includes('>') ? this._plKey.split('>')[1] : this._plKey;
				this._plTitleFld = this._plTitle.includes('>') ? this._plTitle.split('>')[1] : this._plTitle;
				this._plPath = this._plants.path || '';
				this._pathStr = this._plPath.includes('>') ? this._plPath.split('>')[0] : this._plPath;
			} else {
				this._pLabel = '{label}';
				this._pValue = '{key}';
				this._plPath = '';
				this._dcmaName = '';
				this._dcmaFld = this._dcmaName;
				this._plKey = '';
				this._plTitle = '';
				this._plKeyFld = this._plKey;
				this._plTitleFld = this._plTitle;
				this._pathStr = this._plPath;
			}

			this._mNav = [];
			this._prevPage = 0;
			this._selectPlant = mSettings.selectPlant;
			this._allowService = mSettings.allowServices;
			this._plant = mSettings.plant;
			this._cTable = new sap.m.Table();
			this._cList = new sap.m.List();
			this._cList.bindAggregation("items", {
				path: this._plPath,
				template: new sap.m.DisplayListItem({
					label: this._pLabel,
					value: this._pValue,
					type: "Navigation",
					press: function (oEvent) {
						_self.handlePlantSelect(oEvent);
					}
				})
			});
			this._cList.setModel(this._mdl);

			this._res = new sap.ui.model.json.JSONModel({
				Plant: '',
				PlantName: '',
				DCMA_Cert: false,
				Foreign: false,
				bMaterial: false,
				under250: false,
				lmuse: false,
				hwdeliverable: false,
				cartNameSuffix: '',
				dropShip: false,
				Bukrs: '',
				Butxt: '',
				Street: '',
				PostlCod1: '',
				City1: '',
				Floor: '',
				RoomNo: '',
				HouseNo: '',
				Location: '',
				POBox: '',
				PostCode: '',
				TelNumbr: '',
				Building: '',
				Region: '',
				Country: '',
				shipStreet: "",
				shipStreet2: "",
				shipPostlCod1: "",
				shipCity: "",
				shipRegion: "",
				shipCountry: ""
			});

			this._wizard = new sap.m.NavContainer({
				width: "100%",
				height: "100%",
				pages: [
					// Page 0 - Is It Foreign
					// new sap.m.Page({
					// 	id: '_isForeign',
					// 	showHeader: true,
					// 	title: 'Foreign procurement?',
					// 	showNavButton: false,
					// 	content: [
					// 		new sap.m.VBox({
					// 			height: "85%",
					// 			items: [
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					height: "100%",
					// 					items: [
					// 						new sap.m.Text({
					// 							width: "80%",
					// 							textAlign: "Center",
					// 							text: 'Is this a foreign procurement request?'
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				}),
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					items: [
					// 						new sap.m.Button({
					// 							text: "Yes",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/Foreign', true);
					// 								_self.dropCrumb('_isForeign');
					// 								_self.___navToPageTag('__cSel');
					// 								// _self.__completePopup(oEvent);
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin"),
					// 						new sap.m.Button({
					// 							text: "No",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self.dropCrumb('_isForeign');
					// 								_self._res.setProperty('/Foreign', false);
					// 								_self.___navToPageTag('__cSel');
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				})
					// 			]
					// 		})
					// 	]
					// }),

					//  Page 1 - Select Plant
					new sap.m.Page({
						id: '__cSel',
						showHeader: true,
						showNavButton: true,
						navButtonPress: function (oEvent) { _self.___navToPage(_self.pickCrumb()); },
						title: 'Select Production Plant',
						content: [this._cList]
					}),

					// Page 2 - Is Hardware Purchased
					// new sap.m.Page({
					// 	id: '_HWPurchased',
					// 	showHeader: true,
					// 	title: 'Is Hardware Purchased',
					// 	showNavButton: true,
					// 	navButtonPress: function (oEvent) { _self.___navToPage(_self.pickCrumb()); },
					// 	content: [
					// 		new sap.m.VBox({
					// 			height: "85%",
					// 			items: [
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					height: "100%",
					// 					items: [
					// 						new sap.m.Text({
					// 							width: "80%",
					// 							textAlign: "Center",
					// 							text: 'Is Hardware Purchased?'
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				}),
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					items: [
					// 						new sap.m.Button({
					// 							text: "Yes",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/bMaterial', true);
					// 								_self.dropCrumb('_HWPurchased');
					// 								_self.___navToPageTag('_cValue');
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin"),
					// 						new sap.m.Button({
					// 							text: "No",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/bMaterial', false);
					// 								_self.dropCrumb('_HWPurchased');
					// 								_self.__confirmPRR();
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				})

					// 			]
					// 		})
					// 	]
					// }),


					// Page 3 - Is total value over 250K
					// new sap.m.Page({
					// 	id: '_cValue',
					// 	showHeader: true,
					// 	title: 'Estimate Total Contract Value',
					// 	showNavButton: true,
					// 	navButtonPress: function (oEvent) { _self.___navToPage(_self.pickCrumb()); },
					// 	content: [
					// 		new sap.m.VBox({
					// 			height: "85%",
					// 			items: [
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					height: "100%",
					// 					items: [
					// 						new sap.m.Text({
					// 							width: "80%",
					// 							textAlign: "Center",
					// 							text: 'Is the TOTAL value of the contract UNDER $250K?'
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				}),
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					items: [
					// 						new sap.m.Button({
					// 							text: "Yes",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/under250', true);
					// 								_self.dropCrumb('_cValue');
					// 								// _self.___navToPageTag('_HWPurchased');
					// 								// _self.___navToPage(3);
					// 								_self.__confirmPRR()															
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin"),
					// 						new sap.m.Button({
					// 							text: "No",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/under250', false);
					// 								_self.dropCrumb('_cValue');
					// 								_self.___navToPageTag('_isConDlv');
					// 								// _self.___navToPage(3);
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				})

					// 			]
					// 		})
					// 	]
					// }),

					// // Page 4 - is Hardware Contract Del
					// new sap.m.Page({
					// 	id: '_isConDlv',
					// 	showHeader: true,
					// 	title: 'Is Hardware Contract Deliverable?',
					// 	showNavButton: true,
					// 	navButtonPress: function (oEvent) { _self.___navToPage(_self.pickCrumb()); },
					// 	content: [

					// 		new sap.m.VBox({
					// 			height: "85%",
					// 			items: [
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					height: "100%",
					// 					items: [
					// 						new sap.m.Text({
					// 							width: "80%",
					// 							textAlign: "Center",
					// 							text: 'Is the hardware contract deliverable?'
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				}),
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					items: [
					// 						new sap.m.Button({
					// 							text: "Yes",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/hwdeliverable', true);
					// 								_self.dropCrumb('_isConDlv');
					// 								// _self.__confirmPRR();													
					// 								_self.___navToPageTag('_isLMUse');
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin"),
					// 						new sap.m.Button({
					// 							text: "No",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/hwdeliverable', false);
					// 								_self.dropCrumb('_isConDlv');
					// 								_self.__confirmPRR();
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				})

					// 			]
					// 		})
					// 	]
					// }),
					// Page 5, HW Intended Purpose
					// new sap.m.Page({
					// 	id: '_isLMUse',
					// 	showHeader: true,
					// 	title: 'Describe Intended Purpose',
					// 	showNavButton: true,
					// 	navButtonPress: function (oEvent) { _self.___navToPage(_self.pickCrumb()); },
					// 	content: [
					// 		new sap.m.VBox({
					// 			height: "85%",
					// 			items: [
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					height: "100%",
					// 					items: [
					// 						new sap.m.Text({
					// 							width: "80%",
					// 							textAlign: "Center",
					// 							text: 'Is the hardware to be used within Lockheed Martin for lab equipment, test equipment or to support mfg assy or test?'
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				}),
					// 				new sap.m.FlexBox({
					// 					renderType: 'Bare',
					// 					alignItems: "Center",
					// 					justifyContent: "Center",
					// 					items: [
					// 						new sap.m.Button({
					// 							text: "Yes",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/lmuse', true);
					// 								_self.dropCrumb('_isLMUse');
					// 								_self.__confirmPRR()
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin"),
					// 						new sap.m.Button({
					// 							text: "No",
					// 							type: "Emphasized",
					// 							press: function (oEvent) {
					// 								_self._res.setProperty('/lmuse', false);
					// 								_self.dropCrumb('_isLMUse');
					// 								_self.__confirmPRR();
					// 							}
					// 						}).addStyleClass("sapUiMediumMargin")
					// 					]
					// 				})

					// 			]
					// 		})

					// 	]
					// }),

					// Page 6 - Remainder Details & Confirmtion
					new sap.m.Page({
						id: '_pageConfirm',
						showHeader: true,
						title: 'Confirm Create PRR',
						showNavButton: true,
						navButtonPress: function (oEvent) {
							_self._goBtn.setVisible(false);
							_self.___navToPage(_self.pickCrumb());
						},
						content: [
							new sap.m.FlexBox({
								renderType: 'Bare',
								alignItems: "Start",
								justifyContent: "Start",
								height: "100%",
								items: [
									new sap.ui.layout.form.SimpleForm({
										editable: false,
										layout: "ColumnLayout",
										width: "100%",
										labelSpanXL: 3,
										labelSpanL: 3,
										labelSpanM: 3,
										labelSpanS: 9,
										adjustLabelSpan: false,
										emptySpanXL: 4,
										emptySpanL: 4,
										emptySpanM: 4,
										emptySpanS: 0,
										columnsXL: 1,
										columnsL: 1,
										columnsM: 1,
										singleContainerFullSize: false,
										content: [
											new sap.m.Label({
												text: 'Request Title',
												required: true
											}),
											new sap.m.Input({
												type: 'Text',
												maxLength: 25,
												value: "{/cartNameSuffix}",
												width: '100%'
											}),
											// new sap.m.Label({
											// 	text: 'Delivery Address',
											// 	required: true
											// }),
											// new sap.m.Select({
											// 	width: '100%',
											// 	forceSelection: false,
											// 	change: function (oEvent) {
											// 		let _s = oEvent.oSource.getSelectedKey();
											// 		let _p = _self._res.getProperty('/');

											// 		if (_s === '1') {
											// 			_self._res.setProperty('/dropShip', true);
											// 			_self._res.setProperty('/shipStreet', '');
											// 			_self._res.setProperty('/shipStreet2', '');
											// 			_self._res.setProperty('/shipPOBox', '');
											// 			_self._res.setProperty('/shipHouseNo', '');
											// 			_self._res.setProperty('/shipBuilding', '');
											// 			_self._res.setProperty('/shipFloor', '');
											// 			_self._res.setProperty('/shipRoomNo', '');
											// 			_self._res.setProperty('/shipTelNumbr', '');
											// 			_self._res.setProperty('/shipPostalCode1', '');
											// 			_self._res.setProperty('/shipRegion', '');
											// 			_self._res.setProperty('/shipCity', '');
											// 			_self._res.setProperty('/shipCountry', 'US');
											// 		} else if (_s === '0') {
											// 			_self._res.setProperty('/dropShip', false);
											// 			_self._res.setProperty('/shipStreet', _p.Street);
											// 			_self._res.setProperty('/shipStreet2', _p.Location);
											// 			_self._res.setProperty('/shipPOBox', _p.POBox);
											// 			_self._res.setProperty('/shipHouseNo', _p.HouseNo);
											// 			_self._res.setProperty('/shipBuilding', _p.Building);
											// 			_self._res.setProperty('/shipFloor', _p.Floor);
											// 			_self._res.setProperty('/shipRoomNo', _p.RoomNo);
											// 			_self._res.setProperty('/shipTelNumbr', _p.TelNumbr);
											// 			_self._res.setProperty('/shipPostalCode1', _p.PostCode);
											// 			_self._res.setProperty('/shipRegion', _p.Region);
											// 			_self._res.setProperty('/shipCity', _p.City1);
											// 			_self._res.setProperty('/shipCountry', _p.Country);
											// 		}

											// 		_self._res.refresh(true);

											// 	},
											// 	items: [
											// 		new sap.ui.core.Item({
											// 			key: '0',
											// 			text: {
											// 				path: '/',
											// 				formatter: function (d) {
											// 					if (!d) return '';
											// 					return (d.Plant + ' ' + d.Street + ' ' + d.City1 + ',' + d.Region + ' ' + d.PostCode);
											// 				}
											// 			}
											// 		}),
											// 		new sap.ui.core.Item({
											// 			key: '1',
											// 			text: 'Drop Ship'
											// 		})
											// 	]
											// }),
											new sap.m.Label({
												width: '100%',
												text: 'Street',
												required: true,
												visible: "{/dropShip}"
											}),
											new sap.m.Input({
												type: 'Text',
												maxLength: 10,
												width: '100%',
												placeholder:"House No",
												value: "{/shipHouseNo}",
												visible: "{/dropShip}"
											}),
											new sap.m.Input({
												type: 'Text',
												maxLength: 60,
												width: '100%',
												placeholder:"Street",
												value: "{/shipStreet}",
												visible: "{/dropShip}"
											}),
											new sap.m.Label({
												text: 'City',
												width: '100%',												
												required: true,
												visible: "{/dropShip}"
											}),
											new sap.m.Input({
												type: 'Text',
												maxLength: 40,
												placeholder:"City",
												value: "{/shipCity}",
												width: '100%',
												visible: "{/dropShip}"
											}),
											new sap.m.Label({
												text: 'State',
												width: '100%',
												required: true,
												visible: "{/dropShip}"
											}),
											new sap.m.Input({
												type: 'Text',
												maxLength: 3,
												placeholder:"State",
												width: '100%',
												value: "{/shipRegion}",
												visible: "{/dropShip}"
											}),
											new sap.m.Label({
												text: 'Zip',
												required: true,
												width: '100%',
												visible: "{/dropShip}"
											}),
											new sap.m.Input({
												type: 'Text',
												maxLength: 10,
												width: '100%',
												placeholder:"Zip",
												value: "{/shipPostalCode1}",
												visible: "{/dropShip}"
											}),
										]
									}).addStyleClass("sapUiTinyMargin")
								]
							}),
						]
					}),

					// Page 6 - Remainder Details & Confirmtion
					new sap.m.Page({
						id: '_pageReject',
						showHeader: true,
						title: 'Not Supported',
						showNavButton: true,
						navButtonPress: function (oEvent) {
							_self._goBtn.setVisible(false);
							_self.___navToPage(_self.pickCrumb());
						},
						content: [
							new sap.m.FlexBox({
								renderType: 'Bare',
								alignItems: "Start",
								justifyContent: "Start",
								height: "100%",
								items: [
									new sap.m.FlexBox({
										renderType: 'Bare',
										alignItems: "Center",
										justifyContent: "Center",
										height: "100%",
										items: [
											new sap.m.Text({
												width: "80%",
												textAlign: "Center",
												text: 'All other plants requesting to make a purchase can follow their command media and/or go directly in P2P.'
											}).addStyleClass("sapUiMediumMargin")
										]
									})
								]
							}),
						]
					})


				]
			})


			this._popover = new sap.m.Dialog({
				showHeader: true,
				title: "Create New PRR",
				resizable: true,
				draggable: true,
				contentWidth: "auto",
				contentHeight: "35vw",
				// placement: "PreferredLeftOrFlip",
				content: [
					this._wizard
				],
				beginButton: this._goBtn,
				endButton: new sap.m.Button({
					text: 'Cancel',
					press: function (oEvent) {
						_self._popover.close();
						_self._popover.destroy();
					}
				})
			}),

				this._popover.setModel(this._res);




			Control.apply(this, arguments);


		},
		metadata: {

			library: "lmco.ces.ui",
			defaultAggregation: "_content",
			properties: {
				selectPlant: { type: 'boolean', defaultValue: true },
				allowServices: { type: 'boolean', defaultValue: true },
				plant: { type: 'string', defaultValue: '' },
				sites: { type: 'object', defaultValue: null }
			},

			aggregations: {
				_content: { type: "sap.m.Dialog", multiple: false, visibility: "hidden" }
			},
			events: {
				completed: {
					parameters: {
						answers: { type: "object" }
					}
				},
			}
		},

		init: function () {

			this.setAggregation("_content", this._popover);
			this._selectPlant = this.getSelectPlant();
			this._allowService = this.getAllowServices();
			if (!this._selectPlant) {
				this.___navToPage(this._allowService ? 2 : 3)
			}
			// this._plants = this.getProperty('sites');
			// if(!!this._plants){
			// 	let _dcma = this._plants.dcma || '';
			// 	this._dcmaName = _dcma.replace(/[\{\}']+/g,'');
			// } else {
			// 	this._dcmaName = '';
			// }

			// if(this._selectPlant && !!this._plants){
			// 	this._cList.bindAggregation("items", {				
			// 		path: this._plants.path,
			// 		template: new sap.m.DisplayListItem({
			// 			label: this._plants.text,
			// 			value: this._plants.key,
			// 			type: "Navigation",
			// 			press: function(oEvent) {
			// 				this.handlePlantSelect(oEvent);
			// 			}
			// 		})
			// 	   });	

			// }
			// this._popover.setBusy(true);


		},

		handlePlantSelect: function (oEvent) {
			let _self = this;
			let _obj = oEvent.oSource.getBindingContext(this._pathStr).getObject();
			let _plant = _obj[_self._plKeyFld],
				_pname = _obj[_self._plTitleFld],
				_dcma = _obj[_self._dcmaFld];
			let _mProp = _self._res.getProperty('/'),
				_mKeys = Object.keys(_mProp);

			if(!_plant){
				_self.dropCrumb('__cSel');
				_self.__rejectPRR();	
			} else {
				Object.keys(_obj).forEach((kk) => {
					// let _pp = _mKeys.find((i) => {return i.toLowerCase()===kk.toLowerCase()});
					// if(!!_pp) 
					// _self._res.setProperty('/'+_pp, _obj[_pp]);
					_self._res.setProperty('/' + kk, _obj[kk]);
				})
	
				_self._res.setProperty('/Plant', _plant);
				_self._res.setProperty('/PlantName', _pname);
				_self._res.setProperty('/DCMA_Cert', _dcma);
				_self._res.setProperty('/dropShip', false);
	
				_self._res.refresh(true);
	
				_self.dropCrumb('__cSel');
				_self.__confirmPRR();
				// if (_dcma) {
				// 	_self.___navToPage(this._allowService ? 2 : 3);
				// } else {
				// 	_self.__confirmPRR();
				// }
	
			}


		},

		__onDeliveryChange: function (oEvent) {

		},

		getPageId: function (obj) {
			let _o = obj || this;
			if (_o instanceof sap.m.Page) {
				return _o.getId();
			} else {
				let _p = _o.getParent();
				return (!!_p) ? this.getPageId(_p) : _o.getId();
			}
		},

		setSelectPlant: function (a) {
			this.setProperty('selectPlant', a, true);
			this._selectPlant = a;
			if (!a) this.___navToPage(this._allowService ? 2 : 3);
			// if(!a) this._wizard.getPages()[3];
		},

		setAllowServices: function (a) {
			this.setProperty('allowServices', a, true);
			this._allowService = a;
			if (!this._selectPlant) this.___navToPage(a ? 2 : 3);
			// if(!a) this._wizard.getPages()[3];
		},

		setPlant: function (a) {
			this.setProperty('plant', a, true);
			this._plant = a;
		},

		dropCrumb: function (c) {
			let _id = c;
			// this.getPageId();
			let _idx = this._wizard.getPages().findIndex((p) => { return p.getId() === _id }) || 0;
			this._mNav.push(_idx);
		},

		pickCrumb: function () {
			return (this._mNav.length > 0) ? this._mNav.pop() : 0;
		},


		// setSites: function(a){
		// 	this.setProperty('sites', a, true);

		// 	this._plants = a;
		// 	if(!!this._plants){
		// 		this._dcmaName = (!!this._plants.dcma)?this._plants.dcma.replace(/[\{\}']+/g,''):'';
		// 		this._dcmaFld = this._dcmaName.includes('>')?this._dcmaName.split('>')[1] : this._dcmaName;
		// 		this._plKey = (!!this._plants.key)?this._plants.key.replace(/[\{\}']+/g,''):'';
		// 		this._plTitle = (!!this._plants.text)?this._plants.text.replace(/[\{\}']+/g,''):'';
		// 		this._plKeyFld = this._plKey.includes('>')?this._plKey.split('>')[1] : this._plKey;
		// 		this._plTitleFld = this._plTitle.includes('>')?this._plTitle.split('>')[1] : this._plTitle;

		// 	} else {
		// 		this._dcmaName = '';
		// 		this._dcmaFld = '';
		// 		this._plKey = '';
		// 		this._plTitle = '';
		// 		this._plKeyFld = '';
		// 		this._plTitleFld = '';
		// 	}

		// 	if(this._selectPlant && !!this._plants){
		// 		this._cList.bindAggregation("items", {				
		// 			path: this._plants.path,
		// 			template: new sap.m.DisplayListItem({
		// 				label: this._plants.text,
		// 				value: this._plants.key,
		// 				type: "Navigation",
		// 				press: function(oEvent) {
		// 					this.handlePlantSelect(oEvent);
		// 				}
		// 			})
		// 		   });	

		// 	}


		// },

		__confirmPRR: function () {
			let _idx = this._wizard.getPages().findIndex((p) => { return p.getId() === '_pageConfirm' }) || 0;
			this._goBtn.setVisible(true);
			this.___navToPage(_idx)
		},

		__rejectPRR: function () {
			let _idx = this._wizard.getPages().findIndex((p) => { return p.getId() === '_pageReject' }) || 0;
			this._goBtn.setVisible(false);
			this.___navToPage(_idx)
		},

		__completePopup: function (oEvent) {
			this._popover.close();
			this._popover.destroy();
			this.fireCompleted({
				answers: this._res.getProperty('/')
			})

		},


		open: function () {
			this._popover.open();
		},

		___navToPage: function (iPage) {
			var navCon = this._popover.getContent()[0];
			if (iPage > navCon.getPages().length - 1) {
				return false;
			}
			let _page = navCon.getPages()[iPage];
			navCon.to(_page);
		},

		___navToPageTag: function (cTag) {
			let _idx = this._wizard.getPages().findIndex((p) => { return p.getId() === cTag }) || -1;
			return (_idx > 0) ? this.___navToPage(_idx) : false;
		},


		renderer: function (oRm, oControl) {
			oRm.openStart("div", oControl);
			// oRm.class("ulaOperationFilter");
			oRm.openEnd();
			oRm.renderControl(oControl.getAggregation("_content"));
			oRm.close("div");
		}
	});
});