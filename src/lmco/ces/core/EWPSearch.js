sap.ui.define([
	"sap/ui/core/Control", 
	"sap/ui/comp/filterbar/FilterBar",
	"sap/ui/comp/filterbar/FilterItem",
	"sap/ui/comp/filterbar/FilterGroupItem",
	"./library"
], function (Control, Filter, FilterItem, FilterGroupItem, library) {
	"use strict";
	return Control.extend("lmco.ces.core.EWPSearch", {
		constructor: function(mSettings){
			var _self = this;

			this._selectedCtx;
			this._sPath;
			this.APIKey = '4181050b-9a72-4484-86b0-c28611380704';

			this._selectedCtx;
			this._model;
			this._mdlPrefix = '';
			this._techSet = {};


			this._flt = {
				src: new sap.m.Input({
					width: "100%",
					id:	"SearchNameDescription",
					value:"{_src>/filter/Search}" ,
					change: function(oEvent) { _self.__handleNameSearch(oEvent)}
				}),
			};

			this.__bOk = new sap.m.Button({ 
				text: 'OK',
				type: 'Accept',
				press: function(oEvent) {
					_self._popover.close();
					_self.fireSelected({ 
						Src: oEvent.oSource, 
						Items: _self._cTable.getSelectedItems().map( _t => _t.getBindingContext('_src')) });
					
					// _self.__onTestReqListOK(oEvent);
				}
			});

			this.__bClose = new sap.m.Button({ 
				text: 'Close',
				type: 'Reject',
				press: function(oEvent) {
					// if(_self.__PSMRequest){
					// 	sap.m.MessageBox.information("EWP Search is in progress and will be cancelled.", {
					// 		actions: ["Cancel Search"],
					// 		emphasizedAction: "Cancel Search",
					// 		onClose: function (sAction) {
					// 			_self.__PSMRequest.abort()
					// 			_self.fireClose({ Src: oEvent.oSource });						
					// 			_self._popover.close();
					// 		}
					// 	});
			
					// } else {
						_self._popover.close();	
						_self.fireClose({ Src: oEvent.oSource });						
					// }
				} 
			})

			this._filterPanel = new Filter({
				clear: function(oEvent){ _self.__onResetSearch(oEvent);},
				reset: function(oEvent){ _self.__onResetSearch(oEvent);},
				search: function(oEvent){ _self.__handleNameSearch(oEvent);},
				showClearButton:true,
				showClearOnFB:true,
				showGoOnFB:true,
				filterBarExpanded:true,
				showFilterConfiguration:true,
				useToolbar:true,						
				filterItems: [
					new FilterItem({
						width:"100%",
						name: "SearchNameDescription",
						label: "Search",
						control: this._flt.src
					})
				]

			});


			this._displayItem = {
				employee: new sap.m.ObjectIdentifier({
					title: '{NTID}',
					text: '{Gal}' 
				}),
				department: new sap.m.ObjectIdentifier({
					title: 'Tel: {PrimaryPhone}',
					text: 'Email: {Email}' 
				})
			};

			this._rowTpl = new sap.m.ColumnListItem({
				cells:[
					_self._displayItem.employee,
					_self._displayItem.department
				] 
			});

			this._mdl = new sap.ui.model.json.JSONModel();

			this._cTable = new sap.m.Table({
				mode: sap.m.ListMode.SingleSelectMaster,
				updateFinished: function(oEvent){
					_self.__setBusy(false);
					_self.fireUpdated({ 
						Src: oEvent.oSource
					});					
				},
				selectionChange: function(oEvent) {
					_self._popover.close();
					_self.fireSelected({ 
						Src: oEvent.oSource, 
						Item: _self._cTable.getSelectedItem().getBindingContext(),
						Items: _self._cTable.getSelectedItems().map( _t => _t.getBindingContext()) });
					
					// _self.__onTestReqListOK(oEvent);
				},
				columns: [
					new sap.m.Column({ header:[new sap.m.Text({ text: 'Employee'})], width: '50%'}),
				 	new sap.m.Column({ header:[new sap.m.Text({ text: 'Department'})], width: '50%'})
				]
			});



			this._popover = new sap.m.Dialog({
				showHeader: true,
				title: "Select Employee",
				resizable: true,
				draggable:true,
				contentWidth:"35%",
				contentHeight:"60%",
				// placement: "PreferredLeftOrFlip",
				content:[
					this._filterPanel,
					this._cTable
				],
				// beginButton: this.__bOk,
				endButton: this.__bClose
			}),

			this._popover.setModel(this._mdl,'_src');

			Control.apply(this,arguments);

		},

		metadata: {
			library : "lmco.ces.ui",
			defaultAggregation : "_content",
			properties: {
				mode: { type: "sap.m.ListMode", defaultValue: sap.m.ListMode.SingleSelectLeft },
				ewpSet: { type: "object", defaultValue: {} }
			},
            aggregations : {
			 	_content : {
					type : "sap.m.Dialog", 
					multiple: false, 
					visibility : "hidden"
				}
			},
            events: {
				selected : {
					parameters: {
						Src: { type: "object" },
						Items: {type: "object" }
					}
				},
				updated : {
					parameters: {
						Src: { type: "object" }
					}
				},
				close : {
					parameters: {
						Src: { type: "object" }
					}
				}
			}


		},

        init : function () {
			var _self = this;

			_self._mdl.setProperty("/data", []);
			_self._mdl.setProperty("/filter", {
				Search 	: ""
			} );

			this.setAggregation("_content", this._popover );

			// this.__reloadFilterValues();

		},


		open: function(){
			this._popover.open();
		},

		setEwpSet: function(a){
			this.setProperty('ewpSet', a, true);
			this._ewpSet = a;
			let _root = '';
			var _self = this;

			let _parts = a.sPath.split('>');
			if(_parts.length===2){
				this._mdlPrefix = _parts[0];
				this._path = _parts[1];
				_root = _parts[0]+'>';
			} else {
				_root = '/';
				this._mdlPrefix='';
				this._path = a.sPath;
			}
			if(!!a.filter){
				this._filter = a.filter
			} else {
				this._filter = [];
			}

			this._model = _root;

			this._cTable.bindAggregation("items", {				
				path: this._path,
				filters: this._filter,
				templateShareable: false,
				template: _self._rowTpl
			});


		},


		__setBusy(bFlag){
			this.__bOk.setEnabled(!bFlag);
			this._filterPanel.setBlocked(bFlag);
			this._cTable.setBusy(bFlag);
		},

		__handleNameSearch : function() {
			var _filter = this._mdl.getProperty("/filter/Search"),
				_self = this;
			let _mdl = this._getModel();

			this.__setBusy(true);

			this._cTable.getBinding('items').filter(new sap.ui.model.Filter('Gal','EQ',_filter))

			// let _mKey = _mdl.createKey(this._path,{
			// 	id: '1',
			// 	search: _filter
			// })


			// _mdl.read(this._path,{
			// 	filters: [new sap.ui.model.Filter('Gal','EQ',_filter)],
			// 	success: function(data) {
			// 		var itemsMap = {}, itemsArray = [];
	
			// 		var _ret = 200;
			// 		var _data = [];
			// 		if (data.payload) {
			// 			_data = JSON.parse(data.payload);
			// 		} else {
			// 			_data = (Array.isArray(data)?data:[]);
			// 		}
	
			// 		if(_data.length<1) _ret = 204;
	
			// 		if(parseInt(_ret)===200){
	
			// 			_self._mdl.setProperty("/data", _data);
			// 			_self._cTable.bindAggregation("items", {				
			// 				path: "_src>/data",
			// 				templateShareable: false,
			// 				template: _self._rowTpl
			// 			});
		
			// 		} else {
			// 			_self._cTable.unbindAggregation('items');
			// 		}
	
			// 		_self.__setBusy(false);
			// 	},
			// 	error: function(error){
			// 		if(error.statusText!=='abort'){
			// 			MessageBox.show("PSM Connection Issue, Please Contact System Admin", {
			// 				icon: MessageBox.Icon.ERROR,
			// 				title: "PSM Connection Error"
			// 			});
			// 		};
			// 		_self.__PSMRequest = null;
			// 		_self.__setBusy(false);
			// 	}
			// })

		},
	
		_getModel: function(){
			if(!!this._mdlPrefix){
				return this.getModel(this._mdlPrefix);
			} else {
				return this.getModel();
			}
		},


		renderer : function(oRm, oControl) {
			oRm.openStart("div", oControl);
			// oRm.class("ulaOperationFilter");
			oRm.openEnd();
			oRm.renderControl(oControl.getAggregation("_content"));
			oRm.close("div");
		}
	});
});