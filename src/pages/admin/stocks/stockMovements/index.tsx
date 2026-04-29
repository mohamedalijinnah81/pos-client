import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  StockMovementDto,
  GetStockMovementForViewDto,
  StockMovementsServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditStockMovementModal from "./components/CreateOrEditStockMovementModal";
import ViewStockMovementModal from "./components/ViewStockMovementModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const StockMovementsPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const stockMovementsService = useServiceProxy(StockMovementsServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [typeFilter, setTypeFilter] = useState<number>(-1);
  const [minQtyFilter, setMinQtyFilter] = useState<number | undefined>(undefined);
  const [maxQtyFilter, setMaxQtyFilter] = useState<number | undefined>(undefined);
  const [minReferenceIdFilter, setMinReferenceIdFilter] = useState<number | undefined>(undefined);
  const [maxReferenceIdFilter, setMaxReferenceIdFilter] = useState<number | undefined>(undefined);

    const [storeNameFilter, setStoreNameFilter] = useState("");
  const [productNameFilter, setProductNameFilter] = useState("");
  const [productVariantDisplayPropertyFilter, setProductVariantDisplayPropertyFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingStockMovementId, setEditingStockMovementId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingStockMovement, setViewingStockMovement] = useState<GetStockMovementForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return stockMovementsService.getAll(
        filterText,
        typeFilter, maxQtyFilter, minQtyFilter, maxReferenceIdFilter, minReferenceIdFilter, storeNameFilter, productNameFilter, productVariantDisplayPropertyFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, typeFilter, minQtyFilter, maxQtyFilter, minReferenceIdFilter, maxReferenceIdFilter, storeNameFilter, productNameFilter, productVariantDisplayPropertyFilter, stockMovementsService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetStockMovementForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteStockMovement = (record: GetStockMovementForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("StockMovementDeleteWarningMessage"),
      onOk: async () => {
        await stockMovementsService.delete(record.stockMovement.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await stockMovementsService.getStockMovementExcelColumnsToExcel();
    const result = await stockMovementsService.getStockMovementsToExcel(
      filterText,
      columns,
      typeFilter, maxQtyFilter, minQtyFilter, maxReferenceIdFilter, minReferenceIdFilter, storeNameFilter, productNameFilter, productVariantDisplayPropertyFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetStockMovementForViewDto) => {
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
        setViewingStockMovement(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.StockMovements.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingStockMovementId(record.stockMovement.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.StockMovements.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteStockMovement(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetStockMovementForViewDto> = [
    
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
      title: L("Type"),
      dataIndex: ["stockMovement", "type"],
      key: "type",
      sorter: true,
      render: (value: number) => value,
    },
    {
      title: L("Qty"),
      dataIndex: ["stockMovement", "qty"],
      key: "qty",
      sorter: true,
    },
    {
      title: L("ReferenceId"),
      dataIndex: ["stockMovement", "referenceId"],
      key: "referenceId",
      sorter: true,
    },

        {
      title: L("Name") + " (" + L("Store") + ")",
      dataIndex: "storeName",
      key: "storeName",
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
        title={L("StockMovements")}
        description={L("StockMovementsHeaderInfo")}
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
            {isGranted("Pages.StockMovements.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingStockMovementId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewStockMovement")}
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
                  <label className="form-label">{L("Type")}</label>
                  <select
                    className="form-select"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                                        <option value={0}>{L("Purchase")}</option>

                    <option value={1}>{L("Sale")}</option>

                    <option value={2}>{L("TransferIn")}</option>

                    <option value={3}>{L("TransferOut")}</option>

                    <option value={4}>{L("Adjustment")}</option>


                  </select>
                </div>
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
                  <label className="form-label">{L("MinMax")} {L("ReferenceId")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minReferenceIdFilter ?? ""}
                      onChange={(e) => setMinReferenceIdFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxReferenceIdFilter ?? ""}
                      onChange={(e) => setMaxReferenceIdFilter(e.target.value ? Number(e.target.value) : undefined)}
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
              rowKey={(record) => record.stockMovement.id}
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

      <CreateOrEditStockMovementModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingStockMovementId(undefined);
        }}
        onSaved={() => fetchData()}
        stockMovementId={editingStockMovementId}
      />
      
      <ViewStockMovementModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingStockMovement(undefined);
        }}
        data={viewingStockMovement}
      />
    </>
  );
};

export default StockMovementsPage;
