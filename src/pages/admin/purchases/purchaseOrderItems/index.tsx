import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  PurchaseOrderItemDto,
  GetPurchaseOrderItemForViewDto,
  PurchaseOrderItemsServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditPurchaseOrderItemModal from "./components/CreateOrEditPurchaseOrderItemModal";
import ViewPurchaseOrderItemModal from "./components/ViewPurchaseOrderItemModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const PurchaseOrderItemsPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const purchaseOrderItemsService = useServiceProxy(PurchaseOrderItemsServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [minQtyFilter, setMinQtyFilter] = useState<number | undefined>(undefined);
  const [maxQtyFilter, setMaxQtyFilter] = useState<number | undefined>(undefined);
  const [minCostPriceFilter, setMinCostPriceFilter] = useState<number | undefined>(undefined);
  const [maxCostPriceFilter, setMaxCostPriceFilter] = useState<number | undefined>(undefined);

    const [productNameFilter, setProductNameFilter] = useState("");
  const [productVariantDisplayPropertyFilter, setProductVariantDisplayPropertyFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingPurchaseOrderItemId, setEditingPurchaseOrderItemId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingPurchaseOrderItem, setViewingPurchaseOrderItem] = useState<GetPurchaseOrderItemForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return purchaseOrderItemsService.getAll(
        filterText,
        maxQtyFilter, minQtyFilter, maxCostPriceFilter, minCostPriceFilter, productNameFilter, productVariantDisplayPropertyFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, minQtyFilter, maxQtyFilter, minCostPriceFilter, maxCostPriceFilter, productNameFilter, productVariantDisplayPropertyFilter, purchaseOrderItemsService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetPurchaseOrderItemForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deletePurchaseOrderItem = (record: GetPurchaseOrderItemForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("PurchaseOrderItemDeleteWarningMessage"),
      onOk: async () => {
        await purchaseOrderItemsService.delete(record.purchaseOrderItem.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await purchaseOrderItemsService.getPurchaseOrderItemExcelColumnsToExcel();
    const result = await purchaseOrderItemsService.getPurchaseOrderItemsToExcel(
      filterText,
      columns,
      maxQtyFilter, minQtyFilter, maxCostPriceFilter, minCostPriceFilter, productNameFilter, productVariantDisplayPropertyFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetPurchaseOrderItemForViewDto) => {
    const items: {
      key: string;
      label: string;
      onClick: () => void;
      danger?: boolean;
    }[] = [];

        items.push({
      key: "view",
      label: L("View")!,
      onClick: () => {
        setViewingPurchaseOrderItem(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.PurchaseOrderItems.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingPurchaseOrderItemId(record.purchaseOrderItem.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.PurchaseOrderItems.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deletePurchaseOrderItem(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetPurchaseOrderItemForViewDto> = [
    
    {
      title: L("Actions"),
      key: "actions",
      width: 130,
      render: (_, record) => {
        const items = getMenuItems(record);
        if (items.length === 0) return null;

        return (
          <Dropdown menu={{ items }} trigger={["click"]} placement="bottomLeft">
            <button
              type="button"
              className="btn btn-primary btn-sm dropdown-toggle d-flex align-items-center"
            >
              <i className="fa fa-cog"></i>
              <span className="ms-2">{L("Actions")}</span>
              <span className="caret ms-1"></span>
            </button>
          </Dropdown>
        );
      },
    },
        {
      title: L("Qty"),
      dataIndex: ["purchaseOrderItem", "qty"],
      key: "qty",
      sorter: true,
    },
    {
      title: L("CostPrice"),
      dataIndex: ["purchaseOrderItem", "costPrice"],
      key: "costPrice",
      sorter: true,
    },

        {
      title: L("Name") + " (" + L("Product") + ")",
      dataIndex: "productName",
      key: "productName",
      sorter: true,
    },
    {
      title: L("DisplayProperty") + " (" + L("ProductVariant") + ")",
      dataIndex: "productVariantDisplayProperty",
      key: "productVariantDisplayProperty",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("PurchaseOrderItems")}
        description={L("PurchaseOrderItemsHeaderInfo")}
        actions={
          <div className="d-flex gap-2">
            <button
                  type="button"
                  className="btn btn-outline btn-outline-success btn-active-light-success"
                  onClick={() => exportToExcel()}
                >
                  <i className="far fa-file-excel btn-md-icon"></i>
                  <span className="d-none d-md-inline-block ms-2">
                    {L("ExportToExcel")}
                  </span>
                </button>
            {isGranted("Pages.PurchaseOrderItems.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingPurchaseOrderItemId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewPurchaseOrderItem")}
                </span>
              </button>
            )}
          </div>
        }
      />

      <div className={containerClass}>
        <div className="card">
          <div className="card-body">
            <div className="row align-items-center mb-4">
              <div className="col-xl-12">
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder={L("SearchWithThreeDot")}
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => fetchData()}
                  >
                    <i className="flaticon-search-1"></i>
                  </button>
                </div>
              </div>
            </div>

            {advancedFiltersAreShown && (
              <div className="row mb-4">
                                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("Qty")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minQtyFilter ?? ""}
                      onChange={(e) => setMinQtyFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxQtyFilter ?? ""}
                      onChange={(e) => setMaxQtyFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("CostPrice")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minCostPriceFilter ?? ""}
                      onChange={(e) => setMinCostPriceFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxCostPriceFilter ?? ""}
                      onChange={(e) => setMaxCostPriceFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>

                                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Product")}) {L("Name")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={productNameFilter}
                    onChange={(e) => setProductNameFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("ProductVariant")}) {L("DisplayProperty")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={productVariantDisplayPropertyFilter}
                    onChange={(e) => setProductVariantDisplayPropertyFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>

              </div>
            )}

            {advancedFiltersAreShown && (
              <div className="row mb-4">
                <div className="col-sm-12 text-end">
                  <button
                    className="btn btn-primary"
                    onClick={() => fetchData()}
                    type="button"
                  >
                    <i className="fa fa-sync btn-md-icon"></i>
                    <span className="d-none d-md-inline-block ms-2">
                      {L("Refresh")}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <div className="row mb-4">
              <div className="col-sm-12">
                <span
                  className="clickable-item text-muted"
                  style={{ cursor: "pointer" }}
                  onClick={() => setAdvancedFiltersAreShown(!advancedFiltersAreShown)}
                >
                  <i className={`fa ${advancedFiltersAreShown ? "fa-angle-up" : "fa-angle-down"}`}></i>{" "}
                  {advancedFiltersAreShown ? L("HideAdvancedFilters") : L("ShowAdvancedFilters")}
                </span>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={records}
              rowKey={(record) => record.purchaseOrderItem.id}
              loading={loading}
              pagination={pagination}
              onChange={(p, _, s) =>
                handleTableChange(p, Array.isArray(s) ? s[0] : s)
              }
              scroll={{ x: "max-content" }}
              expandable={{
                
                expandedRowRender: (record) => (
                  <>
                    
                  </>
                ),
                rowExpandable: () => false,
              }}
            />
          </div>
        </div>
      </div>

      <CreateOrEditPurchaseOrderItemModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingPurchaseOrderItemId(undefined);
        }}
        onSaved={() => fetchData()}
        purchaseOrderItemId={editingPurchaseOrderItemId}
      />
      
      <ViewPurchaseOrderItemModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingPurchaseOrderItem(undefined);
        }}
        data={viewingPurchaseOrderItem}
      />
    </>
  );
};

export default PurchaseOrderItemsPage;
