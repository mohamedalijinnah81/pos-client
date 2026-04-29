import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  PurchaseOrderDto,
  GetPurchaseOrderForViewDto,
  PurchaseOrdersServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditPurchaseOrderModal from "./components/CreateOrEditPurchaseOrderModal";
import ViewPurchaseOrderModal from "./components/ViewPurchaseOrderModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const PurchaseOrdersPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const purchaseOrdersService = useServiceProxy(PurchaseOrdersServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [statusFilter, setStatusFilter] = useState<number>(-1);
  const [minTotalAmountFilter, setMinTotalAmountFilter] = useState<number | undefined>(undefined);
  const [maxTotalAmountFilter, setMaxTotalAmountFilter] = useState<number | undefined>(undefined);

    const [storeNameFilter, setStoreNameFilter] = useState("");
  const [supplierNameFilter, setSupplierNameFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingPurchaseOrderId, setEditingPurchaseOrderId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingPurchaseOrder, setViewingPurchaseOrder] = useState<GetPurchaseOrderForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return purchaseOrdersService.getAll(
        filterText,
        statusFilter, maxTotalAmountFilter, minTotalAmountFilter, storeNameFilter, supplierNameFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, statusFilter, minTotalAmountFilter, maxTotalAmountFilter, storeNameFilter, supplierNameFilter, purchaseOrdersService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetPurchaseOrderForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deletePurchaseOrder = (record: GetPurchaseOrderForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("PurchaseOrderDeleteWarningMessage"),
      onOk: async () => {
        await purchaseOrdersService.delete(record.purchaseOrder.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await purchaseOrdersService.getPurchaseOrderExcelColumnsToExcel();
    const result = await purchaseOrdersService.getPurchaseOrdersToExcel(
      filterText,
      columns,
      statusFilter, maxTotalAmountFilter, minTotalAmountFilter, storeNameFilter, supplierNameFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetPurchaseOrderForViewDto) => {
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
        setViewingPurchaseOrder(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.PurchaseOrders.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingPurchaseOrderId(record.purchaseOrder.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.PurchaseOrders.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deletePurchaseOrder(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetPurchaseOrderForViewDto> = [
    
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
      title: L("Status"),
      dataIndex: ["purchaseOrder", "status"],
      key: "status",
      sorter: true,
      render: (value: number) => value,
    },
    {
      title: L("TotalAmount"),
      dataIndex: ["purchaseOrder", "totalAmount"],
      key: "totalAmount",
      sorter: true,
    },

        {
      title: L("Name") + " (" + L("Store") + ")",
      dataIndex: "storeName",
      key: "storeName",
      sorter: true,
    },
    {
      title: L("Name") + " (" + L("Supplier") + ")",
      dataIndex: "supplierName",
      key: "supplierName",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("PurchaseOrders")}
        description={L("PurchaseOrdersHeaderInfo")}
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
            {isGranted("Pages.PurchaseOrders.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingPurchaseOrderId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewPurchaseOrder")}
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
                  <label className="form-label">{L("Status")}</label>
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                                        <option value={0}>{L("Pending")}</option>

                    <option value={1}>{L("Received")}</option>

                    <option value={2}>{L("Cancelled")}</option>


                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("TotalAmount")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minTotalAmountFilter ?? ""}
                      onChange={(e) => setMinTotalAmountFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxTotalAmountFilter ?? ""}
                      onChange={(e) => setMaxTotalAmountFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>

                                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Store")}) {L("Name")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={storeNameFilter}
                    onChange={(e) => setStoreNameFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Supplier")}) {L("Name")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={supplierNameFilter}
                    onChange={(e) => setSupplierNameFilter(e.target.value)}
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
              rowKey={(record) => record.purchaseOrder.id}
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

      <CreateOrEditPurchaseOrderModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingPurchaseOrderId(undefined);
        }}
        onSaved={() => fetchData()}
        purchaseOrderId={editingPurchaseOrderId}
      />
      
      <ViewPurchaseOrderModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingPurchaseOrder(undefined);
        }}
        data={viewingPurchaseOrder}
      />
    </>
  );
};

export default PurchaseOrdersPage;
