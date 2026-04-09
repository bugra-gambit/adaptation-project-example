sap.ui.define(
    [
        'sap/ui/core/mvc/ControllerExtension',
        'sap/m/MessageBox',
        'sap/ui/core/Fragment',
        'sap/ui/model/json/JSONModel'
    ],
    function (
        ControllerExtension,
        MessageBox,
        Fragment,
        JSONModel
    ) {
        'use strict';
        return ControllerExtension.extend("customer.com.gambit.MyController", {

            override: {
                onInit: function () {
                    debugger
                    let oExtensionAPI = this.base.templateBaseExtension.getExtensionAPI();
                    console.log("Extension API:", oExtensionAPI);


                    console.log("---------------------------------------------------");
                    console.log("🚀 GAMBIT EXTENSION: Controller loads successfuly!");
                    console.log("---------------------------------------------------");


                    this._oGraphModel = new JSONModel({ Items: [] });
                    this.getView().setModel(this._oGraphModel, "chartModel");
                },


                onExit: function () {
                    debugger
                    if (this._pDialog) {
                        this._pDialog.then(function (oDialog) {
                            oDialog.destroy();
                        });
                    }
                }
            },

            onOpenGraph: function () {
                debugger
                var oView = this.getView();
                var oSmartTable = oView.byId("listReport");

                if (!oSmartTable) {
                    MessageBox.error("Table (listReport) not found. Check ID.");
                    return;
                }
                var oTable = oSmartTable.getTable();
                var oBinding = oTable.getBinding("items") || oTable.getBinding("rows");

                if (!oBinding) {
                    MessageBox.warning("The table data could not be accessed.");
                    return;
                }


                var aContexts = oBinding.getContexts(0, oBinding.getLength());

                if (aContexts.length === 0) {
                    MessageBox.warning("There is no data to display in the table. Please press the 'Go' button.");
                    return;
                }


                var oCounts = {};

                aContexts.forEach(function (oContext) {
                    var oData = oContext.getObject();

                    var sStatus = oData.PurchaseOrderStatusName


                    oCounts[sStatus] = (oCounts[sStatus] || 0) + 1;
                });


                var aGraphData = Object.keys(oCounts).map(function (key) {
                    return {
                        StatusName: key,
                        Count: oCounts[key]
                    };
                });




                var oGraphModel = new JSONModel({
                    Items: aGraphData
                });


                if (!this._pDialog) {
                    this._pDialog = Fragment.load({
                        id: oView.getId(),

                        name: "customer.com.gambit.changes.fragments.StatusGraph",
                        controller: this
                    }).then(function (oDialog) {
                        oView.addDependent(oDialog);
                        return oDialog;
                    });
                }

                this._pDialog.then(function (oDialog) {

                    oDialog.setModel(oGraphModel, "chartModel");


                    var oVizFrame = oView.byId("idVizFrame");
                    if (oVizFrame) {
                        oVizFrame.setVizProperties({
                            title: { visible: true, text: 'Status Pie Chart' },
                            plotArea: { dataLabel: { visible: true } }
                        });
                    }

                    oDialog.open();
                });
            },

            onCloseDialog: function () {

                var oVizFrame = this.byId("idVizFrame");

                if (oVizFrame) {

                    oVizFrame.getParent().close();
                }


                else if (this._pDialog) {
                    this._pDialog.then(function (oDialog) {
                        oDialog.close();
                    });
                }
            },

            onSendEmail: function () {
                debugger
                var oExtensionAPI = this.base.templateBaseExtension.getExtensionAPI()
                var aSelection = oExtensionAPI.getSelectedContexts()
                if (aSelection.length > 0) {
                    var sTo = "bugra.yueksel@gambit.de"
                    var sSubject = "Look at these!"
                    var sProducts = aSelection.reduce(function (sText, oSelectedContext) {
                        var mSelectedData = oSelectedContext.getObject();
                        return sText + "Purchase Order : " + mSelectedData.PurchaseOrder + " | " + "Supplier Name : " + mSelectedData.SupplierName + " | " + "Status : " + mSelectedData.PurchaseOrderStatusName;
                    }, "");

                    sap.m.URLHelper.triggerEmail(sTo, sSubject, sProducts);
                } else {
                    return MessageBox.error("Please select an item!");
                }
            }

        });
    }
);