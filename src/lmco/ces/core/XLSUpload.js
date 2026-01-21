sap.ui.define([
	"sap/ui/core/Control", "./library", "sap/ui/model/json/JSONModel", "./js/xlsx.full.min"
], function (Control, library, JSON, xx) {
	"use strict";
	return Control.extend("lmco.ces.core.XLSUpload", {
		constructor: function (mSettings) {
			var _self = this;
			this.workbook = null;
			this.excelData = null;
			this._mNav = [];

			this._headerRow = mSettings.headersRow || 0;
			this._confirmHeaders = mSettings.confirmHeaderRow || false;
			this._confirmMapping = mSettings.confirmMapping || false;
			this._importTabName =  mSettings.importTab  || '';


			this._cTable = new sap.m.Table();
			this._tabs = new sap.m.Select({
				change: function (oEvent) {
					// _self.__reloadTestReqFilterValues(oEvent);
				},
				// items: {
				// 	path: '_src>/LOV/phase',
				// 	template: new sap.ui.core.ListItem({
				// 		key: "{_src>ID}",
				// 		text: "{_src>NAME}"
				// 	})
				// }
			});

			this._fu = new sap.ui.unified.FileUploader({
				sameFilenameAllowed: true,
				iconOnly: false,
				buttonOnly: true,
				buttonText: 'Import',
				fileType: "XLSX,xlsx",
				icon: "sap-icon://upload",
				iconFirst: true,
				style: "Emphasized",
				change: function (oEvent) {
					_self.___doUpload(oEvent.getParameter("files") && oEvent.getParameter("files")[0]);
				}
			})
			this._mdl = new sap.ui.model.json.JSONModel();

			this._popover = new sap.m.Dialog({
				showHeader: true,
				title: "Import from Excel",
				resizable: false,
				draggable: true,
				contentWidth: "50rem",
				contentHeight: "100%",
				// placement: "PreferredLeftOrFlip",
				content: [
					new sap.m.NavContainer({
						width: "100%",
						height: "100%",
						pages: [
							new sap.m.Page({
								showHeader: true,
								title: 'Select Workbook tab to Import',
								content: []
							}),
							new sap.m.Page({
								showHeader: true,
								showNavButton: true,
								title:'Map Data Source',
								navButtonPress: function (oEvent) { _self.___backToMultiList(oEvent); },
								content: []
							})
						]
					})
				],
				beginButton: new sap.m.Button({ 
					text: 'Ok',
					type: 'Accept',
					visible: false,
					press: function(oEvent) {						
						var _map = _self._cTable.getModel('_columns').oData;
						_self.fireDataReceived({
							Data: _self.excelData,
							Map: _map
						});
						_self._popover.close();
					}
				}),
				endButton: new sap.m.Button({ 
					text: 'Close',
					type: 'Reject',
					press: function(oEvent) {
						_self._popover.close();
					} 
				})
			})

			Control.apply(this, arguments);


		},
		metadata: {

			library: "lmco.ces.ui",
			defaultAggregation: "_content",
			properties: {
				headersRow: { type: "int", defaultValue: 0 },
				confirmHeaderRow: { type: "boolean", defaultValue: false },
				confirmMapping: { type: "boolean", defaultValue: false },
				importTab: { type: "string", defaultValue: '' }
			},
			aggregations: {
				_content: { type: "sap.ui.unified.FileUploader", multiple: false, visibility: "hidden" }
			},
			events: {
				dataReceived: {
					parameters: {
						Data: { type: "Object" },
						Map: { type: "Object" }
					}
				}
			}

		},

		init: function () {

			this.setAggregation("_content", this._fu);

			this._headerRow = this.getHeadersRow();
			this._confirmHeaders = this.getConfirmHeaderRow();
			this._confirmMapping = this.getConfirmMapping();
			this._importTabName =  this.getImportTab();


		},

		setHeadersRow: function (a) {
			this.setProperty('headersRow', a, true);
			this._headersRow = a;
		},

		setConfirmHeaderRow: function (a) {
			this.setProperty('confirmHeaderRow', a, true);
			this._confirmHeaders = a;
		},

		setConfirmMapping: function (a) {
			this.setProperty('confirmMapping', a, true);
			this._confirmMapping = a;
		},

		setImportTab: function (a) {
			this.setProperty('importTab', a, true);
			this._importTabName = a;
		},


		___backToMultiList: function(oEvent){
			var navCon = this._popover.getContent()[0],
				
			_tabPage = navCon.getPages()[0],
			_colPage = navCon.getPages()[1];

			navCon.to(_tabPage);

		},

		mapImport: function (oMap) {
			var navCon = this._popover.getContent()[0],
				_tabPage = navCon.getPages()[0],
				_colPage = navCon.getPages()[1];

			var _map = new JSON({});

			var _cc = [];

			this.excelData.forEach((_row) => {
				let _a = Object.keys(_row);
				_cc.push(..._a);
				_cc=[...new Set(_cc)];
			})

			var _selMdl = new JSON(_cc.map( (e) => { return {'key':e, 'text':e}} ));

			_map.setData(oMap);

			this._cTable = new sap.m.Table({
				columns: [
					new sap.m.Column({ header: [new sap.m.Text({ text: 'Data Field' })], width: '40%' }),
					new sap.m.Column({ width: '48px' }),
					new sap.m.Column({ header: [new sap.m.Text({ text: 'Excel Column' })] })
				]
			})

			this._cTable.setModel(_map, '_columns');
			this._cTable.setModel(_selMdl, '_src');
			_map.refresh(true);

			this._cTable.bindAggregation("items", {
				path: '_columns>/',
				template: new sap.m.ColumnListItem({
					cells: [
						new sap.m.Label({ text: "{_columns>trgName}" }),
						new sap.ui.core.Icon({src: "sap-icon://close-command-field"}),
						new sap.m.ComboBox({
							width: "100%",
							// id:"Phase",
							selectedKey: "{_columns>src}",
							items: {
								path: '_src>/',
								template: new sap.ui.core.ListItem({
									key: "{_src>key}",
									text: "{_src>text}"
								})
							}
						})
					]
				})
			});

			_colPage.removeAllContent();
			_colPage.addContent(this._cTable);

			this._popover.getBeginButton().setVisible(true);

			navCon.to(_colPage);

			this.open();
		},

		close: function(){
			if(this._popover.isActive()) this._popover.close();
		},

		open: function(){
			if(!this._popover.isActive()) this._popover.open();
		},

		___doUpload: function (file) {
			var that = this;
			// var excelData = {};
			var navCon = this._popover.getContent()[0],
				_tabPage = navCon.getPages()[0],
				_colPage = navCon.getPages()[1];

			if (file && window.FileReader) {
				var reader = new FileReader();
				reader.onload = function (e) {
					var data = e.target.result;
					that.workbook = XLSX.read(data, {
						type: 'binary'
					});
					
					var _sheet = null;

					if(!!that.getImportTab()) {
						var _sheet = that.workbook.SheetNames.find((el) => {
							return  that.getImportTab()===el;
						});  							
					}

					if(!!_sheet) {

						if(!!that.getConfirmHeaderRow()){
							that.__confirmHeaderRow(that.workbook.Sheets[_sheet])
							.done(function(oStart){
								that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:oStart});
								that.fireDataReceived({
									Data: that.excelData
								});
		
							})
							.fail(function(oErr){
	
							})

						} else {
							that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:that.getHeadersRow()});
							that.fireDataReceived({
								Data: that.excelData
							});
						}


					} else {
						if (that.workbook.SheetNames.length > 1) {
							var _sheets = that.workbook.SheetNames.map((el) => { return { id: el, text: el } });
							var _cList = new sap.m.List({
								items: {
									path: '_sheets>/',
									template: new sap.m.StandardListItem({
										type: 'Active',
										title: "{_sheets>id}",
										press: function (oEvent) {
											_sheet = oEvent.getSource().getTitle();
											// _self.dropCrumb('__selWorkbook');
											that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:that.getHeadersRow()});
											that.fireDataReceived({
												Data: that.excelData
											});
	
											if(!!that.getConfirmHeaderRow()){
												that.__confirmHeaderRow(that.workbook.Sheets[_sheet])
												.done(function(oStart){
													that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:oStart});
													that.fireDataReceived({
														Data: that.excelData
													});
							
												})
												.fail(function(oErr){
						
												})
					
											} else {
												that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:that.getHeadersRow()});
												that.fireDataReceived({
													Data: that.excelData
												});
											}
						
	
											// that.__confirmHeaderRow(that.workbook.Sheets[_sheet])
											// .done(function(oStart){
											// 	that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:oStart});
											// 	that.fireDataReceived({
											// 		Data: that.excelData
											// 	});
						
											// })
											// .fail(function(oErr){
					
											// })
					
										}
								})
								}
							});
	
							_cList.setModel(new JSON(_sheets), '_sheets');
	
							_tabPage.removeAllContent();
							_tabPage.addContent(_cList);
							
							navCon.to( _tabPage );
							that._popover.open();
						} else {
							_colPage.setShowNavButton(false);
							_sheet = that.workbook.SheetNames[0];
	
							if(!!that.getConfirmHeaderRow()){
								that.__confirmHeaderRow(that.workbook.Sheets[_sheet])
								.done(function(oStart){
									that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:oStart});
									that.fireDataReceived({
										Data: that.excelData
									});
			
								})
								.fail(function(oErr){
		
								})
	
							} else {
								that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:that.getHeadersRow()});
								that.fireDataReceived({
									Data: that.excelData
								});
							}
	
							// that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:1});
							// that.fireDataReceived({
							// 	Data: that.excelData
							// });
	
							// that.__confirmHeaderRow(that.workbook.Sheets[_sheet])
							// .done(function(oStart){
							// 	that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:oStart});
							// 	that.fireDataReceived({
							// 		Data: that.excelData
							// 	});
		
							// })
							// .fail(function(oErr){
	
							// })
	
							// let oSubmitDialog = new sap.m.Dialog({
							// 	type: sap.m.DialogType.Message,
							// 	title: "Header Row",
							// 	content: [
							// 		new sap.m.Label({
							// 			text: "Select Header Row"
							// 		}),
							// 		new sap.m.StepInput({
							// 			value: '{range>/start}',
							// 			displayValuePrecision: 0,
							// 			min: '{range>/min}',
							// 			max: '{range>/max}',
							// 			step: 1,
							// 			largerStep: 10				
							// 		})
							// 	],
							// 	beginButton: new sap.m.Button({
							// 		type: "Emphasized",
							// 		text: "Submit",
							// 		enabled: true,
							// 		press: function () {
							// 			that.excelData = XLSX.utils.sheet_to_row_object_array(that.workbook.Sheets[_sheet],{range:1});
							// 			that.fireDataReceived({
							// 				Data: that.excelData
							// 			});
				
							// 		}.bind(this)
							// 	}),
							// 	endButton: new sap.m.Button({
							// 		text: "Cancel",
							// 		press: function () {
							// 			oSubmitDialog.close();
							// 		}.bind(this)
							// 	})
							// });
	
							// oSubmitDialog.setModel(new JSON({
							// 	start: 2,
							// 	min: 1,
							// 	max: _r.e.r+1
							// }), 'range');
	
							// oSubmitDialog.open()
	
						}
	
					}

				};
				reader.onerror = function (ex) {
					console.log(ex);
				};
				reader.readAsBinaryString(file);
			}

		},
		
		__confirmHeaderRow: function(oData){
			let _r = this.__decode_range(oData['!ref']);
			let _promise = $.Deferred();
			var _self = this;
			var _sInput = new sap.m.StepInput({
				value: '{range>/start}',
				displayValuePrecision: 0,
				min: '{range>/min}',
				max: '{range>/max}',
				step: 1,
				largerStep: 10				
			})	

			let oSubmitDialog = new sap.m.Dialog({
				type: sap.m.DialogType.Message,
				title: "Import From Excel",
				content: [
					new sap.m.Label({
						text: "Select Header Row"
					}),
					_sInput
					// new sap.m.StepInput({
					// 	value: '{range>/start}',
					// 	displayValuePrecision: 0,
					// 	min: '{range>/min}',
					// 	max: '{range>/max}',
					// 	step: 1,
					// 	largerStep: 10				
					// })
				],
				beginButton: new sap.m.Button({
					type: "Emphasized",
					text: "Import",
					enabled: true,
					press: function (oEvent) {
						
						oSubmitDialog.close();
						_promise.resolve(_sInput.getValue()-1);

					}.bind(this)
				}),
				endButton: new sap.m.Button({
					text: "Cancel",
					press: function (oEvent) {						
						oSubmitDialog.close();
						_promise.reject();
					}.bind(this)
				})
			});

			oSubmitDialog.setModel(new JSON({
				start: 2,
				min: 1,
				max: _r.e.r+1
			}), 'range');

			oSubmitDialog.open()

			return _promise;

		},

		__decode_range: function(range){
			var o = {
				s: {
					c: 0,
					r: 0
				},
				e: {
					c: 0,
					r: 0
				}
			};
			var idx = 0
			  , i = 0
			  , cc = 0;
			var len = range.length;
			for (idx = 0; i < len; ++i) {
				if ((cc = range.charCodeAt(i) - 64) < 1 || cc > 26)
					break;
				idx = 26 * idx + cc
			}
			o.s.c = --idx;
			for (idx = 0; i < len; ++i) {
				if ((cc = range.charCodeAt(i) - 48) < 0 || cc > 9)
					break;
				idx = 10 * idx + cc
			}
			o.s.r = --idx;
			if (i === len || range.charCodeAt(++i) === 58) {
				o.e.c = o.s.c;
				o.e.r = o.s.r;
				return o
			}
			for (idx = 0; i != len; ++i) {
				if ((cc = range.charCodeAt(i) - 64) < 1 || cc > 26)
					break;
				idx = 26 * idx + cc
			}
			o.e.c = --idx;
			for (idx = 0; i != len; ++i) {
				if ((cc = range.charCodeAt(i) - 48) < 0 || cc > 9)
					break;
				idx = 10 * idx + cc
			}
			o.e.r = --idx;
			return o
	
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

		renderer: function (oRm, oControl) {
			oRm.openStart("div", oControl);
			// oRm.class("ulaOperationFilter");
			oRm.openEnd();
			oRm.renderControl(oControl.getAggregation("_content"));
			oRm.close("div");
		}
	});
});