import React, { useCallback, useEffect, useState } from "react";
import { Dropdown, Table, App } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/hooks/usePermissions";
import PageHeader from "@/pages/admin/components/common/PageHeader";
import { downloadTempFile } from "@/lib/file-download-helper";
import {
  SaleDto,
  GetSaleForViewDto,
  SalesServiceProxy,
  FileDto,
} from "@api/generated/service-proxies";
import { useDataTable } from "@/hooks/useDataTable";
import CreateOrEditSaleModal from "./components/CreateOrEditSaleModal";
import ViewSaleModal from "./components/ViewSaleModal";
import { useServiceProxy } from "@/api/service-proxy-factory";
import L from "@/lib/L";
import { useTheme } from "@/hooks/useTheme";

const SalesPage: React.FC = () => {
  const { isGranted } = usePermissions();
  const navigate = useNavigate();
  const salesService = useServiceProxy(SalesServiceProxy, []);
  const { containerClass } = useTheme();
  const { modal } = App.useApp();

  const [filterText, setFilterText] = useState("");
    const [receiptNoFilter, setReceiptNoFilter] = useState("");
  const [minSubtotalFilter, setMinSubtotalFilter] = useState<number | undefined>(undefined);
  const [maxSubtotalFilter, setMaxSubtotalFilter] = useState<number | undefined>(undefined);
  const [minDiscountAmountFilter, setMinDiscountAmountFilter] = useState<number | undefined>(undefined);
  const [maxDiscountAmountFilter, setMaxDiscountAmountFilter] = useState<number | undefined>(undefined);
  const [minTaxAmountFilter, setMinTaxAmountFilter] = useState<number | undefined>(undefined);
  const [maxTaxAmountFilter, setMaxTaxAmountFilter] = useState<number | undefined>(undefined);
  const [minTotalFilter, setMinTotalFilter] = useState<number | undefined>(undefined);
  const [maxTotalFilter, setMaxTotalFilter] = useState<number | undefined>(undefined);
  const [minLoyaltyPointsUsedFilter, setMinLoyaltyPointsUsedFilter] = useState<number | undefined>(undefined);
  const [maxLoyaltyPointsUsedFilter, setMaxLoyaltyPointsUsedFilter] = useState<number | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<number>(-1);

    const [storeNameFilter, setStoreNameFilter] = useState("");
  const [customerNameFilter, setCustomerNameFilter] = useState("");
  const [shiftDisplayPropertyFilter, setShiftDisplayPropertyFilter] = useState("");

  const [advancedFiltersAreShown, setAdvancedFiltersAreShown] = useState(false);

  const [createVisible, setCreateVisible] = useState(false);
  const [editingSaleId, setEditingSaleId] = useState<number | undefined>();
    const [viewVisible, setViewVisible] = useState(false);
  const [viewingSale, setViewingSale] = useState<GetSaleForViewDto | undefined>();
  
  

  const fetchFn = useCallback(
    (skipCount: number, maxResultCount: number, sorting: string) => {
      return salesService.getAll(
        filterText,
        receiptNoFilter, maxSubtotalFilter, minSubtotalFilter, maxDiscountAmountFilter, minDiscountAmountFilter, maxTaxAmountFilter, minTaxAmountFilter, maxTotalFilter, minTotalFilter, maxLoyaltyPointsUsedFilter, minLoyaltyPointsUsedFilter, statusFilter, storeNameFilter, customerNameFilter, shiftDisplayPropertyFilter, sorting,
        skipCount,
        maxResultCount
      );
    },
    [filterText, receiptNoFilter, minSubtotalFilter, maxSubtotalFilter, minDiscountAmountFilter, maxDiscountAmountFilter, minTaxAmountFilter, maxTaxAmountFilter, minTotalFilter, maxTotalFilter, minLoyaltyPointsUsedFilter, maxLoyaltyPointsUsedFilter, statusFilter, storeNameFilter, customerNameFilter, shiftDisplayPropertyFilter, salesService],
  );

  const { records, loading, pagination, handleTableChange, fetchData } =
    useDataTable<GetSaleForViewDto>(fetchFn);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteSale = (record: GetSaleForViewDto) => {
    modal.confirm({
      title: L("AreYouSure"),
      content: L("SaleDeleteWarningMessage"),
      onOk: async () => {
        await salesService.delete(record.sale.id);
        fetchData();
      },
    });
  };

    const exportToExcel = async () => {
    const columns = await salesService.getSaleExcelColumnsToExcel();
    const result = await salesService.getSalesToExcel(
      filterText,
      columns,
      receiptNoFilter, maxSubtotalFilter, minSubtotalFilter, maxDiscountAmountFilter, minDiscountAmountFilter, maxTaxAmountFilter, minTaxAmountFilter, maxTotalFilter, minTotalFilter, maxLoyaltyPointsUsedFilter, minLoyaltyPointsUsedFilter, statusFilter, storeNameFilter, customerNameFilter, shiftDisplayPropertyFilter, 
    );
    downloadTempFile(result);
  };


  const getMenuItems = (record: GetSaleForViewDto) => {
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
        setViewingSale(record);
        setViewVisible(true);
      },
    });


    if (isGranted("Pages.Sales.Edit")) {
      items.push({
        key: "edit",
        label: L("Edit")!,
        onClick: () => {
          setEditingSaleId(record.sale.id);
          setCreateVisible(true);
        },
      });
    }

    

    if (isGranted("Pages.Sales.Delete")) {
      items.push({
        key: "delete",
        label: L("Delete")!,
        onClick: () => deleteSale(record),
        danger: true,
      });
    }

    return items;
  };

  const columns: ColumnsType<GetSaleForViewDto> = [
    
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
      title: L("ReceiptNo"),
      dataIndex: ["sale", "receiptNo"],
      key: "receiptNo",
      sorter: true,
    },
    {
      title: L("Subtotal"),
      dataIndex: ["sale", "subtotal"],
      key: "subtotal",
      sorter: true,
    },
    {
      title: L("DiscountAmount"),
      dataIndex: ["sale", "discountAmount"],
      key: "discountAmount",
      sorter: true,
    },
    {
      title: L("TaxAmount"),
      dataIndex: ["sale", "taxAmount"],
      key: "taxAmount",
      sorter: true,
    },
    {
      title: L("Total"),
      dataIndex: ["sale", "total"],
      key: "total",
      sorter: true,
    },
    {
      title: L("LoyaltyPointsUsed"),
      dataIndex: ["sale", "loyaltyPointsUsed"],
      key: "loyaltyPointsUsed",
      sorter: true,
    },
    {
      title: L("Status"),
      dataIndex: ["sale", "status"],
      key: "status",
      sorter: true,
      render: (value: number) => value,
    },

        {
      title: L("Name") + " (" + L("Store") + ")",
      dataIndex: "storeName",
      key: "storeName",
      sorter: true,
    },
    {
      title: L("Name") + " (" + L("Customer") + ")",
      dataIndex: "customerName",
      key: "customerName",
      sorter: true,
    },
    {
      title: L("DisplayProperty") + " (" + L("Shift") + ")",
      dataIndex: "shiftDisplayProperty",
      key: "shiftDisplayProperty",
      sorter: true,
    },

    
  ];

  return (
    <>
      <PageHeader
        title={L("Sales")}
        description={L("SalesHeaderInfo")}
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
            {isGranted("Pages.Sales.Create") && (
              <button
                className="btn btn-primary"
                onClick={() => {
                  setEditingSaleId(undefined);
                  setCreateVisible(true);
                }}
              >
                <i className="fa fa-plus btn-md-icon"></i>
                <span className="d-none d-md-inline-block">
                  {L("CreateNewSale")}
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
                  <label className="form-label">{L("ReceiptNo")}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={receiptNoFilter}
                    onChange={(e) => setReceiptNoFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("Subtotal")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minSubtotalFilter ?? ""}
                      onChange={(e) => setMinSubtotalFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxSubtotalFilter ?? ""}
                      onChange={(e) => setMaxSubtotalFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("DiscountAmount")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minDiscountAmountFilter ?? ""}
                      onChange={(e) => setMinDiscountAmountFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxDiscountAmountFilter ?? ""}
                      onChange={(e) => setMaxDiscountAmountFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("TaxAmount")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minTaxAmountFilter ?? ""}
                      onChange={(e) => setMinTaxAmountFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxTaxAmountFilter ?? ""}
                      onChange={(e) => setMaxTaxAmountFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("Total")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minTotalFilter ?? ""}
                      onChange={(e) => setMinTotalFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxTotalFilter ?? ""}
                      onChange={(e) => setMaxTotalFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("MinMax")} {L("LoyaltyPointsUsed")}</label>
                  <div className="input-group">
                    <input
                      type="number"
                      className="form-control"
                      value={minLoyaltyPointsUsedFilter ?? ""}
                      onChange={(e) => setMinLoyaltyPointsUsedFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MinValue")}
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={maxLoyaltyPointsUsedFilter ?? ""}
                      onChange={(e) => setMaxLoyaltyPointsUsedFilter(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder={L("MaxValue")}
                    />
                  </div>
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">{L("Status")}</label>
                  <select
                    className="form-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(Number(e.target.value))}
                  >
                    <option value={-1}>{L("All")}</option>
                                        <option value={0}>{L("Completed")}</option>

                    <option value={1}>{L("Refunded")}</option>

                    <option value={2}>{L("Void")}</option>


                  </select>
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
                    ({L("Customer")}) {L("Name")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={customerNameFilter}
                    onChange={(e) => setCustomerNameFilter(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchData()}
                  />
                </div>
                <div className="col-md-3 mb-3">
                  <label className="form-label">
                    ({L("Shift")}) {L("DisplayProperty")}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={shiftDisplayPropertyFilter}
                    onChange={(e) => setShiftDisplayPropertyFilter(e.target.value)}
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
              rowKey={(record) => record.sale.id}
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

      <CreateOrEditSaleModal
        visible={createVisible}
        onClose={() => {
          setCreateVisible(false);
          setEditingSaleId(undefined);
        }}
        onSaved={() => fetchData()}
        saleId={editingSaleId}
      />
      
      <ViewSaleModal
        visible={viewVisible}
        onClose={() => {
          setViewVisible(false);
          setViewingSale(undefined);
        }}
        data={viewingSale}
      />
    </>
  );
};

export default SalesPage;
